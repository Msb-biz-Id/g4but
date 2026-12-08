<?php

namespace Database\Seeders;

use App\Models\Organization;
use Illuminate\Database\Seeder;

class OrganizationSeeder extends Seeder
{
    /**
     * Menyiapkan Struktur Satu Rumah Besar OPD Resmi:
     * Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Mimika
     * 1. Pimpinan Dinas (Root OPD)
     * 2. Sekretariat (Subbagian Program, Keuangan, Umum & Kepegawaian)
     * 3. 4 Bidang Teknis: Cipta Karya, Bina Marga, Sumber Daya Air, Penataan Ruang
     * 4. UPTD
     *
     * Catatan: Seluruh entitas seksi/subseksi telah dihapus sesuai SOTK operasional.
     */
    public function run(): void
    {
        // 1. Root: OPD Induk Dinas PUPR Kabupaten Mimika
        $rootOpd = Organization::updateOrCreate(
            ['code' => 'OPD-INDUK'],
            [
                'name' => 'Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Mimika',
                'short_name' => 'Dinas PUPR Mimika',
                'type' => 'opd',
                'parent_id' => null,
                'address' => 'Jl. Cenderawasih SP 2, Timika, Kabupaten Mimika, Papua Tengah',
                'phone' => '0901-321456',
                'email' => 'pupr@mimikakab.go.id',
                'is_active' => true,
            ]
        );

        // Hapus duplikat lama jika ada
        Organization::where('code', 'PUPR-MIMIKA')->delete();
        Organization::whereIn('code', ['BIDANG-1', 'BIDANG-2', 'BIDANG-3', 'BIDANG-4'])->delete();

        // 2. Sekretariat Dinas PUPR
        $sekretariat = Organization::updateOrCreate(
            ['code' => 'SEKRETARIAT'],
            [
                'name' => 'Sekretariat Dinas PUPR',
                'short_name' => 'Sekretariat',
                'type' => 'sekretariat',
                'parent_id' => $rootOpd->id,
                'address' => 'Gedung Kantor Dinas PUPR Lantai 1, Timika',
                'phone' => '0901-321457',
                'email' => 'sekretariat.pupr@mimikakab.go.id',
                'is_active' => true,
            ]
        );

        // 2.1 Subbagian di bawah Sekretariat (type = 'sekretariat')
        $subbagDefinitions = [
            ['code' => 'SUBBAG-PROG', 'name' => 'Subbagian Program dan Evaluasi', 'short_name' => 'Program & Evaluasi'],
            ['code' => 'SUBBAG-KEU', 'name' => 'Subbagian Keuangan dan Pengelolaan Aset', 'short_name' => 'Keuangan & Aset'],
            ['code' => 'SUBBAG-UMUM', 'name' => 'Subbagian Umum dan Kepegawaian', 'short_name' => 'Umum & Kepegawaian'],
        ];

        foreach ($subbagDefinitions as $subDef) {
            Organization::updateOrCreate(
                ['code' => $subDef['code']],
                [
                    'name' => $subDef['name'],
                    'short_name' => $subDef['short_name'],
                    'type' => 'sekretariat',
                    'parent_id' => $sekretariat->id,
                    'address' => 'Gedung Kantor Dinas PUPR Lantai 1, Timika',
                    'is_active' => true,
                ]
            );
        }

        // 3. 4 Bidang Teknis Utama Dinas PUPR Mimika (tanpa entitas seksi/subseksi)
        $bidangDefinitions = [
            [
                'code' => 'BIDANG-CK',
                'name' => 'Bidang Cipta Karya',
                'short_name' => 'Cipta Karya',
                'type' => 'bidang',
                'phone' => '0901-321461',
                'email' => 'ciptakarya.pupr@mimikakab.go.id',
            ],
            [
                'code' => 'BIDANG-BM',
                'name' => 'Bidang Bina Marga',
                'short_name' => 'Bina Marga',
                'type' => 'bidang',
                'phone' => '0901-321462',
                'email' => 'binamarga.pupr@mimikakab.go.id',
            ],
            [
                'code' => 'BIDANG-SDA',
                'name' => 'Bidang Sumber Daya Air',
                'short_name' => 'Sumber Daya Air',
                'type' => 'bidang',
                'phone' => '0901-321463',
                'email' => 'sda.pupr@mimikakab.go.id',
            ],
            [
                'code' => 'BIDANG-TR',
                'name' => 'Bidang Penataan Ruang',
                'short_name' => 'Penataan Ruang',
                'type' => 'bidang',
                'phone' => '0901-321464',
                'email' => 'tataruang.pupr@mimikakab.go.id',
            ],
        ];

        foreach ($bidangDefinitions as $bDef) {
            Organization::updateOrCreate(
                ['code' => $bDef['code']],
                [
                    'name' => $bDef['name'],
                    'short_name' => $bDef['short_name'],
                    'type' => $bDef['type'],
                    'parent_id' => $rootOpd->id,
                    'address' => 'Kompleks Kantor Dinas PUPR Mimika, Timika',
                    'phone' => $bDef['phone'],
                    'email' => $bDef['email'],
                    'is_active' => true,
                ]
            );
        }

        // Hapus seluruh entitas seksi/subseksi yang mungkin tersisa
        Organization::where('code', 'like', 'SEKSI-%')
            ->orWhere('type', 'seksi')
            ->delete();

        // 4. UPTD Dinas PUPR (Setara Bidang: type = 'bidang')
        Organization::updateOrCreate(
            ['code' => 'UPTD-PUPR'],
            [
                'name' => 'Unit Pelaksana Teknis Daerah (UPTD) PUPR',
                'short_name' => 'UPTD PUPR',
                'type' => 'bidang',
                'parent_id' => $rootOpd->id,
                'address' => 'Jl. Poros Timika - SP 2, Mimika',
                'phone' => '0901-321470',
                'email' => 'uptd.pupr@mimikakab.go.id',
                'is_active' => true,
            ]
        );
    }
}
