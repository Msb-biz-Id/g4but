<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('unit_work_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->unsignedSmallInteger('year')->index();
            $table->string('period', 50)->default('Tahunan');
            $table->string('title');
            $table->text('summary')->nullable();
            $table->text('notes')->nullable();
            $table->string('document_path')->nullable();
            $table->string('document_name')->nullable();
            $table->string('status', 30)->default('submitted');
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->text('review_notes')->nullable();
            $table->timestamps();

            $table->index(['organization_id', 'year']);
        });

        Schema::create('unit_work_report_attachments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_id')->constrained('unit_work_reports')->cascadeOnDelete();
            $table->string('file_path');
            $table->string('file_type', 100)->nullable();
            $table->string('file_name');
            $table->unsignedBigInteger('file_size')->default(0);
            $table->string('caption')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('unit_work_report_attachments');
        Schema::dropIfExists('unit_work_reports');
    }
};
