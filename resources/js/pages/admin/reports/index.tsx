import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { type AsetItem, formatMiliar, formatRupiah, type KecamatanWithDesas, type PaginatedData } from '@/types/sibkat';
import { Head, Link, router } from '@inertiajs/react';
import { AlertTriangle, Boxes, FileBarChart2, FileSpreadsheet, Megaphone, Printer, Wrench } from 'lucide-react';
import { useMemo, useState } from 'react';

interface RekapRow {
    id: number;
    kode: string;
    nama: string;
    desas_count: number;
    total_aset: number;
    aset_baik: number;
    aset_rusak: number;
    total_nilai: number;
    total_maintenance: number;
    total_biaya_maintenance: number;
    aspirasis_count: number;
}

interface MaintenanceReportRow {
    id: number;
    judul: string;
    jenis: string;
    tanggal_mulai: string;
    tanggal_selesai?: string | null;
    biaya: number;
    status: string;
    pelaksana?: string | null;
    kecamatan?: { id: number; nama: string };
    desa?: { id: number; nama: string; tipe: string };
    aset?: { id: number; kode: string; nama: string; kategori: string };
}

interface AdminReportsProps {
    tab: 'rekap' | 'aset' | 'maintenance';
    filters: {
        kecamatan_id?: string;
        desa_id?: string;
        kategori?: string;
        status?: string;
        jenis?: string;
        date_from?: string;
        date_to?: string;
        search?: string;
    };
    summary: {
        total_aset: number;
        total_nilai: number;
        aset_baik: number;
        aset_rusak: number;
        total_maintenance: number;
        maintenance_selesai: number;
        total_biaya_maintenance: number;
        total_aspirasi: number;
    };
    rekapKecamatan: RekapRow[];
    asetReport: PaginatedData<AsetItem> | null;
    maintenanceReport: PaginatedData<MaintenanceReportRow> | null;
    kecamatans: KecamatanWithDesas[];
    kategoris: string[];
    asetStatuses: string[];
    maintenanceStatuses: string[];
    maintenanceJenis: string[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Laporan BKAD', href: '/admin/reports' },
];

export default function AdminReportsIndex({
    tab,
    filters,
    summary,
    rekapKecamatan,
    asetReport,
    maintenanceReport,
    kecamatans,
    kategoris,
    asetStatuses,
    maintenanceStatuses,
    maintenanceJenis,
}: AdminReportsProps) {
    const [kecId, setKecId] = useState(filters.kecamatan_id ?? '');
    const [desaId, setDesaId] = useState(filters.desa_id ?? '');
    const [kategori, setKategori] = useState(filters.kategori ?? '');
    const [status, setStatus] = useState(filters.status ?? '');
    const [jenis, setJenis] = useState(filters.jenis ?? '');
    const [dateFrom, setDateFrom] = useState(filters.date_from ?? '');
    const [dateTo, setDateTo] = useState(filters.date_to ?? '');

    const availableDesas = useMemo(() => {
        const kec = kecamatans.find((k) => String(k.id) === String(kecId));
        return kec?.desas ?? [];
    }, [kecamatans, kecId]);

    const visitReport = (nextTab: AdminReportsProps['tab'], overrides: Partial<AdminReportsProps['filters']> = {}) => {
        const params: Record<string, string> = {
            tab: nextTab,
            kecamatan_id: overrides.kecamatan_id ?? kecId,
            desa_id: overrides.desa_id ?? desaId,
            kategori: overrides.kategori ?? kategori,
            status: overrides.status ?? status,
            jenis: overrides.jenis ?? jenis,
            date_from: overrides.date_from ?? dateFrom,
            date_to: overrides.date_to ?? dateTo,
        };

        const cleaned = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== ''));
        router.get(route('admin.reports.index'), cleaned, { preserveState: true, replace: true });
    };

    const exportQuery = new URLSearchParams(
        Object.entries({
            kecamatan_id: kecId,
            desa_id: desaId,
            kategori,
            status,
            jenis,
            date_from: dateFrom,
            date_to: dateTo,
        }).filter(([, v]) => v !== ''),
    ).toString();

    const exportUrl =
        tab === 'rekap'
            ? route('admin.reports.export.rekap-csv')
            : tab === 'aset'
              ? route('admin.reports.export.aset-csv')
              : route('admin.reports.export.maintenance-csv');

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Laporan Aset & Maintenance BKAD" />
            <div className="flex flex-1 flex-col gap-5 p-4 sm:p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="flex items-center gap-2 text-lg font-bold">
                            <FileBarChart2 className="h-5 w-5 text-[#1a6b3c]" /> Laporan Aset &amp; Maintenance BKAD
                        </h1>
                        <p className="text-xs text-muted-foreground">
                            Rekapitulasi aset daerah, biaya pemeliharaan, dan aspirasi masyarakat per kecamatan/desa.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 print:hidden">
                        <a
                            href={`${exportUrl}${exportQuery ? `?${exportQuery}` : ''}`}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a6b3c] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#2d9e5f]"
                        >
                            <FileSpreadsheet className="h-4 w-4" /> Export CSV ({tab.toUpperCase()})
                        </a>
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-1.5 rounded-lg border bg-card px-3.5 py-2 text-xs font-semibold transition hover:bg-muted"
                        >
                            <Printer className="h-4 w-4" /> Cetak Laporan
                        </button>
                    </div>
                </div>

                {/* Executive Summary KPIs */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl border bg-card p-4">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>Total Aset &amp; Nilai</span>
                            <Boxes className="h-4 w-4 text-[#1a6b3c]" />
                        </div>
                        <div className="mt-1.5 text-xl font-bold">{summary.total_aset.toLocaleString('id-ID')} Aset</div>
                        <div className="text-xs font-medium text-[#1a6b3c]">{formatMiliar(summary.total_nilai)}</div>
                    </div>

                    <div className="rounded-xl border bg-card p-4">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>Kondisi Aset</span>
                            <AlertTriangle className="h-4 w-4 text-[#c0392b]" />
                        </div>
                        <div className="mt-1.5 text-xl font-bold text-[#c0392b]">{summary.aset_rusak.toLocaleString('id-ID')} Rusak</div>
                        <div className="text-xs text-muted-foreground">{summary.aset_baik.toLocaleString('id-ID')} Kondisi Baik</div>
                    </div>

                    <div className="rounded-xl border bg-card p-4">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>Biaya Maintenance</span>
                            <Wrench className="h-4 w-4 text-[#c8930a]" />
                        </div>
                        <div className="mt-1.5 text-xl font-bold text-[#c8930a]">{formatRupiah(summary.total_biaya_maintenance)}</div>
                        <div className="text-xs text-muted-foreground">
                            {summary.total_maintenance} kegiatan ({summary.maintenance_selesai} selesai)
                        </div>
                    </div>

                    <div className="rounded-xl border bg-card p-4">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>Aspirasi Masyarakat</span>
                            <Megaphone className="h-4 w-4 text-[#2547b5]" />
                        </div>
                        <div className="mt-1.5 text-xl font-bold">{summary.total_aspirasi} Laporan</div>
                        <div className="text-xs text-muted-foreground">Sesuai filter wilayah</div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap gap-2 border-b pb-2 print:hidden">
                    {(
                        [
                            { key: 'rekap', label: 'Rekap per Kecamatan' },
                            { key: 'aset', label: 'Detail Laporan Aset' },
                            { key: 'maintenance', label: 'Detail Maintenance Aset' },
                        ] as const
                    ).map((t) => (
                        <button
                            key={t.key}
                            type="button"
                            onClick={() => {
                                setStatus('');
                                visitReport(t.key, { status: '' });
                            }}
                            className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                                tab === t.key ? 'bg-[#1a6b3c] text-white' : 'border bg-card text-foreground hover:bg-muted'
                            }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>

                {/* Filter Bar */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 print:hidden">
                    <select
                        value={kecId}
                        onChange={(e) => {
                            setKecId(e.target.value);
                            setDesaId('');
                            visitReport(tab, { kecamatan_id: e.target.value, desa_id: '' });
                        }}
                        className="rounded-lg border bg-card px-3 py-2 text-sm"
                    >
                        <option value="">Semua Kecamatan</option>
                        {kecamatans.map((k) => (
                            <option key={k.id} value={k.id}>
                                {k.nama}
                            </option>
                        ))}
                    </select>

                    {tab !== 'rekap' && (
                        <select
                            value={desaId}
                            disabled={!kecId}
                            onChange={(e) => {
                                setDesaId(e.target.value);
                                visitReport(tab, { desa_id: e.target.value });
                            }}
                            className="rounded-lg border bg-card px-3 py-2 text-sm disabled:opacity-60"
                        >
                            <option value="">Semua Desa/Kel</option>
                            {availableDesas.map((d) => (
                                <option key={d.id} value={d.id}>
                                    {d.tipe} {d.nama}
                                </option>
                            ))}
                        </select>
                    )}

                    {tab !== 'maintenance' && (
                        <select
                            value={kategori}
                            onChange={(e) => {
                                setKategori(e.target.value);
                                visitReport(tab, { kategori: e.target.value });
                            }}
                            className="rounded-lg border bg-card px-3 py-2 text-sm"
                        >
                            <option value="">Semua Kategori Aset</option>
                            {kategoris.map((k) => (
                                <option key={k} value={k}>
                                    {k}
                                </option>
                            ))}
                        </select>
                    )}

                    {tab === 'maintenance' && (
                        <select
                            value={jenis}
                            onChange={(e) => {
                                setJenis(e.target.value);
                                visitReport(tab, { jenis: e.target.value });
                            }}
                            className="rounded-lg border bg-card px-3 py-2 text-sm"
                        >
                            <option value="">Semua Jenis Maintenance</option>
                            {maintenanceJenis.map((j) => (
                                <option key={j} value={j}>
                                    {j}
                                </option>
                            ))}
                        </select>
                    )}

                    <select
                        value={status}
                        onChange={(e) => {
                            setStatus(e.target.value);
                            visitReport(tab, { status: e.target.value });
                        }}
                        className="rounded-lg border bg-card px-3 py-2 text-sm"
                    >
                        <option value="">Semua Status</option>
                        {(tab === 'maintenance' ? maintenanceStatuses : asetStatuses).map((s) => (
                            <option key={s} value={s}>
                                {s}
                            </option>
                        ))}
                    </select>

                    {tab !== 'aset' && (
                        <div className="grid grid-cols-2 gap-2">
                            <input
                                type="date"
                                value={dateFrom}
                                onChange={(e) => {
                                    setDateFrom(e.target.value);
                                    visitReport(tab, { date_from: e.target.value });
                                }}
                                title="Dari Tanggal Maintenance"
                                className="rounded-lg border bg-card px-2 py-2 text-xs"
                            />
                            <input
                                type="date"
                                value={dateTo}
                                onChange={(e) => {
                                    setDateTo(e.target.value);
                                    visitReport(tab, { date_to: e.target.value });
                                }}
                                title="Sampai Tanggal Maintenance"
                                className="rounded-lg border bg-card px-2 py-2 text-xs"
                            />
                        </div>
                    )}
                </div>

                {/* Tab 1: Rekap per Kecamatan */}
                {tab === 'rekap' && (
                    <div className="overflow-hidden rounded-xl border bg-card">
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-sm">
                                <thead>
                                    <tr className="border-b bg-[#e8f5ee] text-left text-xs font-semibold text-[#1a6b3c]">
                                        <th className="px-4 py-3">Kode</th>
                                        <th className="px-4 py-3">Kecamatan</th>
                                        <th className="px-4 py-3">Desa/Kel</th>
                                        <th className="px-4 py-3">Total Aset</th>
                                        <th className="px-4 py-3">Baik / Rusak</th>
                                        <th className="px-4 py-3">Total Nilai Aset</th>
                                        <th className="px-4 py-3">Maintenance</th>
                                        <th className="px-4 py-3">Biaya Maintenance</th>
                                        <th className="px-4 py-3">Aspirasi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rekapKecamatan.map((r) => (
                                        <tr key={r.id} className="border-b last:border-0 hover:bg-muted/30">
                                            <td className="px-4 py-2.5 font-mono text-xs">{r.kode}</td>
                                            <td className="px-4 py-2.5 font-semibold">{r.nama}</td>
                                            <td className="px-4 py-2.5">{r.desas_count}</td>
                                            <td className="px-4 py-2.5 font-medium">{r.total_aset.toLocaleString('id-ID')}</td>
                                            <td className="px-4 py-2.5 text-xs">
                                                <span className="font-semibold text-[#1a6b3c]">{r.aset_baik}</span> /{' '}
                                                <span className="font-semibold text-[#c0392b]">{r.aset_rusak}</span>
                                            </td>
                                            <td className="px-4 py-2.5 font-medium whitespace-nowrap">{formatMiliar(r.total_nilai)}</td>
                                            <td className="px-4 py-2.5">{r.total_maintenance}</td>
                                            <td className="px-4 py-2.5 whitespace-nowrap">{formatRupiah(r.total_biaya_maintenance)}</td>
                                            <td className="px-4 py-2.5">{r.aspirasis_count}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Tab 2: Detail Aset */}
                {tab === 'aset' && asetReport && (
                    <div className="overflow-hidden rounded-xl border bg-card">
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-sm">
                                <thead>
                                    <tr className="border-b bg-[#e8f5ee] text-left text-xs font-semibold text-[#1a6b3c]">
                                        <th className="px-4 py-3">Kode</th>
                                        <th className="px-4 py-3">Nama Aset</th>
                                        <th className="px-4 py-3">Kategori</th>
                                        <th className="px-4 py-3">Kecamatan / Desa</th>
                                        <th className="px-4 py-3">Tahun</th>
                                        <th className="px-4 py-3">Nilai</th>
                                        <th className="px-4 py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {asetReport.data.map((a) => (
                                        <tr key={a.id} className="border-b last:border-0 hover:bg-muted/30">
                                            <td className="px-4 py-2.5 font-mono text-xs">{a.kode}</td>
                                            <td className="px-4 py-2.5 font-medium">{a.nama}</td>
                                            <td className="px-4 py-2.5 text-xs">{a.kategori}</td>
                                            <td className="px-4 py-2.5 text-xs text-muted-foreground">
                                                {a.kecamatan?.nama}, {a.desa?.nama}
                                            </td>
                                            <td className="px-4 py-2.5">{a.tahun}</td>
                                            <td className="px-4 py-2.5 whitespace-nowrap">{formatRupiah(a.nilai)}</td>
                                            <td className="px-4 py-2.5">
                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                        a.status === 'Baik' ? 'bg-[#e8f5ee] text-[#1a6b3c]' : 'bg-[#fdeaea] text-[#c0392b]'
                                                    }`}
                                                >
                                                    {a.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {asetReport.last_page > 1 && (
                            <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-xs text-muted-foreground print:hidden">
                                <div>
                                    Menampilkan {asetReport.from}–{asetReport.to} dari {asetReport.total.toLocaleString('id-ID')}
                                </div>
                                <div className="flex flex-wrap gap-1">
                                    {asetReport.links.map((link, idx) =>
                                        link.url ? (
                                            <Link
                                                key={idx}
                                                href={link.url}
                                                preserveScroll
                                                className={`rounded px-2.5 py-1 ${link.active ? 'bg-[#1a6b3c] text-white' : 'border hover:bg-muted'}`}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        ) : (
                                            <span key={idx} className="px-2 py-1 opacity-50" dangerouslySetInnerHTML={{ __html: link.label }} />
                                        ),
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Tab 3: Detail Maintenance */}
                {tab === 'maintenance' && maintenanceReport && (
                    <div className="overflow-hidden rounded-xl border bg-card">
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-sm">
                                <thead>
                                    <tr className="border-b bg-[#e8f5ee] text-left text-xs font-semibold text-[#1a6b3c]">
                                        <th className="px-4 py-3">Tanggal</th>
                                        <th className="px-4 py-3">Kegiatan &amp; Jenis</th>
                                        <th className="px-4 py-3">Aset</th>
                                        <th className="px-4 py-3">Kecamatan / Desa</th>
                                        <th className="px-4 py-3">Pelaksana</th>
                                        <th className="px-4 py-3">Biaya</th>
                                        <th className="px-4 py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {maintenanceReport.data.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} className="px-4 py-10 text-center text-xs text-muted-foreground">
                                                Belum ada data maintenance sesuai filter.
                                            </td>
                                        </tr>
                                    ) : (
                                        maintenanceReport.data.map((m) => (
                                            <tr key={m.id} className="border-b last:border-0 hover:bg-muted/30">
                                                <td className="px-4 py-2.5 text-xs whitespace-nowrap">{m.tanggal_mulai}</td>
                                                <td className="px-4 py-2.5">
                                                    <div className="font-medium">{m.judul}</div>
                                                    <div className="text-xs text-muted-foreground">{m.jenis}</div>
                                                </td>
                                                <td className="px-4 py-2.5 text-xs">
                                                    {m.aset?.nama} ({m.aset?.kode})
                                                </td>
                                                <td className="px-4 py-2.5 text-xs text-muted-foreground">
                                                    {m.kecamatan?.nama}, {m.desa?.nama}
                                                </td>
                                                <td className="px-4 py-2.5 text-xs">{m.pelaksana ?? '—'}</td>
                                                <td className="px-4 py-2.5 font-medium whitespace-nowrap">{formatRupiah(m.biaya)}</td>
                                                <td className="px-4 py-2.5">
                                                    <span className="rounded-full bg-[#e8f5ee] px-2.5 py-0.5 text-xs font-semibold text-[#1a6b3c]">
                                                        {m.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                        {maintenanceReport.last_page > 1 && (
                            <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-xs text-muted-foreground print:hidden">
                                <div>
                                    Menampilkan {maintenanceReport.from}–{maintenanceReport.to} dari {maintenanceReport.total}
                                </div>
                                <div className="flex flex-wrap gap-1">
                                    {maintenanceReport.links.map((link, idx) =>
                                        link.url ? (
                                            <Link
                                                key={idx}
                                                href={link.url}
                                                preserveScroll
                                                className={`rounded px-2.5 py-1 ${link.active ? 'bg-[#1a6b3c] text-white' : 'border hover:bg-muted'}`}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        ) : (
                                            <span key={idx} className="px-2 py-1 opacity-50" dangerouslySetInnerHTML={{ __html: link.label }} />
                                        ),
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
