<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('aspirasis', function (Blueprint $table) {
            $table->string('ticket_code', 30)->nullable()->unique()->after('id');
        });

        $existing = DB::table('aspirasis')->whereNull('ticket_code')->orderBy('id')->get(['id', 'created_at']);
        foreach ($existing as $row) {
            $year = $row->created_at ? date('Y', strtotime((string) $row->created_at)) : date('Y');
            DB::table('aspirasis')
                ->where('id', $row->id)
                ->update(['ticket_code' => sprintf('ASP-%s-%04d', $year, $row->id)]);
        }
    }

    public function down(): void
    {
        Schema::table('aspirasis', function (Blueprint $table) {
            $table->dropUnique(['ticket_code']);
            $table->dropColumn('ticket_code');
        });
    }
};
