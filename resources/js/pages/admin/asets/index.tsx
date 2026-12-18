import ConfirmDeleteDialog from '@/components/sibkat/confirm-delete-dialog';
import MapPicker from '@/components/sibkat/map-picker';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { type AsetItem, formatRupiah, type KecamatanWithDesas, type PaginatedData } from '@/types/sibkat';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Download, MapPin, Pencil, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { type FormEvent, useMemo, useState } from 'react';

interface AdminAsetsProps {
    asets: PaginatedData<AsetItem>;
    filters: {
        kecamatan_id?: string;
        status?: string;
        kategori?: string;
        search?: string;
    };
    kecamatans: KecamatanWithDesas[];
    kategoris: string[];
    statuses: string[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Kelola Aset', href: '/admin/asets' },
];

export default function AdminAsetsIndex({ asets, filters, kecamatans, kategoris, statuses }: AdminAsetsProps) {
    const { flash } = usePage<SharedData>().props;
    const [kecFilter, setKecFilter] = useState(filters.kecamatan_id ?? '');
    const [statusFilter, setStatusFilter] = useState(filters.status ?? '');
    const [kategoriFilter, setKategoriFilter] = useState(filters.kategori ?? '');
    const [searchFilter, setSearchFilter] = useState(filters.search ?? '');

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<AsetItem | null>(null);
    const [deletingAset, setDeletingAset] = useState<AsetItem | null>(null);
    const [importOpen, setImportOpen] = useState(false);
    const [importFile, setImportFile] = useState<File | null>(null);
    const [importing, setImporting] = useState(false);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        kecamatan_id: '',
        desa_id: '',
        kode: '',
        nama: '',
        kategori: kategoris[0] ?? 'Bangunan',
        nilai: '',
        tahun: String(new Date().getFullYear()),
        status: 'Baik',
        keterangan: '',
        latitude: '',
        longitude: '',
    });

    const selectedFormKec = useMemo(
        () => kecamatans.find((k) => String(k.id) === String(data.kecamatan_id)),
        [kecamatans, data.kecamatan_id],
    );
    const formDesas = selectedFormKec?.desas ?? [];

    const applyFilters = (next: Partial<AdminAsetsProps['filters']>) => {
        const params = {
            kecamatan_id: next.kecamatan_id ?? kecFilter,
            status: next.status ?? statusFilter,
            kategori: next.kategori ?? kategoriFilter,
            search: next.search ?? searchFilter,
        };
        const cleaned = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== ''));
        router.get(route('admin.asets.index'), cleaned, { preserveState: true, replace: true });
    };

    const openCreate = () => {
        setEditing(null);
        clearErrors();
        reset();
        setModalOpen(true);
    };

    const openEdit = (aset: AsetItem) => {
        setEditing(aset);
        clearErrors();
        setData({
            kecamatan_id: String(aset.kecamatan_id ?? aset.kecamatan?.id ?? ''),
            desa_id: String(aset.desa_id ?? aset.desa?.id ?? ''),
            kode: aset.kode,
            nama: aset.nama,
            kategori: aset.kategori,
            nilai: String(aset.nilai),
            tahun: String(aset.tahun),
            status: aset.status,
            keterangan: aset.keterangan ?? '',
            latitude: aset.latitude != null ? String(aset.latitude) : '',
            longitude: aset.longitude != null ? String(aset.longitude) : '',
        });
        setModalOpen(true);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (editing) {
            put(route('admin.asets.update', editing.id), {
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        } else {
            post(route('admin.asets.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    setModalOpen(false);
                    reset();
                },
            });
        }
    };

    const confirmDeleteAset = () => {
        if (!deletingAset) return;
        router.delete(route('admin.asets.destroy', deletingAset.id), {
            preserveScroll: true,
            onFinish: () => setDeletingAset(null),
        });
    };

    const handleImportSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!importFile) return;
        setImporting(true);
        router.post(
            route('admin.asets.import'),
            { file: importFile },
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    setImportOpen(false);
                    setImportFile(null);
                },
                onFinish: () => setImporting(false),
            },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kelola Aset Daerah" />
            <div className="flex flex-1 flex-col gap-5 p-4 sm:p-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-lg font-bold">Kelola Data Aset Daerah</h1>
                        <p className="text-xs text-muted-foreground">Total {asets.total.toLocaleString('id-ID')} aset tercatat di database.</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setImportOpen(true)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1a6b3c] bg-card px-3.5 py-2 text-xs font-semibold text-[#1a6b3c] transition hover:bg-[#e8f5ee]"
                        >
                            <Upload className="h-4 w-4" /> Import CSV
                        </button>
                        <button
                            type="button"
                            onClick={openCreate}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a6b3c] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#2d9e5f]"
                        >
                            <Plus className="h-4 w-4" /> Tambah Aset
                        </button>
                    </div>
                </div>

                {flash?.success && (
                    <div className="rounded-lg border border-[#1a6b3c]/30 bg-[#e8f5ee] px-4 py-2.5 text-xs font-medium text-[#1a6b3c]">
                        {flash.success}
                    </div>
                )}

                {/* Filters */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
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

                    <select
                        value={kategoriFilter}
                        onChange={(e) => {
                            setKategoriFilter(e.target.value);
                            applyFilters({ kategori: e.target.value });
                        }}
                        className="rounded-lg border bg-background px-3 py-2 text-sm"
                    >
                        <option value="">Semua Kategori</option>
                        {kategoris.map((k) => (
                            <option key={k} value={k}>
                                {k}
                            </option>
                        ))}
                    </select>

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
                            placeholder="Cari nama atau kode..."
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
                                    <th className="px-4 py-3">Kode</th>
                                    <th className="px-4 py-3">Nama Aset</th>
                                    <th className="px-4 py-3">Kategori</th>
                                    <th className="px-4 py-3">Wilayah</th>
                                    <th className="px-4 py-3">Koordinat</th>
                                    <th className="px-4 py-3">Tahun</th>
                                    <th className="px-4 py-3">Nilai</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {asets.data.map((a) => (
                                    <tr key={a.id} className="border-b last:border-0 hover:bg-muted/30">
                                        <td className="px-4 py-2.5 font-mono text-xs">{a.kode}</td>
                                        <td className="px-4 py-2.5 font-medium">{a.nama}</td>
                                        <td className="px-4 py-2.5">
                                            <span className="rounded bg-[#e8f0ff] px-2 py-0.5 text-xs font-medium text-[#2547b5]">
                                                {a.kategori}
                                            </span>
                                        </td>
                                        <td className="px-4 py-2.5 text-xs text-muted-foreground">
                                            {a.kecamatan?.nama}, {a.desa?.nama}
                                        </td>
                                        <td className="px-4 py-2.5 text-xs">
                                            {a.latitude != null && a.longitude != null ? (
                                                <a
                                                    href={`https://www.google.com/maps?q=${a.latitude},${a.longitude}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 font-mono text-[11px] text-[#2547b5] hover:underline"
                                                >
                                                    <MapPin className="h-3 w-3" />
                                                    {a.latitude.toFixed(4)}, {a.longitude.toFixed(4)}
                                                </a>
                                            ) : (
                                                <span className="text-muted-foreground">—</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-2.5">{a.tahun}</td>
                                        <td className="px-4 py-2.5 font-medium whitespace-nowrap">{formatRupiah(a.nilai)}</td>
                                        <td className="px-4 py-2.5">
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                    a.status === 'Baik' ? 'bg-[#e8f5ee] text-[#1a6b3c]' : 'bg-[#fdeaea] text-[#c0392b]'
                                                }`}
                                            >
                                                {a.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-2.5 text-right whitespace-nowrap">
                                            <button
                                                type="button"
                                                onClick={() => openEdit(a)}
                                                className="mr-1.5 inline-flex rounded-md border p-1.5 hover:bg-muted"
                                                title="Edit"
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setDeletingAset(a)}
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

                    {asets.last_page > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-xs text-muted-foreground">
                            <div>
                                Menampilkan {asets.from}–{asets.to} dari {asets.total.toLocaleString('id-ID')}
                            </div>
                            <div className="flex flex-wrap gap-1">
                                {asets.links.map((link, idx) =>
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

            {/* Modal Form */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-background p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-base font-bold">{editing ? 'Edit Aset' : 'Tambah Aset Baru'}</h2>
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded p-1 hover:bg-muted">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-3.5">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Kecamatan *</label>
                                    <select
                                        value={data.kecamatan_id}
                                        onChange={(e) => {
                                            setData('kecamatan_id', e.target.value);
                                            setData('desa_id', '');
                                        }}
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
                                    <label className="mb-1 block text-xs font-medium">Desa / Kelurahan *</label>
                                    <select
                                        value={data.desa_id}
                                        onChange={(e) => setData('desa_id', e.target.value)}
                                        required
                                        disabled={!data.kecamatan_id}
                                        className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                    >
                                        <option value="">Pilih Desa/Kelurahan</option>
                                        {formDesas.map((d) => (
                                            <option key={d.id} value={d.id}>
                                                {d.tipe} {d.nama}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.desa_id && <p className="mt-1 text-xs text-destructive">{errors.desa_id}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Kode Aset *</label>
                                    <input
                                        type="text"
                                        value={data.kode}
                                        onChange={(e) => setData('kode', e.target.value)}
                                        required
                                        placeholder="KDS-320301-01"
                                        className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                    />
                                    {errors.kode && <p className="mt-1 text-xs text-destructive">{errors.kode}</p>}
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Kategori *</label>
                                    <select
                                        value={data.kategori}
                                        onChange={(e) => setData('kategori', e.target.value)}
                                        required
                                        className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                    >
                                        {kategoris.map((k) => (
                                            <option key={k} value={k}>
                                                {k}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium">Nama Aset *</label>
                                <input
                                    type="text"
                                    value={data.nama}
                                    onChange={(e) => setData('nama', e.target.value)}
                                    required
                                    placeholder="Kantor Desa..."
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                />
                                {errors.nama && <p className="mt-1 text-xs text-destructive">{errors.nama}</p>}
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Nilai (Rp) *</label>
                                    <input
                                        type="number"
                                        min={0}
                                        value={data.nilai}
                                        onChange={(e) => setData('nilai', e.target.value)}
                                        required
                                        className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Tahun *</label>
                                    <input
                                        type="number"
                                        min={1945}
                                        max={2100}
                                        value={data.tahun}
                                        onChange={(e) => setData('tahun', e.target.value)}
                                        required
                                        className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Status *</label>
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
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium">Keterangan</label>
                                <textarea
                                    rows={2}
                                    value={data.keterangan}
                                    onChange={(e) => setData('keterangan', e.target.value)}
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                />
                            </div>

                            <div className="rounded-lg border bg-muted/30 p-3">
                                <div className="mb-2 text-xs font-semibold text-[#1a6b3c]">Koordinat Aset (Opsional)</div>
                                <MapPicker
                                    latitude={data.latitude}
                                    longitude={data.longitude}
                                    centerLat={selectedFormKec?.latitude}
                                    centerLng={selectedFormKec?.longitude}
                                    onChange={(lat, lng) => {
                                        setData('latitude', lat);
                                        setData('longitude', lng);
                                    }}
                                    heightClass="h-44"
                                />
                                <div className="mt-2 grid grid-cols-2 gap-2.5">
                                    <div>
                                        <label className="mb-1 block text-[11px] font-medium">Latitude</label>
                                        <input
                                            type="text"
                                            value={data.latitude}
                                            onChange={(e) => setData('latitude', e.target.value)}
                                            placeholder="-6.821200"
                                            className="w-full rounded-md border bg-background px-2.5 py-1.5 text-xs"
                                        />
                                        {errors.latitude && <p className="mt-1 text-[11px] text-destructive">{errors.latitude}</p>}
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-[11px] font-medium">Longitude</label>
                                        <input
                                            type="text"
                                            value={data.longitude}
                                            onChange={(e) => setData('longitude', e.target.value)}
                                            placeholder="107.140000"
                                            className="w-full rounded-md border bg-background px-2.5 py-1.5 text-xs"
                                        />
                                        {errors.longitude && <p className="mt-1 text-[11px] text-destructive">{errors.longitude}</p>}
                                    </div>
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
            {/* Import CSV Modal */}
            {importOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-xl bg-card p-6 shadow-xl">
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="text-base font-bold">Import Bulk Data Aset (CSV)</h2>
                            <button type="button" onClick={() => setImportOpen(false)} className="rounded p-1 hover:bg-muted">
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <p className="mb-3 text-xs text-muted-foreground">
                            Unggah file CSV sesuai format kolom KIB SIBKAT. Anda dapat mengunduh template terlebih dahulu.
                        </p>
                        <a
                            href={route('admin.asets.import.template')}
                            className="mb-4 inline-flex items-center gap-1.5 rounded-lg border border-[#1a6b3c]/30 bg-[#e8f5ee] px-3 py-1.5 text-xs font-semibold text-[#1a6b3c] hover:bg-[#d7eee1]"
                        >
                            <Download className="h-3.5 w-3.5" /> Unduh Template CSV
                        </a>
                        <form onSubmit={handleImportSubmit} className="space-y-4">
                            <input
                                type="file"
                                accept=".csv,text/csv"
                                required
                                onChange={(e) => setImportFile(e.target.files?.[0] ?? null)}
                                className="w-full rounded-lg border bg-background p-2 text-xs"
                            />
                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setImportOpen(false)} className="rounded-lg border px-4 py-2 text-xs font-medium">
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={importing || !importFile}
                                    className="rounded-lg bg-[#1a6b3c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2d9e5f] disabled:opacity-60"
                                >
                                    {importing ? 'Mengimpor...' : 'Mulai Import'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmDeleteDialog
                open={deletingAset !== null}
                title="Hapus Data Aset?"
                description={`Aset "${deletingAset?.nama}" (${deletingAset?.kode}) beserta riwayat maintenance-nya akan dihapus permanen.`}
                onConfirm={confirmDeleteAset}
                onCancel={() => setDeletingAset(null)}
            />
        </AppLayout>
    );
}
