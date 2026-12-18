import ChartCanvas from '@/components/sibkat/chart-canvas';
import PortalLayout from '@/layouts/portal-layout';
import { type OverviewStats } from '@/types/sibkat';
import { type ChartConfiguration } from 'chart.js';
import { AlertTriangle, BarChart3, Boxes, Building2, Home, Trophy } from 'lucide-react';
import { useMemo } from 'react';

interface StatistikProps {
    stats: OverviewStats;
}

export default function Statistik({ stats }: StatistikProps) {
    const { kpi, top_kecamatan, by_kategori, kondisi } = stats;

    const barConfig = useMemo<ChartConfiguration<'bar'>>(
        () => ({
            type: 'bar',
            data: {
                labels: top_kecamatan.map((k) => k.nama),
                datasets: [
                    {
                        label: 'Jumlah Aset',
                        data: top_kecamatan.map((k) => k.asets_count),
                        backgroundColor: '#1a6b3c',
                        borderRadius: 6,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true, grid: { color: '#f0f0f0' } },
                    x: { grid: { display: false } },
                },
            },
        }),
        [top_kecamatan],
    );

    const pieConfig = useMemo<ChartConfiguration<'pie'>>(
        () => ({
            type: 'pie',
            data: {
                labels: by_kategori.map((k) => k.kategori),
                datasets: [
                    {
                        data: by_kategori.map((k) => k.jumlah),
                        backgroundColor: ['#1a6b3c', '#2d9e5f', '#c8930a', '#2547b5', '#64748b'],
                        borderWidth: 0,
                    },
                ],
            },
            options: { responsive: true, maintainAspectRatio: false },
        }),
        [by_kategori],
    );

    const lineConfig = useMemo<ChartConfiguration<'line'>>(
        () => ({
            type: 'line',
            data: {
                labels: top_kecamatan.map((k) => k.nama),
                datasets: [
                    {
                        label: 'Nilai Aset (Miliar Rp)',
                        data: top_kecamatan.map((k) => k.total_nilai_miliar),
                        borderColor: '#c8930a',
                        backgroundColor: 'rgba(200, 147, 10, 0.12)',
                        fill: true,
                        tension: 0.35,
                        pointRadius: 4,
                        pointBackgroundColor: '#c8930a',
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true, grid: { color: '#f0f0f0' } },
                    x: { grid: { display: false } },
                },
            },
        }),
        [top_kecamatan],
    );

    const doughnutConfig = useMemo<ChartConfiguration<'doughnut'>>(
        () => ({
            type: 'doughnut',
            data: {
                labels: kondisi.map((k) => k.label),
                datasets: [
                    {
                        data: kondisi.map((k) => k.jumlah),
                        backgroundColor: ['#1a6b3c', '#c0392b'],
                        borderWidth: 0,
                    },
                ],
            },
            options: { responsive: true, maintainAspectRatio: false, cutout: '62%' },
        }),
        [kondisi],
    );

    return (
        <PortalLayout title="Statistik Aset Daerah" activeNav="statistik">
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8">
                <div className="mb-6">
                    <h1 className="flex items-center gap-2 text-xl font-bold text-[#1a1a1a]">
                        <BarChart3 className="h-5 w-5 text-[#1a6b3c]" /> Statistik Aset Kabupaten Cianjur
                    </h1>
                    <p className="mt-1 text-sm text-[#666]">Ringkasan real-time barang dan kekayaan aset daerah per kecamatan.</p>
                </div>

                {/* KPI Cards */}
                <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl border border-[#d8e4da] bg-white p-5">
                        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[#e8f5ee] text-[#1a6b3c]">
                            <Building2 className="h-5 w-5" />
                        </div>
                        <div className="text-2xl font-bold">{kpi.total_kecamatan}</div>
                        <div className="text-xs text-[#666]">Total Kecamatan</div>
                        <div className="mt-1.5 text-[11px] font-semibold text-[#1a6b3c]">100% wilayah tercakup</div>
                    </div>

                    <div className="rounded-xl border border-[#d8e4da] bg-white p-5">
                        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[#e8f0ff] text-[#2547b5]">
                            <Home className="h-5 w-5" />
                        </div>
                        <div className="text-2xl font-bold">{kpi.total_desa.toLocaleString('id-ID')}</div>
                        <div className="text-xs text-[#666]">Desa &amp; Kelurahan</div>
                        <div className="mt-1.5 text-[11px] font-semibold text-[#2547b5]">{kpi.total_kelurahan} kelurahan</div>
                    </div>

                    <div className="rounded-xl border border-[#d8e4da] bg-white p-5">
                        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[#fdf4e0] text-[#c8930a]">
                            <Boxes className="h-5 w-5" />
                        </div>
                        <div className="text-2xl font-bold">{kpi.total_aset.toLocaleString('id-ID')}</div>
                        <div className="text-xs text-[#666]">Total Aset Tercatat</div>
                        <div className="mt-1.5 text-[11px] font-semibold text-[#c8930a]">Total Nilai Rp {kpi.total_nilai_miliar} M</div>
                    </div>

                    <div className="rounded-xl border border-[#d8e4da] bg-white p-5">
                        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[#fdeaea] text-[#c0392b]">
                            <AlertTriangle className="h-5 w-5" />
                        </div>
                        <div className="text-2xl font-bold text-[#c0392b]">{kpi.aset_rusak.toLocaleString('id-ID')}</div>
                        <div className="text-xs text-[#666]">Aset Perlu Perhatian</div>
                        <div className="mt-1.5 text-[11px] font-semibold text-[#1a6b3c]">
                            {kpi.aset_baik.toLocaleString('id-ID')} kondisi baik
                        </div>
                    </div>
                </div>

                {/* Charts */}
                <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <div className="rounded-xl border border-[#d8e4da] bg-white p-5">
                        <h2 className="mb-4 text-sm font-semibold">Aset per Kecamatan (Top 10)</h2>
                        <ChartCanvas config={barConfig} />
                    </div>
                    <div className="rounded-xl border border-[#d8e4da] bg-white p-5">
                        <h2 className="mb-4 text-sm font-semibold">Distribusi Aset per Kategori</h2>
                        <ChartCanvas config={pieConfig} />
                    </div>
                    <div className="rounded-xl border border-[#d8e4da] bg-white p-5">
                        <h2 className="mb-4 text-sm font-semibold">Nilai Aset per Kecamatan (Miliar Rupiah)</h2>
                        <ChartCanvas config={lineConfig} />
                    </div>
                    <div className="rounded-xl border border-[#d8e4da] bg-white p-5">
                        <h2 className="mb-4 text-sm font-semibold">Kondisi Aset Keseluruhan</h2>
                        <ChartCanvas config={doughnutConfig} />
                    </div>
                </div>

                {/* Top 10 Table */}
                <div className="rounded-xl border border-[#d8e4da] bg-white p-5">
                    <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold">
                        <Trophy className="h-4 w-4 text-[#c8930a]" /> Top 10 Kecamatan dengan Aset Terbanyak
                    </h2>
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-sm">
                            <thead>
                                <tr className="bg-[#e8f5ee] text-left text-xs font-semibold text-[#1a6b3c]">
                                    <th className="px-3 py-2.5">Rank</th>
                                    <th className="px-3 py-2.5">Kecamatan</th>
                                    <th className="px-3 py-2.5">Desa/Kel</th>
                                    <th className="px-3 py-2.5">Total Aset</th>
                                    <th className="px-3 py-2.5">Nilai (Miliar)</th>
                                    <th className="px-3 py-2.5">Rata-rata Aset/Desa</th>
                                </tr>
                            </thead>
                            <tbody>
                                {top_kecamatan.map((k, idx) => {
                                    const badgeBg =
                                        idx === 0
                                            ? 'bg-[#c8930a]'
                                            : idx === 1
                                              ? 'bg-[#94a3b8]'
                                              : idx === 2
                                                ? 'bg-[#cd7f32]'
                                                : 'bg-[#64748b]';
                                    return (
                                        <tr key={k.id} className="border-b border-[#e5eee7] hover:bg-[#f6fbf8]">
                                            <td className="px-3 py-2.5">
                                                <span
                                                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white ${badgeBg}`}
                                                >
                                                    {idx + 1}
                                                </span>
                                            </td>
                                            <td className="px-3 py-2.5 font-semibold">{k.nama}</td>
                                            <td className="px-3 py-2.5">{k.desas_count}</td>
                                            <td className="px-3 py-2.5">{k.asets_count.toLocaleString('id-ID')}</td>
                                            <td className="px-3 py-2.5 font-medium text-[#1a6b3c]">Rp {k.total_nilai_miliar} M</td>
                                            <td className="px-3 py-2.5">{k.desas_count > 0 ? Math.round(k.asets_count / k.desas_count) : 0}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </PortalLayout>
    );
}
