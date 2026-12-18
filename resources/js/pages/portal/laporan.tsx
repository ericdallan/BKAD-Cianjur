import PortalLayout from '@/layouts/portal-layout';
import { type AsetItem, formatRupiah, type PaginatedData } from '@/types/sibkat';
import { Link, router } from '@inertiajs/react';
import { Download, FileSpreadsheet, FileText, Search } from 'lucide-react';
import { useState } from 'react';

interface LaporanProps {
    asets: PaginatedData<AsetItem>;
    filters: {
        kecamatan_id?: string;
        status?: string;
        kategori?: string;
        search?: string;
    };
    kecamatans: Array<{ id: number; nama: string }>;
    kategoris: string[];
    statuses: string[];
}

export default function Laporan({ asets, filters, kecamatans, kategoris, statuses }: LaporanProps) {
    const [kecamatanId, setKecamatanId] = useState(filters.kecamatan_id ?? '');
    const [status, setStatus] = useState(filters.status ?? '');
    const [kategori, setKategori] = useState(filters.kategori ?? '');
    const [search, setSearch] = useState(filters.search ?? '');

    const applyFilters = (next: Partial<LaporanProps['filters']>) => {
        const params = {
            kecamatan_id: next.kecamatan_id ?? kecamatanId,
            status: next.status ?? status,
            kategori: next.kategori ?? kategori,
            search: next.search ?? search,
        };

        const cleaned = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== ''));
        router.get(route('portal.laporan'), cleaned, { preserveState: true, replace: true });
    };

    const queryString = new URLSearchParams(
        Object.entries({ kecamatan_id: kecamatanId, status, kategori, search }).filter(([, v]) => v !== ''),
    ).toString();

    return (
        <PortalLayout title="Laporan Data Aset" activeNav="laporan">
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8">
                <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="flex items-center gap-2 text-xl font-bold text-[#1a1a1a]">
                            <FileText className="h-5 w-5 text-[#1a6b3c]" /> Laporan Data Aset
                        </h1>
                        <p className="mt-1 text-sm text-[#666]">
                            Filter dan export data aset daerah Kabupaten Cianjur ({asets.total.toLocaleString('id-ID')} data).
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <a
                            href={`${route('portal.laporan.export.csv')}${queryString ? `?${queryString}` : ''}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1a6b3c] bg-white px-3.5 py-2 text-xs font-semibold text-[#1a6b3c] transition hover:bg-[#e8f5ee]"
                        >
                            <FileSpreadsheet className="h-4 w-4" /> Export CSV
                        </a>
                        <a
                            href={`${route('portal.laporan.export.json')}${queryString ? `?${queryString}` : ''}`}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a6b3c] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#2d9e5f]"
                        >
                            <Download className="h-4 w-4" /> Export JSON
                        </a>
                    </div>
                </div>

                {/* Filter Bar */}
                <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <select
                        value={kecamatanId}
                        onChange={(e) => {
                            setKecamatanId(e.target.value);
                            applyFilters({ kecamatan_id: e.target.value });
                        }}
                        className="rounded-lg border border-[#d8e4da] bg-white px-3 py-2 text-sm text-[#1a1a1a] focus:border-[#1a6b3c] focus:outline-none"
                    >
                        <option value="">Semua Kecamatan</option>
                        {kecamatans.map((k) => (
                            <option key={k.id} value={k.id}>
                                {k.nama}
                            </option>
                        ))}
                    </select>

                    <select
                        value={status}
                        onChange={(e) => {
                            setStatus(e.target.value);
                            applyFilters({ status: e.target.value });
                        }}
                        className="rounded-lg border border-[#d8e4da] bg-white px-3 py-2 text-sm text-[#1a1a1a] focus:border-[#1a6b3c] focus:outline-none"
                    >
                        <option value="">Semua Status</option>
                        {statuses.map((s) => (
                            <option key={s} value={s}>
                                {s}
                            </option>
                        ))}
                    </select>

                    <select
                        value={kategori}
                        onChange={(e) => {
                            setKategori(e.target.value);
                            applyFilters({ kategori: e.target.value });
                        }}
                        className="rounded-lg border border-[#d8e4da] bg-white px-3 py-2 text-sm text-[#1a1a1a] focus:border-[#1a6b3c] focus:outline-none"
                    >
                        <option value="">Semua Kategori</option>
                        {kategoris.map((k) => (
                            <option key={k} value={k}>
                                {k}
                            </option>
                        ))}
                    </select>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            applyFilters({ search });
                        }}
                        className="relative"
                    >
                        <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#888]" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama atau kode aset..."
                            className="w-full rounded-lg border border-[#d8e4da] bg-white py-2 pr-3 pl-9 text-sm text-[#1a1a1a] focus:border-[#1a6b3c] focus:outline-none"
                        />
                    </form>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-xl border border-[#d8e4da] bg-white">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-sm">
                            <thead>
                                <tr className="bg-[#e8f5ee] text-left text-xs font-semibold text-[#1a6b3c]">
                                    <th className="px-4 py-3">No</th>
                                    <th className="px-4 py-3">Nama Aset</th>
                                    <th className="px-4 py-3">Kode</th>
                                    <th className="px-4 py-3">Kategori</th>
                                    <th className="px-4 py-3">Kecamatan</th>
                                    <th className="px-4 py-3">Desa/Kel</th>
                                    <th className="px-4 py-3">Tahun</th>
                                    <th className="px-4 py-3">Nilai</th>
                                    <th className="px-4 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {asets.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={9} className="px-4 py-10 text-center text-sm text-[#777]">
                                            Tidak ada data aset yang sesuai filter.
                                        </td>
                                    </tr>
                                ) : (
                                    asets.data.map((a, idx) => (
                                        <tr key={a.id} className="border-b border-[#e5eee7] hover:bg-[#f6fbf8]">
                                            <td className="px-4 py-2.5 text-[#666]">{(asets.from ?? 1) + idx}</td>
                                            <td className="px-4 py-2.5 font-medium text-[#1a1a1a]">{a.nama}</td>
                                            <td className="px-4 py-2.5 font-mono text-xs text-[#555]">{a.kode}</td>
                                            <td className="px-4 py-2.5">
                                                <span className="rounded-md bg-[#e8f0ff] px-2 py-0.5 text-xs font-medium text-[#2547b5]">
                                                    {a.kategori}
                                                </span>
                                            </td>
                                            <td className="px-4 py-2.5">{a.kecamatan?.nama ?? '-'}</td>
                                            <td className="px-4 py-2.5">{a.desa?.nama ?? '-'}</td>
                                            <td className="px-4 py-2.5">{a.tahun}</td>
                                            <td className="px-4 py-2.5 font-medium whitespace-nowrap">{formatRupiah(a.nilai)}</td>
                                            <td className="px-4 py-2.5">
                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                        a.status === 'Baik'
                                                            ? 'bg-[#e8f5ee] text-[#1a6b3c]'
                                                            : 'bg-[#fdeaea] text-[#c0392b]'
                                                    }`}
                                                >
                                                    {a.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {asets.last_page > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#d8e4da] px-4 py-3 text-xs text-[#666]">
                            <div>
                                Menampilkan {asets.from}–{asets.to} dari {asets.total.toLocaleString('id-ID')} aset
                            </div>
                            <div className="flex flex-wrap gap-1">
                                {asets.links.map((link, idx) =>
                                    link.url ? (
                                        <Link
                                            key={idx}
                                            href={link.url}
                                            preserveScroll
                                            className={`rounded-md px-2.5 py-1.5 font-medium transition ${
                                                link.active
                                                    ? 'bg-[#1a6b3c] text-white'
                                                    : 'border border-[#d8e4da] bg-white text-[#333] hover:bg-[#e8f5ee]'
                                            }`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ) : (
                                        <span
                                            key={idx}
                                            className="rounded-md px-2.5 py-1.5 text-[#aaa]"
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ),
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </PortalLayout>
    );
}
