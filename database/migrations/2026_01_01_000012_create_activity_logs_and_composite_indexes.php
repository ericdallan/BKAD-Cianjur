<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action', 60)->index();
            $table->string('subject_type', 120)->nullable()->index();
            $table->unsignedBigInteger('subject_id')->nullable();
            $table->string('description', 255);
            $table->json('properties')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();
        });

        Schema::table('asets', function (Blueprint $table) {
            $table->index(['kecamatan_id', 'desa_id', 'status'], 'asets_wilayah_status_idx');
        });

        Schema::table('aset_maintenances', function (Blueprint $table) {
            $table->index(['kecamatan_id', 'desa_id', 'status', 'tanggal_mulai'], 'maintenances_wilayah_status_date_idx');
        });
    }

    public function down(): void
    {
        Schema::table('aset_maintenances', function (Blueprint $table) {
            $table->dropIndex('maintenances_wilayah_status_date_idx');
        });

        Schema::table('asets', function (Blueprint $table) {
            $table->dropIndex('asets_wilayah_status_idx');
        });

        Schema::dropIfExists('activity_logs');
    }
};
