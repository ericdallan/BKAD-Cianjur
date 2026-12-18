<?php

declare(strict_types=1);

namespace App\Services;

use App\Jobs\SendAspirasiNotificationJob;
use App\Models\Aspirasi;
use App\Models\MailSetting;
use App\Models\MailTemplate;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

class MailConfigService
{
    public function getSettings(): MailSetting
    {
        return MailSetting::query()->firstOrCreate([], [
            'mailer' => (string) config('mail.default', 'log'),
            'host' => (string) config('mail.mailers.smtp.host', '127.0.0.1'),
            'port' => (int) config('mail.mailers.smtp.port', 1025),
            'username' => config('mail.mailers.smtp.username'),
            'encryption' => config('mail.mailers.smtp.scheme', 'tls'),
            'from_address' => (string) config('mail.from.address', 'noreply@bkad-cianjur.go.id'),
            'from_name' => (string) config('mail.from.name', 'SIBKAT Cianjur'),
            'notify_on_aspirasi_created' => false,
            'notify_on_aspirasi_updated' => false,
        ]);
    }

    /**
     * @return Collection<int, MailTemplate>
     */
    public function getTemplates(): Collection
    {
        $defaults = [
            [
                'slug' => 'aspirasi_received',
                'name' => 'Konfirmasi Aspirasi Diterima',
                'subject' => '[SIBKAT Cianjur] Aspirasi Anda Diterima: {{judul}}',
                'body' => "Halo {{nama}},\n\nTerima kasih telah menyampaikan aspirasi melalui SIBKAT Cianjur.\n\nJudul: {{judul}}\nJenis: {{jenis}}\nWilayah: {{wilayah}}\nStatus: {{status}}\n\nTim BKAD Kabupaten Cianjur akan segera meninjau laporan Anda.\n\nSalam,\nBKAD Kabupaten Cianjur",
            ],
            [
                'slug' => 'aspirasi_status_updated',
                'name' => 'Pembaruan Status Tindak Lanjut Aspirasi',
                'subject' => '[SIBKAT Cianjur] Pembaruan Status ({{status}}): {{judul}}',
                'body' => "Halo {{nama}},\n\nStatus tindak lanjut aspirasi Anda telah diperbarui.\n\nJudul: {{judul}}\nWilayah: {{wilayah}}\nStatus Terbaru: {{status}}\nCatatan Petugas: {{catatan}}\n\nAnda dapat memantau riwayat tindak lanjut lengkap melalui halaman Aspirasi SIBKAT Cianjur.\n\nSalam,\nBKAD Kabupaten Cianjur",
            ],
        ];

        foreach ($defaults as $item) {
            MailTemplate::query()->firstOrCreate(['slug' => $item['slug']], $item);
        }

        return MailTemplate::query()->orderBy('id')->get();
    }

    public function applyRuntimeConfig(): MailSetting
    {
        $settings = $this->getSettings();

        config([
            'mail.default' => $settings->mailer,
            'mail.mailers.smtp.host' => $settings->host,
            'mail.mailers.smtp.port' => $settings->port,
            'mail.mailers.smtp.username' => $settings->username,
            'mail.mailers.smtp.password' => $settings->password,
            'mail.mailers.smtp.encryption' => $settings->encryption ?: null,
            'mail.from.address' => $settings->from_address,
            'mail.from.name' => $settings->from_name,
        ]);

        Mail::purge($settings->mailer);

        return $settings;
    }

    public function sendTestMail(string $recipientEmail): void
    {
        $settings = $this->applyRuntimeConfig();

        Mail::raw(
            "Halo,\n\nIni adalah email uji coba dari pengaturan SMTP SIBKAT Cianjur (BKAD Kabupaten Cianjur).\nMailer: {$settings->mailer}\nHost: {$settings->host}:{$settings->port}\nWaktu: ".now()->format('d M Y H:i:s'),
            function ($message) use ($recipientEmail): void {
                $message->to($recipientEmail)
                    ->subject('[SIBKAT Cianjur] Uji Coba Konfigurasi Email');
            }
        );
    }

    public function notifyAspirasi(Aspirasi $aspirasi, string $templateSlug, ?string $catatan = null): void
    {
        if (! filter_var($aspirasi->kontak, FILTER_VALIDATE_EMAIL)) {
            return;
        }

        SendAspirasiNotificationJob::dispatch($aspirasi->id, $templateSlug, $catatan);
    }

    public function sendAspirasiEmailNow(Aspirasi $aspirasi, string $templateSlug, ?string $catatan = null): void
    {
        if (! filter_var($aspirasi->kontak, FILTER_VALIDATE_EMAIL)) {
            return;
        }

        $settings = $this->getSettings();
        $shouldNotify = match ($templateSlug) {
            'aspirasi_received' => $settings->notify_on_aspirasi_created,
            'aspirasi_status_updated' => $settings->notify_on_aspirasi_updated,
            default => false,
        };

        if (! $shouldNotify) {
            return;
        }

        $this->getTemplates();
        $template = MailTemplate::query()->where('slug', $templateSlug)->where('is_active', true)->first();
        if (! $template) {
            return;
        }

        $aspirasi->loadMissing(['kecamatan:id,nama', 'desa:id,nama,tipe']);

        $variables = [
            '{{nama}}' => $aspirasi->nama,
            '{{judul}}' => $aspirasi->judul,
            '{{jenis}}' => $aspirasi->jenis,
            '{{status}}' => $aspirasi->status,
            '{{catatan}}' => $catatan ?: ($aspirasi->catatan_admin ?: '-'),
            '{{wilayah}}' => trim(($aspirasi->desa?->nama ?? '').', Kec. '.($aspirasi->kecamatan?->nama ?? ''), ', '),
        ];

        $subject = strtr($template->subject, $variables);
        $body = strtr($template->body, $variables);

        try {
            $this->applyRuntimeConfig();
            Mail::raw($body, function ($message) use ($aspirasi, $subject): void {
                $message->to($aspirasi->kontak)->subject($subject);
            });
        } catch (Throwable $e) {
            Log::warning('Failed to send aspirasi notification email', [
                'aspirasi_id' => $aspirasi->id,
                'template' => $templateSlug,
                'error' => $e->getMessage(),
            ]);
        }
    }
}
