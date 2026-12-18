<?php

declare(strict_types=1);

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreAspirasiRequest;
use App\Models\Aspirasi;
use App\Services\AsetStatisticsService;
use App\Services\CaptchaService;
use App\Services\MailConfigService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AspirasiController extends Controller
{
    public function __construct(
        private readonly AsetStatisticsService $statisticsService,
        private readonly CaptchaService $captchaService,
        private readonly MailConfigService $mailConfigService
    ) {}

    public function index(Request $request): Response
    {
        $filters = $request->only(['status', 'search']);

        $aspirasis = Aspirasi::query()
            ->select([
                'id',
                'ticket_code',
                'kecamatan_id',
                'desa_id',
                'jenis',
                'judul',
                'detail',
                'latitude',
                'longitude',
                'evidence_path',
                'status',
                'catatan_admin',
                'created_at',
            ])
            ->with([
                'kecamatan:id,nama',
                'desa:id,nama,tipe',
                'histories' => fn ($q) => $q->with('user:id,name')->latest(),
            ])
            ->filter($filters)
            ->latest()
            ->paginate(9)
            ->withQueryString();

        return Inertia::render('portal/aspirasi', [
            'kecamatans' => $this->statisticsService->getKecamatanWithDesas(),
            'aspirasis' => $aspirasis,
            'filters' => $filters,
            'jenisList' => Aspirasi::JENIS_LIST,
            'statusList' => Aspirasi::STATUS_LIST,
            'captcha' => $this->captchaService->generate(),
        ]);
    }

    public function refreshCaptcha(): JsonResponse
    {
        return response()->json($this->captchaService->generate());
    }

    public function store(StoreAspirasiRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $evidencePath = null;

        if ($request->hasFile('evidence')) {
            $evidencePath = $request->file('evidence')->store('aspirasi-evidence', 'public');
        }

        unset($validated['evidence'], $validated['captcha']);

        $aspirasi = Aspirasi::query()->create([
            ...$validated,
            'evidence_path' => $evidencePath,
            'status' => 'Pending',
        ]);

        $aspirasi->histories()->create([
            'user_id' => null,
            'status_lama' => null,
            'status_baru' => 'Pending',
            'catatan' => 'Aspirasi diterima oleh sistem SIBKAT Cianjur dan menunggu verifikasi petugas BKAD.',
        ]);

        AsetStatisticsService::clearCache();
        $this->mailConfigService->notifyAspirasi($aspirasi, 'aspirasi_received');

        return to_route('portal.aspirasi.index')
            ->with('success', 'Aspirasi berhasil dikirim! Simpan nomor tiket Anda untuk memantau tindak lanjut.')
            ->with('ticket_code', $aspirasi->ticket_code);
    }
}
