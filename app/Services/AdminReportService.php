<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Aset;
use App\Models\AsetMaintenance;
use App\Models\Aspirasi;
use App\Models\Kecamatan;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class AdminReportService
{
    /**
     * @param  array<string, mixed>  $filters
     * @return array<string, int|float>
     */
    public function getExecutiveSummary(array $filters): array
    {
        $asetStats = Aset::query()
            ->filter($filters)
            ->selectRaw('COUNT(*) as total_aset, COALESCE(SUM(nilai), 0) as total_nilai')
            ->selectRaw("SUM(CASE WHEN status = 'Baik' THEN 1 ELSE 0 END) as aset_baik")
            ->selectRaw("SUM(CASE WHEN status = 'Rusak' THEN 1 ELSE 0 END) as aset_rusak")
            ->first();

        $mntStats = AsetMaintenance::query()
            ->when($filters['kecamatan_id'] ?? null, fn ($q, $val) => $q->where('kecamatan_id', $val))
            ->when($filters['desa_id'] ?? null, fn ($q, $val) => $q->where('desa_id', $val))
            ->when($filters['date_from'] ?? null, fn ($q, $val) => $q->whereDate('tanggal_mulai', '>=', $val))
            ->when($filters['date_to'] ?? null, fn ($q, $val) => $q->whereDate('tanggal_mulai', '<=', $val))
            ->selectRaw('COUNT(*) as total_maintenance, COALESCE(SUM(biaya), 0) as total_biaya')
            ->selectRaw("SUM(CASE WHEN status = 'Selesai' THEN 1 ELSE 0 END) as maintenance_selesai")
            ->first();

        $aspirasiTotal = Aspirasi::query()
            ->when($filters['kecamatan_id'] ?? null, fn ($q, $val) => $q->where('kecamatan_id', $val))
            ->count();

        return [
            'total_aset' => (int) ($asetStats->total_aset ?? 0),
            'total_nilai' => (int) ($asetStats->total_nilai ?? 0),
            'aset_baik' => (int) ($asetStats->aset_baik ?? 0),
            'aset_rusak' => (int) ($asetStats->aset_rusak ?? 0),
            'total_maintenance' => (int) ($mntStats->total_maintenance ?? 0),
            'maintenance_selesai' => (int) ($mntStats->maintenance_selesai ?? 0),
            'total_biaya_maintenance' => (int) ($mntStats->total_biaya ?? 0),
            'total_aspirasi' => $aspirasiTotal,
        ];
    }

    /**
     * Aggregated report per kecamatan without N+1 queries.
     *
     * @param  array<string, mixed>  $filters
     * @return Collection<int, array<string, mixed>>
     */
    public function getRekapPerKecamatan(array $filters): Collection
    {
        $asetAgg = Aset::query()
            ->when($filters['kategori'] ?? null, fn ($q, $val) => $q->where('kategori', $val))
            ->when($filters['status'] ?? null, fn ($q, $val) => $q->where('status', $val))
            ->select(
                'kecamatan_id',
                DB::raw('COUNT(*) as total_aset'),
                DB::raw("SUM(CASE WHEN status = 'Baik' THEN 1 ELSE 0 END) as aset_baik"),
                DB::raw("SUM(CASE WHEN status = 'Rusak' THEN 1 ELSE 0 END) as aset_rusak"),
                DB::raw('COALESCE(SUM(nilai), 0) as total_nilai')
            )
            ->groupBy('kecamatan_id')
            ->get()
            ->keyBy('kecamatan_id');

        $mntAgg = AsetMaintenance::query()
            ->when($filters['date_from'] ?? null, fn ($q, $val) => $q->whereDate('tanggal_mulai', '>=', $val))
            ->when($filters['date_to'] ?? null, fn ($q, $val) => $q->whereDate('tanggal_mulai', '<=', $val))
            ->select(
                'kecamatan_id',
                DB::raw('COUNT(*) as total_maintenance'),
                DB::raw('COALESCE(SUM(biaya), 0) as total_biaya')
            )
            ->groupBy('kecamatan_id')
            ->get()
            ->keyBy('kecamatan_id');

        return Kecamatan::query()
            ->when($filters['kecamatan_id'] ?? null, fn ($q, $val) => $q->where('id', $val))
            ->withCount(['desas', 'aspirasis'])
            ->orderBy('kode')
            ->get()
            ->map(function (Kecamatan $kec) use ($asetAgg, $mntAgg): array {
                $aset = $asetAgg->get($kec->id);
                $mnt = $mntAgg->get($kec->id);

                return [
                    'id' => $kec->id,
                    'kode' => $kec->kode,
                    'nama' => $kec->nama,
                    'desas_count' => (int) $kec->desas_count,
                    'total_aset' => (int) ($aset->total_aset ?? 0),
                    'aset_baik' => (int) ($aset->aset_baik ?? 0),
                    'aset_rusak' => (int) ($aset->aset_rusak ?? 0),
                    'total_nilai' => (int) ($aset->total_nilai ?? 0),
                    'total_maintenance' => (int) ($mnt->total_maintenance ?? 0),
                    'total_biaya_maintenance' => (int) ($mnt->total_biaya ?? 0),
                    'aspirasis_count' => (int) $kec->aspirasis_count,
                ];
            });
    }

    /**
     * @param  array<string, mixed>  $filters
     */
    public function getAsetReport(array $filters): LengthAwarePaginator
    {
        return Aset::query()
            ->with(['kecamatan:id,nama', 'desa:id,nama,tipe'])
            ->filter($filters)
            ->orderBy('kecamatan_id')
            ->orderBy('nama')
            ->paginate(25)
            ->withQueryString();
    }

    /**
     * @param  array<string, mixed>  $filters
     */
    public function getMaintenanceReport(array $filters): LengthAwarePaginator
    {
        return AsetMaintenance::query()
            ->with(['kecamatan:id,nama', 'desa:id,nama,tipe', 'aset:id,kode,nama,kategori'])
            ->filter($filters)
            ->when($filters['date_from'] ?? null, fn ($q, $val) => $q->whereDate('tanggal_mulai', '>=', $val))
            ->when($filters['date_to'] ?? null, fn ($q, $val) => $q->whereDate('tanggal_mulai', '<=', $val))
            ->latest('tanggal_mulai')
            ->paginate(25)
            ->withQueryString();
    }
}
