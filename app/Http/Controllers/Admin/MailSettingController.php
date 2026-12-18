<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\SendTestMailRequest;
use App\Http\Requests\UpdateMailSettingRequest;
use App\Http\Requests\UpdateMailTemplateRequest;
use App\Models\MailTemplate;
use App\Services\ActivityLogger;
use App\Services\MailConfigService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class MailSettingController extends Controller
{
    public function __construct(
        private readonly MailConfigService $mailConfigService
    ) {}

    public function index(): Response
    {
        $settings = $this->mailConfigService->getSettings();

        return Inertia::render('admin/mail-settings/index', [
            'settings' => [
                'mailer' => $settings->mailer,
                'host' => $settings->host ?? '',
                'port' => $settings->port,
                'username' => $settings->username ?? '',
                'has_password' => ! empty($settings->password),
                'encryption' => $settings->encryption ?? '',
                'from_address' => $settings->from_address,
                'from_name' => $settings->from_name,
                'notify_on_aspirasi_created' => $settings->notify_on_aspirasi_created,
                'notify_on_aspirasi_updated' => $settings->notify_on_aspirasi_updated,
            ],
            'templates' => $this->mailConfigService->getTemplates(),
        ]);
    }

    public function updateSmtp(UpdateMailSettingRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $settings = $this->mailConfigService->getSettings();

        if (empty($validated['password'])) {
            unset($validated['password']);
        }

        $validated['encryption'] = $validated['encryption'] ?: null;
        $settings->update($validated);
        ActivityLogger::log('mail.smtp_updated', "Memperbarui pengaturan SMTP ({$settings->mailer} - {$settings->host})", $settings);

        return back()->with('success', 'Pengaturan SMTP berhasil disimpan.');
    }

    public function updateTemplate(UpdateMailTemplateRequest $request, MailTemplate $template): RedirectResponse
    {
        $template->update($request->validated());

        return back()->with('success', "Template email \"{$template->name}\" berhasil diperbarui.");
    }

    public function sendTest(SendTestMailRequest $request): RedirectResponse
    {
        try {
            $this->mailConfigService->sendTestMail($request->validated('recipient_email'));

            return back()->with('success', 'Email uji coba berhasil dikirim ke '.$request->validated('recipient_email').'.');
        } catch (Throwable $e) {
            return back()->with('error', 'Gagal mengirim email uji coba: '.$e->getMessage());
        }
    }
}
