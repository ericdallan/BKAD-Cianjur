<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreDesaRequest;
use App\Http\Requests\UpdateDesaRequest;
use App\Models\Desa;
use App\Models\Kecamatan;
use App\Services\AsetStatisticsService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DesaController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->only(['kecamatan_id', 'tipe', 'search']);

        $desas = Desa::query()
            ->with('kecamatan:id,kode,nama')
            ->withCount(['asets', 'maintenances'])
            ->when($filters['kecamatan_id'] ?? null, fn ($q, $val) => $q->where('kecamatan_id', $val))
            ->when($filters['tipe'] ?? null, fn ($q, $val) => $q->where('tipe', $val))
            ->when($filters['search'] ?? null, fn ($q, $val) => $q->where('nama', 'like', "%{$val}%"))
            ->orderBy('kecamatan_id')
            ->orderByDesc('tipe')
            ->orderBy('nama')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('admin/desas/index', [
            'desas' => $desas,
            'filters' => $filters,
            'kecamatans' => Kecamatan::query()->orderBy('nama')->get(['id', 'kode', 'nama']),
        ]);
    }

    public function store(StoreDesaRequest $request): RedirectResponse
    {
        Desa::query()->create($request->validated());
        AsetStatisticsService::clearCache();

        return back()->with('success', 'Data desa/kelurahan berhasil ditambahkan.');
    }

    public function update(UpdateDesaRequest $request, Desa $desa): RedirectResponse
    {
        $desa->update($request->validated());
        AsetStatisticsService::clearCache();

        return back()->with('success', 'Data desa/kelurahan berhasil diperbarui.');
    }

    public function destroy(Desa $desa): RedirectResponse
    {
        $desa->delete();
        AsetStatisticsService::clearCache();

        return back()->with('success', 'Data desa/kelurahan berhasil dihapus.');
    }
}
