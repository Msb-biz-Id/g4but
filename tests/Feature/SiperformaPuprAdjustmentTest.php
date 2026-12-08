<?php

namespace Tests\Feature;

use App\Enums\Role as RoleEnum;
use App\Models\AppNotification;
use App\Models\Organization;
use App\Models\Permission;
use App\Models\Role;
use App\Models\UnitWorkReport;
use App\Models\User;
use Database\Seeders\OrganizationSeeder;
use Database\Seeders\RolePermissionSeeder;
use Database\Seeders\UserSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SiperformaPuprAdjustmentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
        $this->seed(OrganizationSeeder::class);
        $this->seed(UserSeeder::class);
    }

    public function test_seksi_entities_and_accounts_are_removed_while_four_bidangs_remain(): void
    {
        $this->assertEquals(0, Organization::where('code', 'like', 'SEKSI-%')->count());
        $this->assertEquals(0, User::where('email', 'like', 'seksi.%@siperforma.local')->count());

        foreach (['BIDANG-CK', 'BIDANG-BM', 'BIDANG-SDA', 'BIDANG-TR'] as $code) {
            $this->assertDatabaseHas('organizations', ['code' => $code, 'type' => 'bidang', 'is_active' => true]);
        }

        foreach ([
            'kabid.ciptakarya@siperforma.local',
            'kabid.binamarga@siperforma.local',
            'kabid.sda@siperforma.local',
            'kabid.penataanruang@siperforma.local',
        ] as $email) {
            $this->assertDatabaseHas('users', ['email' => $email, 'is_active' => true]);
        }
    }

    public function test_kasubbag_roles_and_granular_permissions_are_assigned(): void
    {
        $prog = User::where('email', 'kasubbag.program@siperforma.local')->firstOrFail();
        $keu = User::where('email', 'kasubbag.keuangan@siperforma.local')->firstOrFail();
        $umum = User::where('email', 'kasubbag.umum@siperforma.local')->firstOrFail();
        $kabid = User::where('email', 'kabid.binamarga@siperforma.local')->firstOrFail();

        $this->assertTrue($prog->hasRole(RoleEnum::KasubbagProgram->value));
        $this->assertTrue($prog->hasPermission('notification:broadcast'));
        $this->assertTrue($prog->hasPermission('unit_report:review'));

        $this->assertTrue($keu->hasRole(RoleEnum::KasubbagKeuangan->value));
        $this->assertTrue($keu->hasPermission('dpa:manage'));
        $this->assertFalse($keu->hasPermission('probis:manage'));

        $this->assertTrue($umum->hasRole(RoleEnum::KasubbagUmum->value));
        $this->assertTrue($umum->hasPermission('probis:manage'));
        $this->assertFalse($umum->hasPermission('dpa:manage'));

        $this->assertTrue($kabid->hasPermission('action_plan:manage'));
        $this->assertTrue($kabid->hasPermission('unit_report:manage'));
    }

    public function test_admin_can_dynamically_create_role_and_permission(): void
    {
        $admin = User::where('email', 'superadmin@siperforma.local')->firstOrFail();

        $this->actingAs($admin)
            ->post(route('roles.store'), [
                'name' => 'Tim Verifikasi Khusus',
                'description' => 'Peran kustom dinamis',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('roles', ['name' => 'Tim Verifikasi Khusus']);

        $this->actingAs($admin)
            ->post(route('roles.permissions.store'), [
                'module' => 'reporting',
                'resource' => 'custom_report',
                'action' => 'export',
                'description' => 'Ekspor laporan kustom',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('permissions', ['name' => 'custom_report:export', 'module' => 'reporting']);
    }

    public function test_kabid_can_submit_unit_work_report_with_photos_and_cannot_access_other_bidang(): void
    {
        Storage::fake('public');

        $kabidBm = User::where('email', 'kabid.binamarga@siperforma.local')->firstOrFail();
        $bidangBm = Organization::where('code', 'BIDANG-BM')->firstOrFail();
        $bidangCk = Organization::where('code', 'BIDANG-CK')->firstOrFail();

        $photo1 = UploadedFile::fake()->image('jalan_1.jpg', 640, 480);
        $photo2 = UploadedFile::fake()->image('jembatan_2.png', 640, 480);

        $this->actingAs($kabidBm)
            ->post(route('unit-work-reports.store'), [
                'organization_id' => $bidangBm->id,
                'year' => 2026,
                'period' => 'Triwulan I',
                'title' => 'Laporan Kinerja Bina Marga TW I 2026',
                'summary' => 'Progres jalan kabupaten mencapai 85%.',
                'notes' => 'Kendala curah hujan tinggi pada Februari.',
                'photos' => [$photo1, $photo2],
                'photo_captions' => ['Pengaspalan ruas SP2', 'Perbaikan jembatan'],
            ])
            ->assertRedirect();

        $report = UnitWorkReport::with('attachments')->where('organization_id', $bidangBm->id)->firstOrFail();
        $this->assertCount(2, $report->attachments);

        // Tidak boleh menginput untuk bidang lain
        $this->actingAs($kabidBm)
            ->post(route('unit-work-reports.store'), [
                'organization_id' => $bidangCk->id,
                'year' => 2026,
                'period' => 'Triwulan I',
                'title' => 'Laporan ilegal lintas bidang',
            ])
            ->assertForbidden();
    }

    public function test_kasubbag_program_can_broadcast_and_target_ews_notifications_to_kabids(): void
    {
        $prog = User::where('email', 'kasubbag.program@siperforma.local')->firstOrFail();
        $bidangBm = Organization::where('code', 'BIDANG-BM')->firstOrFail();
        $kabidBm = User::where('email', 'kabid.binamarga@siperforma.local')->firstOrFail();
        $kabidCk = User::where('email', 'kabid.ciptakarya@siperforma.local')->firstOrFail();

        // Broadcast ke semua Kepala Bidang
        $this->actingAs($prog)
            ->post(route('notifications.send'), [
                'target_mode' => 'all_bidang',
                'event' => 'deadline',
                'title' => 'Pengingat Input Realisasi TW I',
                'message' => 'Mohon seluruh Kepala Bidang segera menginput realisasi IKU PUPR.',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('notifications', [
            'user_id' => $kabidBm->id,
            'title' => 'Pengingat Input Realisasi TW I',
        ]);
        $this->assertDatabaseHas('notifications', [
            'user_id' => $kabidCk->id,
            'title' => 'Pengingat Input Realisasi TW I',
        ]);

        // Targeted khusus Bidang Bina Marga
        $this->actingAs($prog)
            ->post(route('notifications.send'), [
                'target_mode' => 'bidang',
                'organization_ids' => [$bidangBm->id],
                'event' => 'assignment',
                'title' => 'Khusus Bina Marga',
                'message' => 'Revisi data jalan poros.',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('notifications', [
            'user_id' => $kabidBm->id,
            'title' => 'Khusus Bina Marga',
        ]);
        $this->assertDatabaseMissing('notifications', [
            'user_id' => $kabidCk->id,
            'title' => 'Khusus Bina Marga',
        ]);
    }
}
