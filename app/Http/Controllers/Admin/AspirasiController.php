<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateAspirasiStatusRequest;
use App\Models\Aspirasi;
use App\Models\Kecamatan;
use App\Services\ActivityLogger;
use App\Services\AsetStatisticsService;
use App\Services\MailConfigService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class AspirasiController extends Controller
{
    public function __construct(
        private readonly MailConfigService $mailConfigService
    ) {}

    public function index(Request $request): Response
    {
        $filters = $request->only(['status', 'jenis', 'kecamatan_id', 'search']);

        $aspirasis = Aspirasi::query()
            ->with([
                'kecamatan:id,nama',
                'desa:id,nama,tipe',
                'histories' => fn ($q) => $q->with('user:id,name')->latest(),
            ])
            ->filter($filters)
            ->latest()
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('admin/aspirasis/index', [
            'aspirasis' => $aspirasis,
            'filters' => $filters,
            'kecamatans' => Kecamatan::query()->orderBy('nama')->get(['id', 'nama']),
            'statuses' => Aspirasi::STATUS_LIST,
            'jenisList' => Aspirasi::JENIS_LIST,
        ]);
    }

    public function update(UpdateAspirasiStatusRequest $request, Aspirasi $aspirasi): RedirectResponse
    {
        $validated = $request->validated();
        $statusLama = $aspirasi->status;

        $aspirasi->update($validated);

        $aspirasi->histories()->create([
            'user_id' => $request->user()?->id,
            'status_lama' => $statusLama,
            'status_baru' => $validated['status'],
            'catatan' => $validated['catatan_admin'] ?: null,
        ]);

        ActivityLogger::log('aspirasi.updated', "Tindak lanjut aspirasi {$aspirasi->ticket_code}: {$statusLama} → {$validated['status']}", $aspirasi);

        AsetStatisticsService::clearCache();
        $this->mailConfigService->notifyAspirasi($aspirasi, 'aspirasi_status_updated', $validated['catatan_admin'] ?? null);

        return back()->with('success', 'Status & riwayat tindak lanjut aspirasi berhasil diperbarui.');
    }

    public function destroy(Aspirasi $aspirasi): RedirectResponse
    {
        if ($aspirasi->evidence_path) {
            Storage::disk('public')->delete($aspirasi->evidence_path);
        }

        $aspirasi->delete();
        AsetStatisticsService::clearCache();

        return back()->with('success', 'Data aspirasi berhasil dihapus.');
    }
}
