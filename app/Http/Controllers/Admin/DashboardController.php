<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Aset;
use App\Models\AsetMaintenance;
use App\Models\Aspirasi;
use App\Services\AsetStatisticsService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(
        private readonly AsetStatisticsService $statisticsService
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $scopedKecId = $user?->isOperatorKecamatan() ? $user->kecamatan_id : null;

        $unmaintainedDamagedAsets = Aset::query()
            ->with(['kecamatan:id,nama', 'desa:id,nama'])
            ->where('status', 'Rusak')
            ->when($scopedKecId, fn ($q) => $q->where('kecamatan_id', $scopedKecId))
            ->whereDoesntHave('maintenances', fn ($q) => $q->whereIn('status', ['Dijadwalkan', 'Berlangsung']))
            ->orderByDesc('nilai')
            ->limit(6)
            ->get(['id', 'kecamatan_id', 'desa_id', 'kode', 'nama', 'kategori', 'nilai', 'tahun', 'status']);

        $months = collect(range(5, 0))->map(function (int $offset) use ($scopedKecId): array {
            $start = Carbon::now()->subMonths($offset)->startOfMonth();
            $end = $start->copy()->endOfMonth();

            $row = AsetMaintenance::query()
                ->when($scopedKecId, fn ($q) => $q->where('kecamatan_id', $scopedKecId))
                ->whereBetween('tanggal_mulai', [$start->toDateString(), $end->toDateString()])
                ->selectRaw('COUNT(*) as total, COALESCE(SUM(biaya), 0) as biaya')
                ->selectRaw("SUM(CASE WHEN status = 'Selesai' THEN 1 ELSE 0 END) as selesai")
                ->first();

            return [
                'label' => $start->translatedFormat('M Y'),
                'biaya_juta' => round(((int) ($row->biaya ?? 0)) / 1_000_000, 2),
                'total' => (int) ($row->total ?? 0),
                'selesai' => (int) ($row->selesai ?? 0),
            ];
        });

        return Inertia::render('dashboard', [
            'stats' => $this->statisticsService->getOverviewStats(),
            'recentAspirasis' => Aspirasi::query()
                ->with(['kecamatan:id,nama', 'desa:id,nama,tipe'])
                ->when($scopedKecId, fn ($q) => $q->where('kecamatan_id', $scopedKecId))
                ->latest()
                ->limit(5)
                ->get(),
            'recentAsets' => Aset::query()
                ->with(['kecamatan:id,nama', 'desa:id,nama'])
                ->when($scopedKecId, fn ($q) => $q->where('kecamatan_id', $scopedKecId))
                ->latest()
                ->limit(5)
                ->get(),
            'unmaintainedDamagedAsets' => $unmaintainedDamagedAsets,
            'maintenanceMonthlyTrend' => $months,
        ]);
    }
}
