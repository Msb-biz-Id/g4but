<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('organizations')) {
            return;
        }

        // 1. Pindahkan relasi data historis milik organisasi seksi ke bidang induknya
        $seksiOrgs = DB::table('organizations')
            ->where('code', 'like', 'SEKSI-%')
            ->orWhere('type', 'seksi')
            ->get(['id', 'parent_id']);

        $tablesWithOrgId = [
            'indicators' => 'owner_organization_id',
            'planning_documents' => 'organization_id',
            'goals' => 'organization_id',
            'objectives' => 'organization_id',
            'action_plans' => 'organization_id',
            'risks' => 'organization_id',
            'evaluations' => 'organization_id',
            'pko_evaluations' => 'organization_id',
            'realizations' => 'organization_id',
            'iku_realizations' => 'organization_id',
            'reports' => 'organization_id',
            'alerts' => 'organization_id',
        ];

        foreach ($seksiOrgs as $seksi) {
            if ($seksi->parent_id) {
                foreach ($tablesWithOrgId as $table => $column) {
                    if (Schema::hasTable($table) && Schema::hasColumn($table, $column)) {
                        DB::table($table)
                            ->where($column, $seksi->id)
                            ->update([$column => $seksi->parent_id]);
                    }
                }
            }
        }

        // 2. Hapus akun pengguna seksi/subseksi dan relasi pivot-nya
        if (Schema::hasTable('users')) {
            $seksiUserIds = DB::table('users')
                ->where('email', 'like', 'seksi.%@siperforma.local')
                ->orWhere('email', 'like', 'seksi.%@esakip.local')
                ->pluck('id')
                ->all();

            if (! empty($seksiUserIds)) {
                if (Schema::hasTable('role_user')) {
                    DB::table('role_user')->whereIn('user_id', $seksiUserIds)->delete();
                }
                if (Schema::hasTable('organization_user')) {
                    DB::table('organization_user')->whereIn('user_id', $seksiUserIds)->delete();
                }
                if (Schema::hasTable('permission_user')) {
                    DB::table('permission_user')->whereIn('user_id', $seksiUserIds)->delete();
                }
                if (Schema::hasTable('sessions')) {
                    DB::table('sessions')->whereIn('user_id', $seksiUserIds)->delete();
                }
                DB::table('users')->whereIn('id', $seksiUserIds)->delete();
            }
        }

        // 3. Hapus organisasi seksi dari pivot & tabel organizations
        $seksiOrgIds = $seksiOrgs->pluck('id')->all();
        if (! empty($seksiOrgIds)) {
            if (Schema::hasTable('organization_user')) {
                DB::table('organization_user')->whereIn('organization_id', $seksiOrgIds)->delete();
            }
            DB::table('organizations')->whereIn('id', $seksiOrgIds)->delete();
        }
    }

    public function down(): void
    {
        // Data cleanup migration; re-seeding restores if needed.
    }
};
