import ConfirmDeleteDialog from '@/components/sibkat/confirm-delete-dialog';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { type PaginatedData } from '@/types/sibkat';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Boxes, Building2, Pencil, Plus, Search, Trash2, Wrench, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';

interface DesaRow {
    id: number;
    kecamatan_id: number;
    nama: string;
    tipe: 'Desa' | 'Kelurahan';
    asets_count: number;
    maintenances_count: number;
    kecamatan?: { id: number; kode: string; nama: string };
}

interface AdminDesasProps {
    desas: PaginatedData<DesaRow>;
    filters: {
        kecamatan_id?: string;
        tipe?: string;
        search?: string;
    };
    kecamatans: Array<{ id: number; kode: string; nama: string }>;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Kelola Desa/Kelurahan', href: '/admin/desas' },
];

export default function AdminDesasIndex({ desas, filters, kecamatans }: AdminDesasProps) {
    const { flash } = usePage<SharedData>().props;
    const [kecFilter, setKecFilter] = useState(filters.kecamatan_id ?? '');
    const [tipeFilter, setTipeFilter] = useState(filters.tipe ?? '');
    const [searchFilter, setSearchFilter] = useState(filters.search ?? '');

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<DesaRow | null>(null);
    const [deletingItem, setDeletingItem] = useState<DesaRow | null>(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        kecamatan_id: filters.kecamatan_id ?? '',
        nama: '',
        tipe: 'Desa' as 'Desa' | 'Kelurahan',
    });

    const applyFilters = (next: Partial<AdminDesasProps['filters']>) => {
        const params = {
            kecamatan_id: next.kecamatan_id ?? kecFilter,
            tipe: next.tipe ?? tipeFilter,
            search: next.search ?? searchFilter,
        };
        const cleaned = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== ''));
        router.get(route('admin.desas.index'), cleaned, { preserveState: true, replace: true });
    };

    const openCreate = () => {
        setEditing(null);
        clearErrors();
        setData({
            kecamatan_id: kecFilter || '',
            nama: '',
            tipe: 'Desa',
        });
        setModalOpen(true);
    };

    const openEdit = (item: DesaRow) => {
        setEditing(item);
        clearErrors();
        setData({
            kecamatan_id: String(item.kecamatan_id),
            nama: item.nama,
            tipe: item.tipe,
        });
        setModalOpen(true);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (editing) {
            put(route('admin.desas.update', editing.id), {
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        } else {
            post(route('admin.desas.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    setModalOpen(false);
                    reset();
                },
            });
        }
    };

    const confirmDelete = () => {
        if (!deletingItem) return;
        router.delete(route('admin.desas.destroy', deletingItem.id), {
            preserveScroll: true,
            onFinish: () => setDeletingItem(null),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kelola Desa & Kelurahan" />
            <div className="flex flex-1 flex-col gap-5 p-4 sm:p-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="flex items-center gap-2 text-lg font-bold">
                            <Building2 className="h-5 w-5 text-[#1a6b3c]" /> Kelola Desa &amp; Kelurahan
                        </h1>
                        <p className="text-xs text-muted-foreground">
                            Kelola data desa/kelurahan per kecamatan serta akses langsung aset dan maintenance aset masing-masing wilayah ({desas.total}{' '}
                            wilayah).
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a6b3c] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#2d9e5f]"
                    >
                        <Plus className="h-4 w-4" /> Tambah Desa/Kelurahan
                    </button>
                </div>

                {flash?.success && (
                    <div className="rounded-lg border border-[#1a6b3c]/30 bg-[#e8f5ee] px-4 py-2.5 text-xs font-medium text-[#1a6b3c]">
                        {flash.success}
                    </div>
                )}

                {/* Filters */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <select
                        value={kecFilter}
                        onChange={(e) => {
                            setKecFilter(e.target.value);
                            applyFilters({ kecamatan_id: e.target.value });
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

                    <select
                        value={tipeFilter}
                        onChange={(e) => {
                            setTipeFilter(e.target.value);
                            applyFilters({ tipe: e.target.value });
                        }}
                        className="rounded-lg border bg-card px-3 py-2 text-sm"
                    >
                        <option value="">Semua Tipe</option>
                        <option value="Desa">Desa</option>
                        <option value="Kelurahan">Kelurahan</option>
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
                            placeholder="Cari nama desa/kelurahan..."
                            className="w-full rounded-lg border bg-card py-2 pr-3 pl-9 text-sm"
                        />
                    </form>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-xl border bg-card">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-sm">
                            <thead>
                                <tr className="border-b bg-[#e8f5ee] text-left text-xs font-semibold text-[#1a6b3c]">
                                    <th className="px-4 py-3">Nama Desa/Kelurahan</th>
                                    <th className="px-4 py-3">Tipe</th>
                                    <th className="px-4 py-3">Kecamatan</th>
                                    <th className="px-4 py-3">Aset</th>
                                    <th className="px-4 py-3">Maintenance</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {desas.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-4 py-10 text-center text-xs text-muted-foreground">
                                            Tidak ada data desa/kelurahan yang sesuai filter.
                                        </td>
                                    </tr>
                                ) : (
                                    desas.data.map((d) => (
                                        <tr key={d.id} className="border-b last:border-0 hover:bg-muted/30">
                                            <td className="px-4 py-2.5 font-semibold">{d.nama}</td>
                                            <td className="px-4 py-2.5">
                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                        d.tipe === 'Kelurahan'
                                                            ? 'bg-[#e8f0ff] text-[#2547b5]'
                                                            : 'bg-[#e8f5ee] text-[#1a6b3c]'
                                                    }`}
                                                >
                                                    {d.tipe}
                                                </span>
                                            </td>
                                            <td className="px-4 py-2.5 text-xs text-muted-foreground">Kec. {d.kecamatan?.nama ?? '-'}</td>
                                            <td className="px-4 py-2.5">
                                                <Link
                                                    href={route('admin.asets.index', { kecamatan_id: d.kecamatan_id, desa_id: d.id })}
                                                    className="inline-flex items-center gap-1 rounded-md border border-[#1a6b3c]/30 bg-[#e8f5ee] px-2 py-1 text-xs font-medium text-[#1a6b3c] hover:bg-[#d7eee1]"
                                                >
                                                    <Boxes className="h-3 w-3" /> {d.asets_count} Aset
                                                </Link>
                                            </td>
                                            <td className="px-4 py-2.5">
                                                <Link
                                                    href={route('admin.maintenances.index', { kecamatan_id: d.kecamatan_id, desa_id: d.id })}
                                                    className="inline-flex items-center gap-1 rounded-md border border-[#c8930a]/40 bg-[#fdf4e0] px-2 py-1 text-xs font-medium text-[#9a7007] hover:bg-[#f9e8be]"
                                                >
                                                    <Wrench className="h-3 w-3" /> {d.maintenances_count} Maintenance
                                                </Link>
                                            </td>
                                            <td className="px-4 py-2.5 text-right whitespace-nowrap">
                                                <button
                                                    type="button"
                                                    onClick={() => openEdit(d)}
                                                    className="mr-1.5 inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium hover:bg-muted"
                                                >
                                                    <Pencil className="h-3.5 w-3.5" /> Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeletingItem(d)}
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

                    {desas.last_page > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-xs text-muted-foreground">
                            <div>
                                Menampilkan {desas.from}–{desas.to} dari {desas.total}
                            </div>
                            <div className="flex flex-wrap gap-1">
                                {desas.links.map((link, idx) =>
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

            {/* Modal */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-xl bg-card p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-base font-bold">{editing ? `Edit ${editing.tipe} ${editing.nama}` : 'Tambah Desa/Kelurahan'}</h2>
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded p-1 hover:bg-muted">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="mb-1 block text-xs font-medium">Kecamatan *</label>
                                <select
                                    value={data.kecamatan_id}
                                    onChange={(e) => setData('kecamatan_id', e.target.value)}
                                    required
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                >
                                    <option value="">Pilih Kecamatan</option>
                                    {kecamatans.map((k) => (
                                        <option key={k.id} value={k.id}>
                                            {k.nama}
                                        </option>
                                    ))}
                                </select>
                                {errors.kecamatan_id && <p className="mt-1 text-xs text-destructive">{errors.kecamatan_id}</p>}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium">Tipe Wilayah *</label>
                                <select
                                    value={data.tipe}
                                    onChange={(e) => setData('tipe', e.target.value as 'Desa' | 'Kelurahan')}
                                    required
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                >
                                    <option value="Desa">Desa</option>
                                    <option value="Kelurahan">Kelurahan</option>
                                </select>
                                {errors.tipe && <p className="mt-1 text-xs text-destructive">{errors.tipe}</p>}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium">Nama Desa / Kelurahan *</label>
                                <input
                                    type="text"
                                    value={data.nama}
                                    onChange={(e) => setData('nama', e.target.value)}
                                    required
                                    placeholder="Contoh: Bojongherang"
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                />
                                {errors.nama && <p className="mt-1 text-xs text-destructive">{errors.nama}</p>}
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border px-4 py-2 text-xs font-medium">
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-lg bg-[#1a6b3c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2d9e5f] disabled:opacity-60"
                                >
                                    {processing ? 'Menyimpan...' : 'Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <ConfirmDeleteDialog
                open={deletingItem !== null}
                title="Hapus Desa/Kelurahan?"
                description={`${deletingItem?.tipe} "${deletingItem?.nama}" beserta seluruh aset & maintenance di dalamnya akan dihapus permanen.`}
                onConfirm={confirmDelete}
                onCancel={() => setDeletingItem(null)}
            />
        </AppLayout>
    );
}
