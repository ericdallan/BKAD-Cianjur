import ChartCanvas from '@/components/sibkat/chart-canvas';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { type AsetItem, type AspirasiItem, formatRupiah, type OverviewStats } from '@/types/sibkat';
import { Head, Link } from '@inertiajs/react';
import { type ChartConfiguration } from 'chart.js';
import { AlertTriangle, ArrowRight, Boxes, Building2, Megaphone, Wrench } from 'lucide-react';
import { useMemo } from 'react';

interface MaintenanceTrendPoint {
    label: string;
    biaya_juta: number;
    total: number;
    selesai: number;
}

interface DashboardProps {
    stats: OverviewStats;
    recentAspirasis: AspirasiItem[];
    recentAsets: AsetItem[];
    unmaintainedDamagedAsets: AsetItem[];
    maintenanceMonthlyTrend: MaintenanceTrendPoint[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard BKAD',
        href: '/dashboard',
    },
];

export default function Dashboard({
    stats,
    recentAspirasis,
    recentAsets,
    unmaintainedDamagedAsets,
    maintenanceMonthlyTrend,
}: DashboardProps) {
    const { kpi } = stats;

    const trendConfig = useMemo<ChartConfiguration<'bar'>>(
        () => ({
            type: 'bar',
            data: {
                labels: maintenanceMonthlyTrend.map((m) => m.label),
                datasets: [
                    {
                        label: 'Biaya Maintenance (Juta Rp)',
                        data: maintenanceMonthlyTrend.map((m) => m.biaya_juta),
                        backgroundColor: '#1a6b3c',
                        borderRadius: 6,
                    },
                    {
                        label: 'Kegiatan Selesai',
                        data: maintenanceMonthlyTrend.map((m) => m.selesai),
                        backgroundColor: '#c8930a',
                        borderRadius: 6,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: { beginAtZero: true, grid: { color: '#eef3ef' } },
                    x: { grid: { display: false } },
                },
            },
        }),
        [maintenanceMonthlyTrend],
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard Admin BKAD" />
            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                {/* SIBKAT Header Banner */}
                <div className="rounded-xl bg-gradient-to-br from-[#0f4a28] via-[#1a6b3c] to-[#1e7d44] p-5 text-white shadow-xs">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                            <div className="text-xs font-medium text-white/80">Panel Administrasi BKAD Kabupaten Cianjur</div>
                            <h1 className="mt-0.5 text-xl font-bold">Dashboard SIBKAT Cianjur</h1>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Link
                                href={route('admin.maintenances.index')}
                                className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/25"
                            >
                                Maintenance Aset
                            </Link>
                            <Link
                                href={route('admin.asets.index')}
                                className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#1a6b3c] transition hover:bg-[#e8f5ee]"
                            >
                                Kelola Aset
                            </Link>
                            <Link
                                href={route('admin.aspirasis.index')}
                                className="rounded-lg bg-[#c8930a] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#b58408]"
                            >
                                Kelola Aspirasi
                            </Link>
                        </div>
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl border bg-card p-5">
                        <div className="flex items-center justify-between text-muted-foreground">
                            <span className="text-xs font-medium">Total Aset Daerah</span>
                            <Boxes className="h-4 w-4 text-[#1a6b3c]" />
                        </div>
                        <div className="mt-2 text-2xl font-bold">{kpi.total_aset.toLocaleString('id-ID')}</div>
                        <p className="mt-1 text-xs text-muted-foreground">Total Nilai Rp {kpi.total_nilai_miliar} Miliar</p>
                    </div>

                    <div className="rounded-xl border bg-card p-5">
                        <div className="flex items-center justify-between text-muted-foreground">
                            <span className="text-xs font-medium">Wilayah Tercakup</span>
                            <Building2 className="h-4 w-4 text-[#2547b5]" />
                        </div>
                        <div className="mt-2 text-2xl font-bold">{kpi.total_kecamatan} Kec.</div>
                        <p className="mt-1 text-xs text-muted-foreground">{kpi.total_desa} Desa &amp; Kelurahan</p>
                    </div>

                    <div className="rounded-xl border bg-card p-5">
                        <div className="flex items-center justify-between text-muted-foreground">
                            <span className="text-xs font-medium">Aset Kondisi Rusak</span>
                            <AlertTriangle className="h-4 w-4 text-[#c0392b]" />
                        </div>
                        <div className="mt-2 text-2xl font-bold text-[#c0392b]">{kpi.aset_rusak.toLocaleString('id-ID')}</div>
                        <p className="mt-1 text-xs text-muted-foreground">{kpi.aset_baik.toLocaleString('id-ID')} kondisi baik</p>
                    </div>

                    <div className="rounded-xl border bg-card p-5">
                        <div className="flex items-center justify-between text-muted-foreground">
                            <span className="text-xs font-medium">Aspirasi Menunggu</span>
                            <Megaphone className="h-4 w-4 text-[#c8930a]" />
                        </div>
                        <div className="mt-2 text-2xl font-bold text-[#c8930a]">{kpi.aspirasi_pending}</div>
                        <p className="mt-1 text-xs text-muted-foreground">Dari total {kpi.aspirasi_total} aspirasi</p>
                    </div>
                </div>

                {/* Actionable Alert + Maintenance Trend Chart */}
                <div className="grid gap-6 lg:grid-cols-2">
                    <div className="rounded-xl border bg-card p-5">
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="flex items-center gap-2 text-sm font-semibold">
                                <Wrench className="h-4 w-4 text-[#1a6b3c]" /> Tren Maintenance 6 Bulan Terakhir
                            </h2>
                            <Link href={route('admin.reports.index', { tab: 'maintenance' })} className="text-xs font-medium text-[#1a6b3c] hover:underline">
                                Lihat Laporan
                            </Link>
                        </div>
                        <ChartCanvas config={trendConfig} className="h-[230px] w-full" />
                    </div>

                    <div className="rounded-xl border border-[#c0392b]/25 bg-card p-5">
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="flex items-center gap-2 text-sm font-semibold text-[#c0392b]">
                                <AlertTriangle className="h-4 w-4" /> Aset Rusak Belum Dijadwalkan Maintenance
                            </h2>
                            <Link
                                href={route('admin.maintenances.index')}
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#1a6b3c] hover:underline"
                            >
                                Jadwalkan <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                        <div className="space-y-2.5">
                            {unmaintainedDamagedAsets.length === 0 ? (
                                <p className="py-8 text-center text-xs text-muted-foreground">
                                    Semua aset rusak sudah memiliki jadwal maintenance aktif.
                                </p>
                            ) : (
                                unmaintainedDamagedAsets.map((a) => (
                                    <div key={a.id} className="flex items-center justify-between rounded-lg border bg-[#fffafa] px-3 py-2.5">
                                        <div className="min-w-0 pr-2">
                                            <div className="truncate text-xs font-semibold text-foreground">{a.nama}</div>
                                            <div className="text-[11px] text-muted-foreground">
                                                {a.kode} · Kec. {a.kecamatan?.nama}, {a.desa?.nama}
                                            </div>
                                        </div>
                                        <Link
                                            href={route('admin.maintenances.index', { kecamatan_id: a.kecamatan_id, desa_id: a.desa_id })}
                                            className="shrink-0 rounded-md bg-[#fdeaea] px-2.5 py-1 text-[11px] font-semibold text-[#c0392b] hover:bg-[#fbd5d5]"
                                        >
                                            Tindak Lanjut
                                        </Link>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Recent Panels */}
                <div className="grid gap-6 lg:grid-cols-2">
                    <div className="rounded-xl border bg-card p-5">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-sm font-semibold">Aspirasi Terbaru</h2>
                            <Link
                                href={route('admin.aspirasis.index')}
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#1a6b3c] hover:underline"
                            >
                                Kelola Semua <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                        <div className="space-y-3">
                            {recentAspirasis.length === 0 ? (
                                <p className="py-6 text-center text-xs text-muted-foreground">Belum ada aspirasi masuk.</p>
                            ) : (
                                recentAspirasis.map((a) => (
                                    <div key={a.id} className="rounded-lg border p-3">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="text-sm font-medium">{a.judul}</div>
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                                    a.status === 'Done'
                                                        ? 'bg-[#e8f5ee] text-[#1a6b3c]'
                                                        : a.status === 'Process'
                                                          ? 'bg-[#e8f0ff] text-[#2547b5]'
                                                          : 'bg-[#fdf4e0] text-[#c8930a]'
                                                }`}
                                            >
                                                {a.status}
                                            </span>
                                        </div>
                                        <div className="mt-1 text-xs text-muted-foreground">
                                            {a.ticket_code ? `${a.ticket_code} · ` : ''}
                                            {a.nama} · Kec. {a.kecamatan?.nama}, {a.desa?.nama}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="rounded-xl border bg-card p-5">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-sm font-semibold">Aset Terbaru Ditambahkan</h2>
                            <Link
                                href={route('admin.asets.index')}
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#1a6b3c] hover:underline"
                            >
                                Kelola Semua <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                        <div className="space-y-3">
                            {recentAsets.map((a) => (
                                <div key={a.id} className="flex items-center justify-between rounded-lg border p-3">
                                    <div>
                                        <div className="text-sm font-medium">{a.nama}</div>
                                        <div className="text-xs text-muted-foreground">
                                            {a.kode} · Kec. {a.kecamatan?.nama}, {a.desa?.nama}
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-xs font-semibold">{formatRupiah(a.nilai)}</div>
                                        <span
                                            className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                                a.status === 'Baik' ? 'bg-[#e8f5ee] text-[#1a6b3c]' : 'bg-[#fdeaea] text-[#c0392b]'
                                            }`}
                                        >
                                            {a.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
