<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Aset;
use App\Models\Aspirasi;
use App\Models\Desa;
use App\Models\Kecamatan;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class AsetStatisticsService
{
    private const CACHE_TTL_SECONDS = 600;

    private const KEY_KECAMATAN_SUMMARIES = 'sibkat:kecamatan_summaries';

    private const KEY_OVERVIEW_STATS = 'sibkat:overview_stats';

    private const KEY_KECAMATAN_WITH_DESAS = 'sibkat:kecamatan_with_desas';

    public static function clearCache(): void
    {
        Cache::forget(self::KEY_KECAMATAN_SUMMARIES);
        Cache::forget(self::KEY_OVERVIEW_STATS);
        Cache::forget(self::KEY_KECAMATAN_WITH_DESAS);
    }

    /**
     * Kecamatan summary list with desa count, asset count, and total value (in Rupiah & Miliar).
     *
     * @return Collection<int, array<string, mixed>>
     */
    public function getKecamatanSummaries(): Collection
    {
        return Cache::remember(self::KEY_KECAMATAN_SUMMARIES, self::CACHE_TTL_SECONDS, function (): Collection {
            return Kecamatan::query()
                ->withCount(['desas', 'asets'])
                ->withSum('asets as total_nilai', 'nilai')
                ->orderBy('kode')
                ->get()
                ->map(fn (Kecamatan $kec): array => [
                    'id' => $kec->id,
                    'kode' => $kec->kode,
                    'nama' => $kec->nama,
                    'latitude' => $kec->latitude,
                    'longitude' => $kec->longitude,
                    'desas_count' => (int) $kec->desas_count,
                    'asets_count' => (int) $kec->asets_count,
                    'total_nilai' => (int) ($kec->total_nilai ?? 0),
                    'total_nilai_miliar' => round(((int) ($kec->total_nilai ?? 0)) / 1_000_000_000, 2),
                ]);
        });
    }

    /**
     * Cached kecamatan + desas dropdown dataset for forms and filters.
     *
     * @return Collection<int, Kecamatan>
     */
    public function getKecamatanWithDesas(): Collection
    {
        return Cache::remember(self::KEY_KECAMATAN_WITH_DESAS, self::CACHE_TTL_SECONDS, function (): Collection {
            return Kecamatan::query()
                ->with(['desas' => fn ($q) => $q->orderByDesc('tipe')->orderBy('nama')->select('id', 'kecamatan_id', 'nama', 'tipe')])
                ->orderBy('nama')
                ->get(['id', 'nama', 'latitude', 'longitude']);
        });
    }

    /**
     * Overall KPI summary and chart datasets for Statistik & Admin Dashboard.
     *
     * @return array<string, mixed>
     */
    public function getOverviewStats(): array
    {
        return Cache::remember(self::KEY_OVERVIEW_STATS, self::CACHE_TTL_SECONDS, function (): array {
            $totalKecamatan = Kecamatan::query()->count();
            $totalDesa = Desa::query()->count();
            $totalKelurahan = Desa::query()->where('tipe', 'Kelurahan')->count();

            $asetSummary = Aset::query()
                ->selectRaw('COUNT(*) as total_aset, COALESCE(SUM(nilai), 0) as total_nilai')
                ->selectRaw("SUM(CASE WHEN status = 'Baik' THEN 1 ELSE 0 END) as aset_baik")
                ->selectRaw("SUM(CASE WHEN status = 'Rusak' THEN 1 ELSE 0 END) as aset_rusak")
                ->first();

            $aspirasiPending = Aspirasi::query()->where('status', 'Pending')->count();
            $aspirasiTotal = Aspirasi::query()->count();

            $byKategori = Aset::query()
                ->select('kategori', DB::raw('COUNT(*) as jumlah'), DB::raw('COALESCE(SUM(nilai), 0) as total_nilai'))
                ->groupBy('kategori')
                ->orderByDesc('jumlah')
                ->get()
                ->map(fn ($row): array => [
                    'kategori' => $row->kategori,
                    'jumlah' => (int) $row->jumlah,
                    'total_nilai' => (int) $row->total_nilai,
                ])
                ->values();

            $topKecamatan = $this->getKecamatanSummaries()
                ->sortByDesc('asets_count')
                ->take(10)
                ->values();

            return [
                'kpi' => [
                    'total_kecamatan' => $totalKecamatan,
                    'total_desa' => $totalDesa,
                    'total_kelurahan' => $totalKelurahan,
                    'total_aset' => (int) ($asetSummary->total_aset ?? 0),
                    'total_nilai' => (int) ($asetSummary->total_nilai ?? 0),
                    'total_nilai_miliar' => round(((int) ($asetSummary->total_nilai ?? 0)) / 1_000_000_000, 2),
                    'aset_baik' => (int) ($asetSummary->aset_baik ?? 0),
                    'aset_rusak' => (int) ($asetSummary->aset_rusak ?? 0),
                    'aspirasi_pending' => $aspirasiPending,
                    'aspirasi_total' => $aspirasiTotal,
                ],
                'top_kecamatan' => $topKecamatan,
                'by_kategori' => $byKategori,
                'kondisi' => [
                    ['label' => 'Baik', 'jumlah' => (int) ($asetSummary->aset_baik ?? 0)],
                    ['label' => 'Rusak', 'jumlah' => (int) ($asetSummary->aset_rusak ?? 0)],
                ],
            ];
        });
    }
}
