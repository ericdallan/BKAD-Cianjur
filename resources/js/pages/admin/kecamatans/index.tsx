import ConfirmDeleteDialog from '@/components/sibkat/confirm-delete-dialog';
import MapPicker from '@/components/sibkat/map-picker';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { type PaginatedData } from '@/types/sibkat';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ExternalLink, MapPin, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';

interface KecamatanRow {
    id: number;
    kode: string;
    nama: string;
    latitude: number;
    longitude: number;
    desas_count: number;
    asets_count: number;
}

interface AdminKecamatansProps {
    kecamatans: PaginatedData<KecamatanRow>;
    filters: {
        search?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Kelola Kecamatan', href: '/admin/kecamatans' },
];

export default function AdminKecamatansIndex({ kecamatans, filters }: AdminKecamatansProps) {
    const { flash } = usePage<SharedData>().props;
    const [search, setSearch] = useState(filters.search ?? '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<KecamatanRow | null>(null);
    const [deletingItem, setDeletingItem] = useState<KecamatanRow | null>(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        kode: '',
        nama: '',
        latitude: '-6.821200',
        longitude: '107.140000',
    });

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        router.get(route('admin.kecamatans.index'), search ? { search } : {}, { preserveState: true, replace: true });
    };

    const openCreate = () => {
        setEditing(null);
        clearErrors();
        reset();
        setModalOpen(true);
    };

