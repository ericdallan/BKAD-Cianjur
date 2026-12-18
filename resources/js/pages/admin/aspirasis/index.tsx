import ConfirmDeleteDialog from '@/components/sibkat/confirm-delete-dialog';
import EvidencePreviewModal from '@/components/sibkat/evidence-preview-modal';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { type AspirasiItem, type PaginatedData } from '@/types/sibkat';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Clock, ExternalLink, FileText, Image as ImageIcon, MapPin, MessageSquare, Search, Trash2, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';

interface AdminAspirasisProps {
    aspirasis: PaginatedData<AspirasiItem>;
    filters: {
        status?: string;
        jenis?: string;
        kecamatan_id?: string;
        search?: string;
    };
    kecamatans: Array<{ id: number; nama: string }>;
    statuses: string[];
    jenisList: string[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Kelola Aspirasi', href: '/admin/aspirasis' },
];

export default function AdminAspirasisIndex({ aspirasis, filters, kecamatans, statuses, jenisList }: AdminAspirasisProps) {
    const { flash } = usePage<SharedData>().props;
    const [statusFilter, setStatusFilter] = useState(filters.status ?? '');
    const [jenisFilter, setJenisFilter] = useState(filters.jenis ?? '');
    const [kecFilter, setKecFilter] = useState(filters.kecamatan_id ?? '');
    const [searchFilter, setSearchFilter] = useState(filters.search ?? '');

    const [selected, setSelected] = useState<AspirasiItem | null>(null);
    const [deletingItem, setDeletingItem] = useState<AspirasiItem | null>(null);
    const [lightbox, setLightbox] = useState<{ url: string; title: string } | null>(null);

    const { data, setData, put, processing, errors } = useForm({
        status: 'Pending',
        catatan_admin: '',
    });

    const applyFilters = (next: Partial<AdminAspirasisProps['filters']>) => {
        const params = {
            status: next.status ?? statusFilter,
            jenis: next.jenis ?? jenisFilter,
            kecamatan_id: next.kecamatan_id ?? kecFilter,
            search: next.search ?? searchFilter,
        };
        const cleaned = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== ''));
        router.get(route('admin.aspirasis.index'), cleaned, { preserveState: true, replace: true });
    };

    const openReview = (item: AspirasiItem) => {
        setSelected(item);
        setData({
            status: item.status,
            catatan_admin: item.catatan_admin ?? '',
        });
    };

    const handleUpdate = (e: FormEvent) => {
        e.preventDefault();
        if (!selected) return;
        put(route('admin.aspirasis.update', selected.id), {
            preserveScroll: true,
            onSuccess: () => setSelected(null),
        });
    };

    const confirmDelete = () => {
        if (!deletingItem) return;
        router.delete(route('admin.aspirasis.destroy', deletingItem.id), {
            preserveScroll: true,
            onFinish: () => setDeletingItem(null),
        });
    };

    const statusBadge = (status: AspirasiItem['status']) => {
        if (status === 'Done') return 'bg-[#e8f5ee] text-[#1a6b3c]';
        if (status === 'Process') return 'bg-[#e8f0ff] text-[#2547b5]';
        return 'bg-[#fdf4e0] text-[#c8930a]';
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kelola Aspirasi Masyarakat" />
            <div className="flex flex-1 flex-col gap-5 p-4 sm:p-6">
                <div>
                    <h1 className="text-lg font-bold">Kelola Aspirasi &amp; Laporan Masyarakat</h1>
                    <p className="text-xs text-muted-foreground">Total {aspirasis.total} aspirasi tercatat.</p>
                </div>

                {flash?.success && (
                    <div className="rounded-lg border border-[#1a6b3c]/30 bg-[#e8f5ee] px-4 py-2.5 text-xs font-medium text-[#1a6b3c]">
                        {flash.success}
                    </div>
                )}

                {/* Filters */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <select
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            applyFilters({ status: e.target.value });
                        }}
                        className="rounded-lg border bg-background px-3 py-2 text-sm"
                    >
                        <option value="">Semua Status</option>
                        {statuses.map((s) => (
                            <option key={s} value={s}>
                                {s}
                            </option>
                        ))}
                    </select>

                    <select
                        value={jenisFilter}
                        onChange={(e) => {
                            setJenisFilter(e.target.value);
                            applyFilters({ jenis: e.target.value });
                        }}
                        className="rounded-lg border bg-background px-3 py-2 text-sm"
                    >
                        <option value="">Semua Jenis</option>
                        {jenisList.map((j) => (
                            <option key={j} value={j}>
                                {j}
                            </option>
                        ))}
                    </select>

                    <select
                        value={kecFilter}
                        onChange={(e) => {
                            setKecFilter(e.target.value);
                            applyFilters({ kecamatan_id: e.target.value });
                        }}
                        className="rounded-lg border bg-background px-3 py-2 text-sm"
                    >
                        <option value="">Semua Kecamatan</option>
                        {kecamatans.map((k) => (
                            <option key={k.id} value={k.id}>
                                {k.nama}
                            </option>
                        ))}
                    </select>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            applyFilters({ search: searchFilter });
                        }}
                        className="relative"
                    >
                        <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
                        <input
                            type="text"
                            value={searchFilter}
                            onChange={(e) => setSearchFilter(e.target.value)}
                            placeholder="Cari judul atau pelapor..."
                            className="w-full rounded-lg border bg-background py-2 pr-3 pl-9 text-sm"
                        />
                    </form>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-xl border bg-card">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-sm">
                            <thead>
                                <tr className="border-b bg-[#e8f5ee] text-left text-xs font-semibold text-[#1a6b3c]">
                                    <th className="px-4 py-3">Judul &amp; Jenis</th>
                                    <th className="px-4 py-3">Pelapor</th>
                                    <th className="px-4 py-3">Wilayah &amp; Lokasi</th>
                                    <th className="px-4 py-3">Bukti</th>
                                    <th className="px-4 py-3">Tanggal</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {aspirasis.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-10 text-center text-xs text-muted-foreground">
                                            Belum ada aspirasi yang sesuai filter.
                                        </td>
                                    </tr>
                                ) : (
                                    aspirasis.data.map((a) => (
                                        <tr key={a.id} className="border-b last:border-0 hover:bg-muted/30">
                                            <td className="px-4 py-3">
                                                {a.ticket_code && (
                                                    <div className="mb-0.5 font-mono text-[10px] font-semibold text-[#1a6b3c]">{a.ticket_code}</div>
                                                )}
                                                <div className="font-medium">{a.judul}</div>
                                                <div className="text-xs text-muted-foreground">{a.jenis}</div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="text-xs font-medium">{a.nama}</div>
                                                <div className="text-[11px] text-muted-foreground">{a.kontak}</div>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground">
                                                <div>
                                                    {a.kecamatan?.nama}, {a.desa?.nama}
                                                </div>
                                                {a.latitude != null && a.longitude != null && (
                                                    <a
                                                        href={`https://www.google.com/maps?q=${a.latitude},${a.longitude}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="mt-0.5 inline-flex items-center gap-1 font-mono text-[11px] text-[#2547b5] hover:underline"
                                                    >
                                                        <MapPin className="h-3 w-3" /> {a.latitude.toFixed(4)}, {a.longitude.toFixed(4)}
                                                    </a>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-xs">
                                                {a.evidence_url ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => setLightbox({ url: a.evidence_url as string, title: `Bukti: ${a.judul}` })}
                                                        className="inline-flex items-center gap-1 rounded-md bg-[#e8f5ee] px-2 py-1 text-[11px] font-medium text-[#1a6b3c] hover:bg-[#d7eee1]"
                                                    >
                                                        {/\.(jpg|jpeg|png|webp|gif)$/i.test(a.evidence_url) ? (
                                                            <ImageIcon className="h-3 w-3" />
                                                        ) : (
                                                            <FileText className="h-3 w-3" />
                                                        )}
                                                        Lihat Bukti
                                                    </button>
                                                ) : (
                                                    <span className="text-muted-foreground">—</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-xs">{new Date(a.created_at).toLocaleDateString('id-ID')}</td>
                                            <td className="px-4 py-3">
                                                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadge(a.status)}`}>
                                                    {a.status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap">
                                                <button
                                                    type="button"
                                                    onClick={() => openReview(a)}
                                                    className="mr-1.5 inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium hover:bg-muted"
                                                >
                                                    <MessageSquare className="h-3.5 w-3.5" /> Tindak Lanjut
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeletingItem(a)}
                                                    className="inline-flex rounded-md border border-destructive/30 p-1.5 text-destructive hover:bg-destructive/10"
                                                    title="Hapus"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {aspirasis.last_page > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-xs text-muted-foreground">
                            <div>
                                Menampilkan {aspirasis.from}–{aspirasis.to} dari {aspirasis.total}
                            </div>
                            <div className="flex flex-wrap gap-1">
                                {aspirasis.links.map((link, idx) =>
                                    link.url ? (
                                        <Link
                                            key={idx}
                                            href={link.url}
                                            preserveScroll
                                            className={`rounded px-2.5 py-1 ${
                                                link.active ? 'bg-[#1a6b3c] text-white' : 'border hover:bg-muted'
                                            }`}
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
            </div>

            {/* Review Modal */}
            {selected && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-card p-6 shadow-xl">
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="text-base font-bold">Tindak Lanjut Aspirasi</h2>
                            <button type="button" onClick={() => setSelected(null)} className="rounded p-1 hover:bg-muted">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="mb-4 rounded-lg border bg-muted/30 p-3 text-xs">
                            <div className="font-semibold text-foreground">{selected.judul}</div>
                            <div className="mt-0.5 text-muted-foreground">
                                {selected.nama} ({selected.kontak}) · Kec. {selected.kecamatan?.nama}, {selected.desa?.nama}
                            </div>
                            {selected.latitude != null && selected.longitude != null && (
                                <a
                                    href={`https://www.google.com/maps?q=${selected.latitude},${selected.longitude}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-1.5 inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#2547b5] hover:underline"
                                >
                                    <ExternalLink className="h-3 w-3" /> Buka di Google Maps ({selected.latitude.toFixed(5)},{' '}
                                    {selected.longitude.toFixed(5)})
                                </a>
                            )}
                            <p className="mt-2 leading-relaxed text-foreground">{selected.detail}</p>
                            {selected.evidence_url && (
                                <div className="mt-2.5">
                                    {/\.(jpg|jpeg|png|webp|gif)$/i.test(selected.evidence_url) ? (
                                        <a href={selected.evidence_url} target="_blank" rel="noreferrer" className="inline-block">
                                            <img
                                                src={selected.evidence_url}
                                                alt="Bukti laporan"
                                                className="max-h-40 rounded-md border object-cover"
                                            />
                                        </a>
                                    ) : (
                                        <a
                                            href={selected.evidence_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1.5 rounded-md border bg-card px-2.5 py-1.5 font-medium text-[#1a6b3c] hover:bg-[#e8f5ee]"
                                        >
                                            <FileText className="h-3.5 w-3.5" /> Buka Dokumen Bukti
                                        </a>
                                    )}
                                </div>
                            )}
                        </div>

                        <form onSubmit={handleUpdate} className="space-y-4">
                            <div>
                                <label className="mb-1 block text-xs font-medium">Status Penanganan *</label>
                                <select
                                    value={data.status}
                                    onChange={(e) => setData('status', e.target.value)}
                                    required
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                >
                                    {statuses.map((s) => (
                                        <option key={s} value={s}>
                                            {s}
                                        </option>
                                    ))}
                                </select>
                                {errors.status && <p className="mt-1 text-xs text-destructive">{errors.status}</p>}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium">Catatan / Tanggapan Admin BKAD</label>
                                <textarea
                                    rows={3}
                                    value={data.catatan_admin}
                                    onChange={(e) => setData('catatan_admin', e.target.value)}
                                    placeholder="Tuliskan tindak lanjut atau tanggapan resmi..."
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                />
                                {errors.catatan_admin && <p className="mt-1 text-xs text-destructive">{errors.catatan_admin}</p>}
                            </div>

                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setSelected(null)} className="rounded-lg border px-4 py-2 text-xs font-medium">
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-lg bg-[#1a6b3c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2d9e5f] disabled:opacity-60"
                                >
                                    {processing ? 'Menyimpan...' : 'Simpan Status'}
                                </button>
                            </div>
                        </form>

                        {/* Follow-up History Timeline */}
                        <div className="mt-5 border-t pt-4">
                            <h3 className="mb-3 flex items-center gap-1.5 text-xs font-bold text-foreground uppercase">
                                <Clock className="h-3.5 w-3.5 text-[#1a6b3c]" /> Riwayat Tindak Lanjut ({selected.histories?.length ?? 0})
                            </h3>
                            {!selected.histories || selected.histories.length === 0 ? (
                                <p className="text-xs text-muted-foreground">Belum ada riwayat perubahan status.</p>
                            ) : (
                                <ol className="relative ml-2 space-y-3 border-l-2 border-border pl-4">
                                    {selected.histories.map((h) => (
                                        <li key={h.id} className="relative text-xs">
                                            <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-[#1a6b3c]" />
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span
                                                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusBadge(h.status_baru as AspirasiItem['status'])}`}
                                                >
                                                    {h.status_lama ? `${h.status_lama} → ${h.status_baru}` : h.status_baru}
                                                </span>
                                                <span className="text-[11px] text-muted-foreground">
                                                    {new Date(h.created_at).toLocaleString('id-ID')}
                                                </span>
                                            </div>
                                            {h.user?.name && <div className="mt-0.5 text-[11px] text-muted-foreground">Oleh: {h.user.name}</div>}
                                            {h.catatan && <p className="mt-1 text-foreground">{h.catatan}</p>}
                                        </li>
                                    ))}
                                </ol>
                            )}
                        </div>
                    </div>
                </div>
            )}
            <ConfirmDeleteDialog
                open={deletingItem !== null}
                title="Hapus Data Aspirasi?"
                description={`Aspirasi "${deletingItem?.judul}" beserta seluruh riwayat tindak lanjut dan lampirannya akan dihapus permanen.`}
                onConfirm={confirmDelete}
                onCancel={() => setDeletingItem(null)}
            />

            <EvidencePreviewModal url={lightbox?.url ?? null} title={lightbox?.title} onClose={() => setLightbox(null)} />
        </AppLayout>
    );
}
