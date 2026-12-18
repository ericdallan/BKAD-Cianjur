<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Aset;
use App\Models\AsetMaintenance;
use App\Services\AdminReportService;
use App\Services\AsetStatisticsService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function __construct(
        private readonly AdminReportService $reportService,
        private readonly AsetStatisticsService $statisticsService
    ) {}

    public function index(Request $request): Response
    {
        $tab = $request->string('tab', 'rekap')->toString();
        if (! in_array($tab, ['rekap', 'aset', 'maintenance'], true)) {
            $tab = 'rekap';
        }

        $filters = $request->only([
            'kecamatan_id',
            'desa_id',
            'kategori',
            'status',
            'jenis',
            'date_from',
            'date_to',
            'search',
        ]);

        return Inertia::render('admin/reports/index', [
            'tab' => $tab,
            'filters' => $filters,
            'summary' => $this->reportService->getExecutiveSummary($filters),
            'rekapKecamatan' => $tab === 'rekap' ? $this->reportService->getRekapPerKecamatan($filters) : [],
            'asetReport' => $tab === 'aset' ? $this->reportService->getAsetReport($filters) : null,
            'maintenanceReport' => $tab === 'maintenance' ? $this->reportService->getMaintenanceReport($filters) : null,
            'kecamatans' => $this->statisticsService->getKecamatanWithDesas(),
            'kategoris' => Aset::KATEGORI_LIST,
            'asetStatuses' => Aset::STATUS_LIST,
            'maintenanceStatuses' => AsetMaintenance::STATUS_LIST,
            'maintenanceJenis' => AsetMaintenance::JENIS_LIST,
        ]);
    }

    public function exportRekapCsv(Request $request): StreamedResponse
    {
        $filters = $request->only(['kecamatan_id', 'kategori', 'status', 'date_from', 'date_to']);
        $rows = $this->reportService->getRekapPerKecamatan($filters);

        return response()->streamDownload(function () use ($rows) {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }

            fputcsv($handle, [
                'Kode',
                'Kecamatan',
                'Desa/Kel',
                'Total Aset',
                'Aset Baik',
                'Aset Rusak',
                'Total Nilai Aset (Rp)',
                'Jumlah Maintenance',
                'Total Biaya Maintenance (Rp)',
                'Jumlah Aspirasi',
            ]);

            foreach ($rows as $row) {
                fputcsv($handle, [
                    $row['kode'],
                    $row['nama'],
                    $row['desas_count'],
                    $row['total_aset'],
                    $row['aset_baik'],
                    $row['aset_rusak'],
                    $row['total_nilai'],
                    $row['total_maintenance'],
                    $row['total_biaya_maintenance'],
                    $row['aspirasis_count'],
                ]);
            }

            fclose($handle);
        }, 'rekap_aset_bkad_cianjur.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    public function exportAsetCsv(Request $request): StreamedResponse
    {
        $filters = $request->only(['kecamatan_id', 'desa_id', 'kategori', 'status', 'search']);

        return response()->streamDownload(function () use ($filters) {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }

            fputcsv($handle, ['Kode', 'Nama Aset', 'Kategori', 'Kecamatan', 'Desa/Kel', 'Tahun', 'Nilai (Rp)', 'Status', 'Latitude', 'Longitude']);

            Aset::query()
                ->with(['kecamatan:id,nama', 'desa:id,nama'])
                ->filter($filters)
                ->orderBy('kecamatan_id')
                ->orderBy('nama')
                ->chunk(500, function ($items) use ($handle) {
                    foreach ($items as $a) {
                        fputcsv($handle, [
                            $a->kode,
                            $a->nama,
                            $a->kategori,
                            $a->kecamatan?->nama,
                            $a->desa?->nama,
                            $a->tahun,
                            $a->nilai,
                            $a->status,
                            $a->latitude,
                            $a->longitude,
                        ]);
                    }
                });

            fclose($handle);
        }, 'laporan_detail_aset_bkad_cianjur.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    public function exportMaintenanceCsv(Request $request): StreamedResponse
    {
        $filters = $request->only(['kecamatan_id', 'desa_id', 'status', 'jenis', 'date_from', 'date_to', 'search']);

        return response()->streamDownload(function () use ($filters) {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }

            fputcsv($handle, ['Tanggal Mulai', 'Tanggal Selesai', 'Judul', 'Jenis', 'Aset', 'Kode Aset', 'Kecamatan', 'Desa/Kel', 'Biaya (Rp)', 'Status', 'Pelaksana']);

            AsetMaintenance::query()
                ->with(['kecamatan:id,nama', 'desa:id,nama', 'aset:id,kode,nama'])
                ->filter($filters)
                ->when($filters['date_from'] ?? null, fn ($q, $val) => $q->whereDate('tanggal_mulai', '>=', $val))
                ->when($filters['date_to'] ?? null, fn ($q, $val) => $q->whereDate('tanggal_mulai', '<=', $val))
                ->latest('tanggal_mulai')
                ->chunk(500, function ($items) use ($handle) {
                    foreach ($items as $m) {
                        fputcsv($handle, [
                            $m->tanggal_mulai?->format('Y-m-d'),
                            $m->tanggal_selesai?->format('Y-m-d'),
                            $m->judul,
                            $m->jenis,
                            $m->aset?->nama,
                            $m->aset?->kode,
                            $m->kecamatan?->nama,
                            $m->desa?->nama,
                            $m->biaya,
                            $m->status,
                            $m->pelaksana,
                        ]);
                    }
                });

            fclose($handle);
        }, 'laporan_maintenance_bkad_cianjur.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }
}