    const openEdit = (item: KecamatanRow) => {
        setEditing(item);
        clearErrors();
        setData({
            kode: item.kode,
            nama: item.nama,
            latitude: String(item.latitude),
            longitude: String(item.longitude),
        });
        setModalOpen(true);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (editing) {
            put(route('admin.kecamatans.update', editing.id), {
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        } else {
            post(route('admin.kecamatans.store'), {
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
        router.delete(route('admin.kecamatans.destroy', deletingItem.id), {
            preserveScroll: true,
            onFinish: () => setDeletingItem(null),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kelola Kecamatan & Koordinat" />
            <div className="flex flex-1 flex-col gap-5 p-4 sm:p-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="flex items-center gap-2 text-lg font-bold">
                            <MapPin className="h-5 w-5 text-[#1a6b3c]" /> Kelola Kecamatan &amp; Koordinat
                        </h1>
                        <p className="text-xs text-muted-foreground">
                            Atur titik latitude &amp; longitude untuk setiap kecamatan pada peta SIBKAT ({kecamatans.total} kecamatan).
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a6b3c] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#2d9e5f]"
                    >
                        <Plus className="h-4 w-4" /> Tambah Kecamatan
                    </button>
                </div>

                {flash?.success && (
                    <div className="rounded-lg border border-[#1a6b3c]/30 bg-[#e8f5ee] px-4 py-2.5 text-xs font-medium text-[#1a6b3c]">
                        {flash.success}
                    </div>
                )}

                <form onSubmit={handleSearch} className="relative max-w-sm">
                    <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama atau kode kecamatan..."
                        className="w-full rounded-lg border bg-card py-2 pr-3 pl-9 text-sm"
                    />
                </form>

                <div className="overflow-hidden rounded-xl border bg-card">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-sm">
                            <thead>
                                <tr className="border-b bg-[#e8f5ee] text-left text-xs font-semibold text-[#1a6b3c]">
                                    <th className="px-4 py-3">Kode</th>
                                    <th className="px-4 py-3">Nama Kecamatan</th>
                                    <th className="px-4 py-3">Koordinat (Lat, Lng)</th>
                                    <th className="px-4 py-3">Desa/Kel</th>
                                    <th className="px-4 py-3">Total Aset</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {kecamatans.data.map((k) => (
                                    <tr key={k.id} className="border-b last:border-0 hover:bg-muted/40">
                                        <td className="px-4 py-2.5 font-mono text-xs">{k.kode}</td>
                                        <td className="px-4 py-2.5 font-semibold">{k.nama}</td>
                                        <td className="px-4 py-2.5">
                                            <a
                                                href={`https://www.google.com/maps?q=${k.latitude},${k.longitude}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 font-mono text-xs text-[#2547b5] hover:underline"
                                            >
                                                <ExternalLink className="h-3 w-3" />
                                                {Number(k.latitude).toFixed(5)}, {Number(k.longitude).toFixed(5)}
                                            </a>
                                        </td>
                                        <td className="px-4 py-2.5">{k.desas_count}</td>
                                        <td className="px-4 py-2.5">
                                            <span className="rounded-full bg-[#e8f5ee] px-2.5 py-0.5 text-xs font-semibold text-[#1a6b3c]">
                                                {k.asets_count}
                                            </span>
                                        </td>
                                        <td className="px-4 py-2.5 text-right whitespace-nowrap">
                                            <Link
                                                href={route('admin.desas.index', { kecamatan_id: k.id })}
                                                className="mr-1.5 inline-flex items-center gap-1 rounded-md border border-[#1a6b3c]/30 bg-[#e8f5ee] px-2.5 py-1.5 text-xs font-medium text-[#1a6b3c] hover:bg-[#d7eee1]"
                                            >
                                                Desa/Kel ({k.desas_count})
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => openEdit(k)}
                                                className="mr-1.5 inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium hover:bg-muted"
                                            >
                                                <Pencil className="h-3.5 w-3.5" /> Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setDeletingItem(k)}
                                                className="inline-flex rounded-md border border-destructive/30 p-1.5 text-destructive hover:bg-destructive/10"
                                                title="Hapus"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {kecamatans.last_page > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-xs text-muted-foreground">
                            <div>
                                Menampilkan {kecamatans.from}–{kecamatans.to} dari {kecamatans.total}
                            </div>
                            <div className="flex flex-wrap gap-1">
                                {kecamatans.links.map((link, idx) =>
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
                    <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-xl bg-card p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-base font-bold">{editing ? `Edit Kec. ${editing.nama}` : 'Tambah Kecamatan Baru'}</h2>
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded p-1 hover:bg-muted">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Kode Wilayah *</label>
                                    <input
                                        type="text"
                                        value={data.kode}
                                        onChange={(e) => setData('kode', e.target.value)}
                                        required
                                        placeholder="32.03.01"
                                        className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                    />
                                    {errors.kode && <p className="mt-1 text-xs text-destructive">{errors.kode}</p>}
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Nama Kecamatan *</label>
                                    <input
                                        type="text"
                                        value={data.nama}
                                        onChange={(e) => setData('nama', e.target.value)}
                                        required
                                        placeholder="Cianjur"
                                        className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                    />
                                    {errors.nama && <p className="mt-1 text-xs text-destructive">{errors.nama}</p>}
                                </div>
                            </div>

                            <MapPicker
                                latitude={data.latitude}
                                longitude={data.longitude}
                                onChange={(lat, lng) => {
                                    setData('latitude', lat);
                                    setData('longitude', lng);
                                }}
                                allowClear={false}
                                heightClass="h-56"
                            />

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Latitude *</label>
                                    <input
                                        type="text"
                                        value={data.latitude}
                                        onChange={(e) => setData('latitude', e.target.value)}
                                        required
                                        className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                    />
                                    {errors.latitude && <p className="mt-1 text-xs text-destructive">{errors.latitude}</p>}
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Longitude *</label>
                                    <input
                                        type="text"
                                        value={data.longitude}
                                        onChange={(e) => setData('longitude', e.target.value)}
                                        required
                                        className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                    />
                                    {errors.longitude && <p className="mt-1 text-xs text-destructive">{errors.longitude}</p>}
                                </div>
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
                title="Hapus Kecamatan?"
                description={`Kecamatan "${deletingItem?.nama}" beserta seluruh desa dan aset di dalamnya akan dihapus permanen.`}
                onConfirm={confirmDelete}
                onCancel={() => setDeletingItem(null)}
            />
        </AppLayout>
    );
}
