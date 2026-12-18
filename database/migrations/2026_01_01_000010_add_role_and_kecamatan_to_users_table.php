<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role', 30)->default('admin_bkad')->after('password')->index();
            $table->foreignId('kecamatan_id')->nullable()->after('role')->constrained('kecamatans')->nullOnDelete();
        });

        // Promote existing default admin to super_admin
        DB::table('users')
            ->where('email', 'admin@bkad-cianjur.go.id')
            ->update(['role' => 'super_admin']);
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('kecamatan_id');
            $table->dropColumn('role');
        });
    }
};
