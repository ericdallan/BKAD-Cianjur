<?php

declare(strict_types=1);

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Models\Desa;
use App\Models\Kecamatan;
use App\Services\AsetStatisticsService;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;
use Inertia\Response;

class PetaController extends Controller
{
    public function __construct(
        private readonly AsetStatisticsService $statisticsService
    ) {}

    public function index(): Response
    {
        return Inertia::render('portal/peta', [
            'kecamatans' => $this->statisticsService->getKecamatanSummaries(),
        ]);
    }

    public function kecamatanDetail(Kecamatan $kecamatan): JsonResponse
    {
        $desas = $kecamatan->desas()
            ->withCount('asets')
            ->withSum('asets as total_nilai', 'nilai')
            ->orderByDesc('tipe')
            ->orderBy('nama')
            ->get()
            ->map(fn (Desa $desa): array => [
                'id' => $desa->id,
                'nama' => $desa->nama,
                'tipe' => $desa->tipe,
                'asets_count' => (int) $desa->asets_count,
                'total_nilai' => (int) ($desa->total_nilai ?? 0),
                'total_nilai_miliar' => round(((int) ($desa->total_nilai ?? 0)) / 1_000_000_000, 2),
            ]);

        return response()->json([
            'kecamatan' => [
                'id' => $kecamatan->id,
                'kode' => $kecamatan->kode,
                'nama' => $kecamatan->nama,
                'latitude' => $kecamatan->latitude,
                'longitude' => $kecamatan->longitude,
            ],
            'desas' => $desas,
        ]);
    }

    public function desaDetail(Desa $desa): JsonResponse
    {
        $desa->load('kecamatan:id,nama,kode');

        $asets = $desa->asets()
            ->orderBy('kategori')
            ->orderBy('nama')
            ->get(['id', 'kode', 'nama', 'kategori', 'nilai', 'tahun', 'status', 'keterangan', 'latitude', 'longitude']);

        $totalNilai = (int) $asets->sum('nilai');
        $baikCount = $asets->where('status', 'Baik')->count();
        $rusakCount = $asets->where('status', 'Rusak')->count();

        return response()->json([
            'desa' => [
                'id' => $desa->id,
                'nama' => $desa->nama,
                'tipe' => $desa->tipe,
                'kecamatan_id' => $desa->kecamatan_id,
                'kecamatan_nama' => $desa->kecamatan?->nama,
            ],
            'summary' => [
                'total_aset' => $asets->count(),
                'baik' => $baikCount,
                'rusak' => $rusakCount,
                'total_nilai' => $totalNilai,
                'total_nilai_miliar' => round($totalNilai / 1_000_000_000, 2),
            ],
            'asets' => $asets,
        ]);
    }
}
