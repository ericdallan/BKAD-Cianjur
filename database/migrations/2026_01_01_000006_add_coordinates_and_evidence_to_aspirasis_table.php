<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('aspirasis', function (Blueprint $table) {
            $table->decimal('latitude', 10, 7)->nullable()->after('detail');
            $table->decimal('longitude', 10, 7)->nullable()->after('latitude');
            $table->string('evidence_path')->nullable()->after('longitude');
        });
    }

    public function down(): void
    {
        Schema::table('aspirasis', function (Blueprint $table) {
            $table->dropColumn(['latitude', 'longitude', 'evidence_path']);
        });
    }
};
