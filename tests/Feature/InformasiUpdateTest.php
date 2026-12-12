<?php

namespace Tests\Feature;

use App\Enums\Role as RoleEnum;
use App\Models\KnowledgeDocument;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class InformasiUpdateTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('local');
        $this->seed(RolePermissionSeeder::class);

        $role = Role::where('name', RoleEnum::SuperAdmin->value)->firstOrFail();
        $this->admin = User::factory()->create();
        $this->admin->roles()->attach($role);
    }

    public function test_public_updates_lists_only_published_public_informasi_update_types_and_filters_correctly(): void
    {
        KnowledgeDocument::create([
            'title' => 'Neraca Dataset - Jumlah Kemantapan Jembatan',
            'document_type' => 'publication',
            'category' => 'Konektivitas',
            'content' => '<p>Sumber Data: Buku Statistik PUPR</p>',
            'status' => 'published',
            'access' => 'public',
            'published_at' => now()->subDay(),
        ]);

        KnowledgeDocument::create([
            'title' => 'Infografis Capaian Jalan 2026',
            'document_type' => 'infographic',
            'category' => 'Jalan',
            'content' => '<p>Visualisasi capaian jalan</p>',
            'status' => 'published',
            'access' => 'public',
            'published_at' => now(),
        ]);

        // Regulasi tidak boleh muncul di Informasi Update
        KnowledgeDocument::create([
            'title' => 'Perbup SOTK PUPR Mimika',
            'document_type' => 'regulation',
            'category' => 'Regulasi',
            'status' => 'published',
            'access' => 'public',
            'published_at' => now(),
        ]);

        // Draft tidak boleh muncul di publik
        KnowledgeDocument::create([
            'title' => 'Siaran Pers Draft',
            'document_type' => 'press_release',
            'category' => 'Umum',
            'status' => 'draft',
            'access' => 'public',
        ]);

        $this->get('/informasi-update')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Knowledge/PublicUpdates')
                ->where('documents.total', 2)
                ->has('typeFacets', 4)
                ->has('topicFacets', 2)
            );

        // Filter via submenu navbar (?tipe=publication)
        $this->get('/informasi-update?tipe=publication')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Knowledge/PublicUpdates')
                ->where('documents.total', 1)
                ->where('documents.data.0.document_type', 'publication')
            );

        // Filter via multi-select topik
        $this->get('/informasi-update?topics=Jalan')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Knowledge/PublicUpdates')
                ->where('documents.total', 1)
                ->where('documents.data.0.category', 'Jalan')
            );
    }

    public function test_pusat_regulasi_removes_publikasi_dan_layanan_and_excludes_informasi_update(): void
    {
        KnowledgeDocument::create([
            'title' => 'PermenPAN-RB 88 Tahun 2021',
            'document_type' => 'regulation',
            'status' => 'published',
            'access' => 'public',
            'published_at' => now(),
        ]);

        KnowledgeDocument::create([
            'title' => 'Berita Resmi PUPR Mimika',
            'document_type' => 'news',
            'status' => 'published',
            'access' => 'public',
            'published_at' => now(),
        ]);

        $this->get('/informasi')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Knowledge/PublicIndex')
                ->has('kategoriList', 2)
                ->where('kategoriList.0.key', 'regulasi')
                ->where('kategoriList.1.key', 'panduan')
                ->where('documents.total', 1)
                ->where('documents.data.0.document_type', 'regulation')
            );
    }

    public function test_admin_can_upload_cover_image_and_public_can_view_published_image_and_detail(): void
    {
        $image = UploadedFile::fake()->image('infografis.png', 800, 600);

        $this->actingAs($this->admin)
            ->post('/knowledge', [
                'title' => 'Infografis Proyek Strategis 2026',
                'document_type' => 'infographic',
                'category' => 'Konektivitas',
                'content' => '<p>Detail proyek strategis</p>',
                'access' => 'public',
                'cover_image' => $image,
            ])
            ->assertRedirect(route('knowledge.index'));

        $doc = KnowledgeDocument::where('title', 'Infografis Proyek Strategis 2026')->firstOrFail();
        $this->assertNotNull($doc->cover_image);
        Storage::disk('local')->assertExists($doc->cover_image);

        // Masih draft: publik mendapat 404 untuk gambar & detail, admin tetap bisa melihat gambar
        $this->get("/informasi/{$doc->id}/image")->assertNotFound();
        $this->get("/informasi/{$doc->id}")->assertNotFound();
        $this->actingAs($this->admin)->get("/knowledge/{$doc->id}/image")->assertOk();

        // Setelah publish: publik bisa melihat gambar & detail dengan isInformasiUpdate = true
        $this->actingAs($this->admin)->post("/knowledge/{$doc->id}/publish")->assertRedirect();

        $this->get("/informasi/{$doc->id}/image")->assertOk();
        $this->get("/informasi/{$doc->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Knowledge/PublicShow')
                ->where('isInformasiUpdate', true)
                ->where('document.cover_image_url', route('knowledge.public.image', $doc->id))
            );
    }
}
