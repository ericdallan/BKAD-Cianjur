<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mail_settings', function (Blueprint $table) {
            $table->id();
            $table->string('mailer', 30)->default('smtp');
            $table->string('host', 180)->nullable();
            $table->unsignedInteger('port')->default(587);
            $table->string('username', 180)->nullable();
            $table->text('password')->nullable();
            $table->string('encryption', 20)->nullable()->default('tls');
            $table->string('from_address', 180)->default('noreply@bkad-cianjur.go.id');
            $table->string('from_name', 120)->default('SIBKAT Cianjur');
            $table->boolean('notify_on_aspirasi_created')->default(false);
            $table->boolean('notify_on_aspirasi_updated')->default(false);
            $table->timestamps();
        });

        Schema::create('mail_templates', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 80)->unique();
            $table->string('name', 120);
            $table->string('subject', 200);
            $table->text('body');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mail_templates');
        Schema::dropIfExists('mail_settings');
    }
};
