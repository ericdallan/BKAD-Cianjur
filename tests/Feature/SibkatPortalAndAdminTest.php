<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Jobs\SendAspirasiNotificationJob;
use App\Models\ActivityLog;
use App\Models\Aset;
use App\Models\AsetMaintenance;
use App\Models\Aspirasi;
use App\Models\Desa;
use App\Models\Kecamatan;
use App\Models\MailTemplate;
use App\Models\User;
use Database\Seeders\CianjurWilayahSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SibkatPortalAndAdminTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_portal_pages_render_and_seed_all_kecamatan(): void
    {
        $this->seed(CianjurWilayahSeeder::class);

        $this->assertSame(32, Kecamatan::query()->count());
        $this->assertGreaterThanOrEqual(354, Desa::query()->count());
        $this->assertGreaterThan(1000, Aset::query()->count());

        $this->get(route('home'))->assertOk();
        $this->get(route('portal.statistik'))->assertOk();
        $this->get(route('portal.laporan'))->assertOk();
        $this->get(route('portal.aspirasi.index'))->assertOk();

        $kec = Kecamatan::query()->firstOrFail();
        $desa = $kec->desas()->firstOrFail();

        $this->getJson(route('portal.peta.kecamatan', $kec))
            ->assertOk()
            ->assertJsonStructure(['kecamatan', 'desas']);

        $this->getJson(route('portal.peta.desa', $desa))
            ->assertOk()
            ->assertJsonStructure(['desa', 'summary', 'asets']);

        $this->get(route('portal.laporan.export.json'))->assertOk();
        $this->get(route('portal.laporan.export.csv'))->assertOk();
    }

    public function test_citizen_can_submit_aspirasi_with_coordinates_and_evidence(): void
    {
        Storage::fake('public');

        $kec = Kecamatan::query()->create([
            'kode' => '32.03.01',
            'nama' => 'Cianjur',
            'latitude' => -6.8212,
            'longitude' => 107.1400,
        ]);
        $desa = Desa::query()->create([
            'kecamatan_id' => $kec->id,
            'nama' => 'Bojongherang',
            'tipe' => 'Kelurahan',
        ]);

        // Wrong captcha rejected
        $this->withSession(['sibkat_aspirasi_captcha' => '12'])
            ->post(route('portal.aspirasi.store'), [
                'kecamatan_id' => $kec->id,
                'desa_id' => $desa->id,
                'nama' => 'Budi Santoso',
                'kontak' => '081234567890',
                'jenis' => 'Perbaikan Aset',
                'judul' => 'Perbaikan Drainase Utama',
                'detail' => 'Saluran drainase tersumbat dan perlu normalisasi segera.',
                'captcha' => '99',
            ])
            ->assertSessionHasErrors('captcha');

        // Valid captcha accepted
        $response = $this->withSession(['sibkat_aspirasi_captcha' => '12'])
            ->post(route('portal.aspirasi.store'), [
                'kecamatan_id' => $kec->id,
                'desa_id' => $desa->id,
                'nama' => 'Budi Santoso',
                'kontak' => '081234567890',
                'jenis' => 'Perbaikan Aset',
                'judul' => 'Perbaikan Drainase Utama',
                'detail' => 'Saluran drainase tersumbat dan perlu normalisasi segera.',
                'latitude' => -6.8225,
                'longitude' => 107.1415,
                'evidence' => UploadedFile::fake()->create('bukti.pdf', 120, 'application/pdf'),
                'captcha' => '12',
            ]);

        $response->assertRedirect(route('portal.aspirasi.index'));

        $aspirasi = Aspirasi::query()->where('judul', 'Perbaikan Drainase Utama')->firstOrFail();
        $this->assertSame('Pending', $aspirasi->status);
        $this->assertEqualsWithDelta(-6.8225, $aspirasi->latitude, 0.0001);
        $this->assertEqualsWithDelta(107.1415, $aspirasi->longitude, 0.0001);
        $this->assertNotNull($aspirasi->evidence_path);
        $this->assertSame(1, $aspirasi->histories()->count());
        $this->assertTrue(Storage::disk('public')->exists($aspirasi->evidence_path));
    }

    public function test_admin_can_crud_kecamatan_coordinates(): void
    {
        $admin = User::factory()->create();

        $this->actingAs($admin)
            ->post(route('admin.kecamatans.store'), [
                'kode' => '32.03.99',
                'nama' => 'Kecamatan Uji',
                'latitude' => -6.8500,
                'longitude' => 107.1500,
            ])
            ->assertRedirect();

        $kec = Kecamatan::query()->where('kode', '32.03.99')->firstOrFail();

        $this->actingAs($admin)
            ->put(route('admin.kecamatans.update', $kec), [
                'kode' => '32.03.99',
                'nama' => 'Kecamatan Uji Updated',
                'latitude' => -6.8600,
                'longitude' => 107.1600,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('kecamatans', [
            'id' => $kec->id,
            'nama' => 'Kecamatan Uji Updated',
        ]);

        $this->actingAs($admin)
            ->delete(route('admin.kecamatans.destroy', $kec))
            ->assertRedirect();

        $this->assertDatabaseMissing('kecamatans', ['id' => $kec->id]);
    }

    public function test_admin_routes_require_authentication_and_support_crud(): void
    {
        $this->get(route('admin.asets.index'))->assertRedirect(route('login'));
        $this->get(route('admin.aspirasis.index'))->assertRedirect(route('login'));

        $admin = User::factory()->create();
        $kec = Kecamatan::query()->create([
            'kode' => '32.03.01',
            'nama' => 'Cianjur',
            'latitude' => -6.8212,
            'longitude' => 107.1400,
        ]);
        $desa = Desa::query()->create([
            'kecamatan_id' => $kec->id,
            'nama' => 'Sayang',
            'tipe' => 'Kelurahan',
        ]);

        // Create Aset
        $this->actingAs($admin)
            ->post(route('admin.asets.store'), [
                'kecamatan_id' => $kec->id,
                'desa_id' => $desa->id,
                'kode' => 'KDS-TEST-01',
                'nama' => 'Kantor Kelurahan Sayang',
                'kategori' => 'Bangunan',
                'nilai' => 500_000_000,
                'tahun' => 2024,
                'status' => 'Baik',
                'keterangan' => 'Kondisi terawat',
                'latitude' => -6.8231,
                'longitude' => 107.1422,
            ])
            ->assertRedirect();

        $aset = Aset::query()->where('kode', 'KDS-TEST-01')->firstOrFail();
        $this->assertEqualsWithDelta(-6.8231, $aset->latitude, 0.0001);
        $this->assertEqualsWithDelta(107.1422, $aset->longitude, 0.0001);

        // Update Aset
        $this->actingAs($admin)
            ->put(route('admin.asets.update', $aset), [
                'kecamatan_id' => $kec->id,
                'desa_id' => $desa->id,
                'kode' => 'KDS-TEST-01',
                'nama' => 'Kantor Kelurahan Sayang (Renovasi)',
                'kategori' => 'Bangunan',
                'nilai' => 650_000_000,
                'tahun' => 2025,
                'status' => 'Rusak',
                'keterangan' => 'Perlu perbaikan atap',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('asets', [
            'id' => $aset->id,
            'status' => 'Rusak',
            'nilai' => 650_000_000,
        ]);

        // Update Aspirasi status
        $aspirasi = Aspirasi::query()->create([
            'kecamatan_id' => $kec->id,
            'desa_id' => $desa->id,
            'nama' => 'Warga',
            'kontak' => '081200000000',
            'jenis' => 'Perbaikan Aset',
            'judul' => 'Lampu Jalan Padam',
            'detail' => 'Lampu PJU di jalan utama padam sejak 3 hari lalu.',
            'status' => 'Pending',
        ]);

        $this->actingAs($admin)
            ->put(route('admin.aspirasis.update', $aspirasi), [
                'status' => 'Done',
                'catatan_admin' => 'Sudah diperbaiki oleh tim teknis.',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('aspirasis', [
            'id' => $aspirasi->id,
            'status' => 'Done',
            'catatan_admin' => 'Sudah diperbaiki oleh tim teknis.',
        ]);

        $this->assertDatabaseHas('aspirasi_histories', [
            'aspirasi_id' => $aspirasi->id,
            'user_id' => $admin->id,
            'status_lama' => 'Pending',
            'status_baru' => 'Done',
        ]);

        // Delete Aset & Aspirasi
        $this->actingAs($admin)->delete(route('admin.asets.destroy', $aset))->assertRedirect();
        $this->actingAs($admin)->delete(route('admin.aspirasis.destroy', $aspirasi))->assertRedirect();

        $this->assertDatabaseMissing('asets', ['id' => $aset->id]);
        $this->assertDatabaseMissing('aspirasis', ['id' => $aspirasi->id]);
    }

    public function test_admin_can_crud_desa_and_aset_maintenance(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create();
        $kec = Kecamatan::query()->create([
            'kode' => '32.03.55',
            'nama' => 'Kecamatan Maintenance',
            'latitude' => -6.85,
            'longitude' => 107.15,
        ]);

        // Create Desa
        $this->actingAs($admin)
            ->post(route('admin.desas.store'), [
                'kecamatan_id' => $kec->id,
                'nama' => 'Desa Sejahtera',
                'tipe' => 'Desa',
            ])
            ->assertRedirect();

        $desa = Desa::query()->where('nama', 'Desa Sejahtera')->firstOrFail();

        // Update Desa
        $this->actingAs($admin)
            ->put(route('admin.desas.update', $desa), [
                'kecamatan_id' => $kec->id,
                'nama' => 'Kelurahan Sejahtera',
                'tipe' => 'Kelurahan',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('desas', [
            'id' => $desa->id,
            'nama' => 'Kelurahan Sejahtera',
            'tipe' => 'Kelurahan',
        ]);

        $aset = Aset::query()->create([
            'kecamatan_id' => $kec->id,
            'desa_id' => $desa->id,
            'kode' => 'INF-MNT-01',
            'nama' => 'Jalan Utama Sejahtera',
            'kategori' => 'Infrastruktur',
            'nilai' => 300_000_000,
            'tahun' => 2021,
            'status' => 'Rusak',
        ]);

        // Fetch assets by desa
        $this->actingAs($admin)
            ->getJson(route('admin.maintenances.desa-asets', $desa))
            ->assertOk()
            ->assertJsonCount(1, 'asets');

        // Create Maintenance with Selesai + set_aset_baik + evidence
        $this->actingAs($admin)
            ->post(route('admin.maintenances.store'), [
                'kecamatan_id' => $kec->id,
                'desa_id' => $desa->id,
                'aset_id' => $aset->id,
                'judul' => 'Pengaspalan Ulang Jalan Utama',
                'jenis' => 'Rehabilitasi',
                'tanggal_mulai' => '2026-12-01',
                'tanggal_selesai' => '2026-12-15',
                'biaya' => 45_000_000,
                'status' => 'Selesai',
                'pelaksana' => 'CV Karya Mandiri',
                'catatan' => 'Selesai 100% sesuai spesifikasi.',
                'set_aset_baik' => true,
                'evidence' => UploadedFile::fake()->create('bast.pdf', 80, 'application/pdf'),
            ])
            ->assertRedirect();

        $maintenance = AsetMaintenance::query()->where('judul', 'Pengaspalan Ulang Jalan Utama')->firstOrFail();
        $this->assertSame('Baik', $aset->fresh()->status);
        $this->assertNotNull($maintenance->evidence_path);
        $this->assertTrue(Storage::disk('public')->exists($maintenance->evidence_path));

        // Delete Maintenance & Desa
        $this->actingAs($admin)->delete(route('admin.maintenances.destroy', $maintenance))->assertRedirect();
        $this->assertDatabaseMissing('aset_maintenances', ['id' => $maintenance->id]);

        $this->actingAs($admin)->delete(route('admin.desas.destroy', $desa))->assertRedirect();
        $this->assertDatabaseMissing('desas', ['id' => $desa->id]);
    }

    public function test_admin_reports_pages_and_csv_exports_work(): void
    {
        $admin = User::factory()->create();

        $this->actingAs($admin)->get(route('admin.reports.index', ['tab' => 'rekap']))->assertOk();
        $this->actingAs($admin)->get(route('admin.reports.index', ['tab' => 'aset']))->assertOk();
        $this->actingAs($admin)->get(route('admin.reports.index', ['tab' => 'maintenance']))->assertOk();

        $this->actingAs($admin)->get(route('admin.reports.export.rekap-csv'))->assertOk();
        $this->actingAs($admin)->get(route('admin.reports.export.aset-csv'))->assertOk();
        $this->actingAs($admin)->get(route('admin.reports.export.maintenance-csv'))->assertOk();
    }

    public function test_admin_can_manage_users_and_cannot_delete_self(): void
    {
        $admin = User::factory()->create();

        $this->actingAs($admin)->get(route('admin.users.index'))->assertOk();

        // Create user
        $this->actingAs($admin)
            ->post(route('admin.users.store'), [
                'name' => 'Operator Cianjur',
                'email' => 'operator@bkad-cianjur.go.id',
                'role' => 'admin_bkad',
                'password' => 'Password123!',
                'password_confirmation' => 'Password123!',
            ])
            ->assertRedirect();

        $operator = User::query()->where('email', 'operator@bkad-cianjur.go.id')->firstOrFail();

        // Update user without changing password
        $this->actingAs($admin)
            ->put(route('admin.users.update', $operator), [
                'name' => 'Operator Cianjur Updated',
                'email' => 'operator@bkad-cianjur.go.id',
                'role' => 'admin_bkad',
                'password' => '',
                'password_confirmation' => '',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('users', [
            'id' => $operator->id,
            'name' => 'Operator Cianjur Updated',
        ]);

        // Self-delete blocked
        $this->actingAs($admin)
            ->delete(route('admin.users.destroy', $admin))
            ->assertRedirect();
        $this->assertDatabaseHas('users', ['id' => $admin->id]);

        // Delete other user
        $this->actingAs($admin)
            ->delete(route('admin.users.destroy', $operator))
            ->assertRedirect();
        $this->assertDatabaseMissing('users', ['id' => $operator->id]);
    }

    public function test_admin_can_configure_mail_settings_templates_and_send_test_mail(): void
    {
        $admin = User::factory()->create();

        $this->actingAs($admin)->get(route('admin.mail-settings.index'))->assertOk();

        // Update SMTP to log driver for safe test send
        $this->actingAs($admin)
            ->put(route('admin.mail-settings.smtp'), [
                'mailer' => 'log',
                'host' => '127.0.0.1',
                'port' => 1025,
                'username' => '',
                'password' => '',
                'encryption' => '',
                'from_address' => 'sibkat@bkad-cianjur.go.id',
                'from_name' => 'SIBKAT Cianjur',
                'notify_on_aspirasi_created' => true,
                'notify_on_aspirasi_updated' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('mail_settings', [
            'mailer' => 'log',
            'from_address' => 'sibkat@bkad-cianjur.go.id',
        ]);

        $template = MailTemplate::query()->firstOrFail();

        $this->actingAs($admin)
            ->put(route('admin.mail-settings.templates.update', $template), [
                'subject' => '[Updated] {{judul}}',
                'body' => 'Halo {{nama}}, status terbaru: {{status}}',
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('mail_templates', [
            'id' => $template->id,
            'subject' => '[Updated] {{judul}}',
        ]);

        $this->actingAs($admin)
            ->post(route('admin.mail-settings.test'), [
                'recipient_email' => 'test@bkad-cianjur.go.id',
            ])
            ->assertRedirect()
            ->assertSessionHas('success');
    }

    public function test_rbac_audit_log_ticket_code_queue_and_bulk_csv_import(): void
    {
        Queue::fake();

        $kecA = Kecamatan::query()->create(['kode' => '32.03.81', 'nama' => 'Cianjur', 'latitude' => -6.82, 'longitude' => 107.14]);
        $kecB = Kecamatan::query()->create(['kode' => '32.03.82', 'nama' => 'Pacet', 'latitude' => -6.75, 'longitude' => 107.04]);
        $desaA = Desa::query()->create(['kecamatan_id' => $kecA->id, 'nama' => 'Bojongherang', 'tipe' => 'Kelurahan']);

        $superAdmin = User::factory()->create(['role' => User::ROLE_SUPER_ADMIN]);
        $operator = User::factory()->create(['role' => User::ROLE_OPERATOR_KECAMATAN, 'kecamatan_id' => $kecA->id]);

        // RBAC restrictions for operator_kecamatan
        $this->actingAs($operator)->get(route('admin.users.index'))->assertForbidden();
        $this->actingAs($operator)->get(route('admin.mail-settings.index'))->assertForbidden();
        $this->actingAs($operator)->get(route('admin.kecamatans.index'))->assertForbidden();
        $this->actingAs($operator)->get(route('admin.asets.index'))->assertOk();

        // Ticket code & queued email on aspirasi submit
        $this->withSession(['sibkat_aspirasi_captcha' => '9'])
            ->post(route('portal.aspirasi.store'), [
                'kecamatan_id' => $kecA->id,
                'desa_id' => $desaA->id,
                'nama' => 'Warga Uji',
                'kontak' => 'warga@example.com',
                'jenis' => 'Perbaikan Aset',
                'judul' => 'Uji Tiket & Queue',
                'detail' => 'Detail aspirasi untuk verifikasi nomor tiket dan antrean email.',
                'captcha' => '9',
            ])
            ->assertSessionHas('ticket_code');

        $aspirasi = Aspirasi::query()->where('judul', 'Uji Tiket & Queue')->firstOrFail();
        $this->assertStringStartsWith('ASP-', (string) $aspirasi->ticket_code);
        Queue::assertPushed(SendAspirasiNotificationJob::class);

        // Bulk CSV Import + Audit Log
        $csvContent = "kecamatan,desa,kode,nama,kategori,nilai,tahun,status,latitude,longitude,keterangan\n"
            ."Cianjur,Bojongherang,IMP-001,Gedung Serbaguna,Bangunan,500000000,2024,Baik,-6.8212,107.1400,Test import\n";

        $this->actingAs($superAdmin)
            ->post(route('admin.asets.import'), [
                'file' => UploadedFile::fake()->createWithContent('asets.csv', $csvContent),
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('asets', ['kode' => 'IMP-001', 'nama' => 'Gedung Serbaguna']);
        $this->assertGreaterThan(0, ActivityLog::query()->where('action', 'aset.imported')->count());
        $this->actingAs($superAdmin)->get(route('admin.audit-logs.index'))->assertOk();
        $this->actingAs($superAdmin)->get(route('admin.asets.import.template'))->assertOk();
    }
}
