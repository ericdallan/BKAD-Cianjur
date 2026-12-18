<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreAsetMaintenanceRequest;
use App\Http\Requests\UpdateAsetMaintenanceRequest;
use App\Models\Aset;
use App\Models\AsetMaintenance;
use App\Models\Desa;
use App\Services\AsetStatisticsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class AsetMaintenanceController extends Controller
{
    public function __construct(
        private readonly AsetStatisticsService $statisticsService
    ) {}

    public function index(Request $request): Response
    {
        $filters = $request->only(['kecamatan_id', 'desa_id', 'aset_id', 'status', 'jenis', 'search']);

        $maintenances = AsetMaintenance::query()
            ->with(['kecamatan:id,nama', 'desa:id,nama,tipe', 'aset:id,kode,nama,kategori,status'])
            ->filter($filters)
            ->latest('tanggal_mulai')
            ->latest('id')
            ->paginate(20)
            ->withQueryString();

        $selectedDesa = ($filters['desa_id'] ?? null)
            ? Desa::query()->with('kecamatan:id,nama')->find($filters['desa_id'], ['id', 'kecamatan_id', 'nama', 'tipe'])
            : null;

        return Inertia::render('admin/maintenances/index', [
            'maintenances' => $maintenances,
            'filters' => $filters,
            'kecamatans' => $this->statisticsService->getKecamatanWithDesas(),
            'selectedDesa' => $selectedDesa,
            'jenisList' => AsetMaintenance::JENIS_LIST,
            'statusList' => AsetMaintenance::STATUS_LIST,
        ]);
    }

    public function asetsByDesa(Desa $desa): JsonResponse
    {
        $asets = $desa->asets()
            ->orderBy('nama')
            ->get(['id', 'kode', 'nama', 'kategori', 'status']);

        return response()->json(['asets' => $asets]);
    }

    public function store(StoreAsetMaintenanceRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $setAsetBaik = (bool) ($validated['set_aset_baik'] ?? false);
        unset($validated['evidence'], $validated['set_aset_baik']);

        $evidencePath = null;
        if ($request->hasFile('evidence')) {
            $evidencePath = $request->file('evidence')->store('maintenance-evidence', 'public');
        }

        $maintenance = AsetMaintenance::query()->create([
            ...$validated,
            'evidence_path' => $evidencePath,
        ]);

        if ($setAsetBaik && $maintenance->status === 'Selesai') {
            Aset::query()->whereKey($maintenance->aset_id)->update(['status' => 'Baik']);
            AsetStatisticsService::clearCache();
        }

        return back()->with('success', 'Jadwal/catatan maintenance aset berhasil ditambahkan.');
    }

    public function update(UpdateAsetMaintenanceRequest $request, AsetMaintenance $maintenance): RedirectResponse
    {
        $validated = $request->validated();
        $setAsetBaik = (bool) ($validated['set_aset_baik'] ?? false);
        unset($validated['evidence'], $validated['set_aset_baik']);

        if ($request->hasFile('evidence')) {
            if ($maintenance->evidence_path) {
                Storage::disk('public')->delete($maintenance->evidence_path);
            }
            $validated['evidence_path'] = $request->file('evidence')->store('maintenance-evidence', 'public');
        }

        $maintenance->update($validated);

        if ($setAsetBaik && $maintenance->status === 'Selesai') {
            Aset::query()->whereKey($maintenance->aset_id)->update(['status' => 'Baik']);
            AsetStatisticsService::clearCache();
        }

        return back()->with('success', 'Data maintenance aset berhasil diperbarui.');
    }

    public function destroy(AsetMaintenance $maintenance): RedirectResponse
    {
        if ($maintenance->evidence_path) {
            Storage::disk('public')->delete($maintenance->evidence_path);
        }

        $maintenance->delete();

        return back()->with('success', 'Data maintenance aset berhasil dihapus.');
    }
}
