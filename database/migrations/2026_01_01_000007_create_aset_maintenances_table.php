<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('aset_maintenances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('kecamatan_id')->constrained('kecamatans')->cascadeOnDelete();
            $table->foreignId('desa_id')->constrained('desas')->cascadeOnDelete();
            $table->foreignId('aset_id')->constrained('asets')->cascadeOnDelete();
            $table->string('judul', 180);
            $table->string('jenis', 50)->default('Perbaikan'); // Rutin | Perbaikan | Rehabilitasi | Inspeksi
            $table->date('tanggal_mulai');
            $table->date('tanggal_selesai')->nullable();
            $table->unsignedBigInteger('biaya')->default(0);
            $table->string('status', 30)->default('Dijadwalkan')->index(); // Dijadwalkan | Berlangsung | Selesai | Dibatalkan
            $table->string('pelaksana', 150)->nullable();
            $table->text('catatan')->nullable();
            $table->string('evidence_path')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('aset_maintenances');
    }
};
