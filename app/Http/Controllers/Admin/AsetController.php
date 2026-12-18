<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreAsetRequest;
use App\Http\Requests\UpdateAsetRequest;
use App\Models\Aset;
use App\Services\ActivityLogger;
use App\Services\AsetStatisticsService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AsetController extends Controller
{
    public function __construct(
        private readonly AsetStatisticsService $statisticsService
    ) {}

    public function index(Request $request): Response
    {
        $filters = $request->only(['kecamatan_id', 'desa_id', 'status', 'kategori', 'search']);
        $user = $request->user();
        if ($user?->isOperatorKecamatan() && $user->kecamatan_id) {
            $filters['kecamatan_id'] = (string) $user->kecamatan_id;
        }

        $asets = Aset::query()
            ->with(['kecamatan:id,nama', 'desa:id,nama,tipe'])
            ->filter($filters)
            ->latest()
            ->paginate(20)
            ->withQueryString();

        $kecamatans = $this->statisticsService->getKecamatanWithDesas();
        if ($user?->isOperatorKecamatan() && $user->kecamatan_id) {
            $kecamatans = $kecamatans->where('id', $user->kecamatan_id)->values();
        }

        return Inertia::render('admin/asets/index', [
            'asets' => $asets,
            'filters' => $filters,
            'kecamatans' => $kecamatans,
            'kategoris' => Aset::KATEGORI_LIST,
            'statuses' => Aset::STATUS_LIST,
        ]);
    }

    public function store(StoreAsetRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $user = $request->user();
        if ($user?->isOperatorKecamatan() && (int) $validated['kecamatan_id'] !== (int) $user->kecamatan_id) {
            abort(403, 'Operator kecamatan hanya dapat menambahkan aset di wilayah kecamatannya.');
        }

        $aset = Aset::query()->create($validated);
        ActivityLogger::log('aset.created', "Menambahkan aset {$aset->nama} ({$aset->kode})", $aset, [
            'nilai' => $aset->nilai,
            'status' => $aset->status,
        ]);
        AsetStatisticsService::clearCache();

        return back()->with('success', 'Data aset berhasil ditambahkan.');
    }

    public function update(UpdateAsetRequest $request, Aset $aset): RedirectResponse
    {
        $user = $request->user();
        if ($user?->isOperatorKecamatan() && (int) $aset->kecamatan_id !== (int) $user->kecamatan_id) {
            abort(403, 'Operator kecamatan hanya dapat mengubah aset di wilayah kecamatannya.');
        }

        $before = ['nilai' => $aset->nilai, 'status' => $aset->status];
        $aset->update($request->validated());
        ActivityLogger::log('aset.updated', "Memperbarui aset {$aset->nama} ({$aset->kode})", $aset, [
            'before' => $before,
            'after' => ['nilai' => $aset->nilai, 'status' => $aset->status],
        ]);
        AsetStatisticsService::clearCache();

        return back()->with('success', 'Data aset berhasil diperbarui.');
    }

    public function destroy(Request $request, Aset $aset): RedirectResponse
    {
        $user = $request->user();
        if ($user?->isOperatorKecamatan() && (int) $aset->kecamatan_id !== (int) $user->kecamatan_id) {
            abort(403, 'Operator kecamatan hanya dapat menghapus aset di wilayah kecamatannya.');
        }

        ActivityLogger::log('aset.deleted', "Menghapus aset {$aset->nama} ({$aset->kode})", $aset, [
            'nilai' => $aset->nilai,
        ]);
        $aset->delete();
        AsetStatisticsService::clearCache();

        return back()->with('success', 'Data aset berhasil dihapus.');
    }
}
