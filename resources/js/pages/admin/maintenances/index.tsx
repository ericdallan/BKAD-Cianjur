import ConfirmDeleteDialog from '@/components/sibkat/confirm-delete-dialog';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { formatRupiah, type KecamatanWithDesas, type PaginatedData } from '@/types/sibkat';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { FileText, Image as ImageIcon, Loader2, Pencil, Plus, Search, Trash2, Upload, Wrench, X } from 'lucide-react';
import { type FormEvent, useEffect, useMemo, useState } from 'react';

interface MaintenanceRow {
    id: number;
    kecamatan_id: number;
    desa_id: number;
    aset_id: number;
    judul: string;
    jenis: string;
    tanggal_mulai: string;
    tanggal_selesai?: string | null;
    biaya: number;
    status: 'Dijadwalkan' | 'Berlangsung' | 'Selesai' | 'Dibatalkan';
    pelaksana?: string | null;
    catatan?: string | null;
    evidence_url?: string | null;
    kecamatan?: { id: number; nama: string };
    desa?: { id: number; nama: string; tipe: string };
    aset?: { id: number; kode: string; nama: string; kategori: string; status: string };
}

interface AsetOption {
    id: number;
    kode: string;
    nama: string;
    kategori: string;
    status: string;
}

interface AdminMaintenancesProps {
    maintenances: PaginatedData<MaintenanceRow>;
    filters: {
        kecamatan_id?: string;
        desa_id?: string;
        status?: string;
        jenis?: string;
        search?: string;
    };
    kecamatans: KecamatanWithDesas[];
    selectedDesa?: { id: number; kecamatan_id: number; nama: string; tipe: string; kecamatan?: { id: number; nama: string } } | null;
    jenisList: string[];
    statusList: string[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Maintenance Aset', href: '/admin/maintenances' },
];

export default function AdminMaintenancesIndex({
    maintenances,
    filters,
    kecamatans,
    selectedDesa,
    jenisList,
    statusList,
}: AdminMaintenancesProps) {
    const { flash, errors } = usePage<SharedData & { errors: Record<string, string> }>().props;

    const [kecFilter, setKecFilter] = useState(filters.kecamatan_id ?? '');
    const [desaFilter, setDesaFilter] = useState(filters.desa_id ?? '');
    const [statusFilter, setStatusFilter] = useState(filters.status ?? '');
    const [jenisFilter, setJenisFilter] = useState(filters.jenis ?? '');
    const [searchFilter, setSearchFilter] = useState(filters.search ?? '');

    const filterDesas = useMemo(() => {
        const kec = kecamatans.find((k) => String(k.id) === String(kecFilter));
        return kec?.desas ?? [];
    }, [kecamatans, kecFilter]);

    const applyFilters = (next: Partial<AdminMaintenancesProps['filters']>) => {
        const params = {
            kecamatan_id: next.kecamatan_id ?? kecFilter,
            desa_id: next.desa_id ?? desaFilter,
            status: next.status ?? statusFilter,
            jenis: next.jenis ?? jenisFilter,
            search: next.search ?? searchFilter,
        };
        const cleaned = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== ''));
        router.get(route('admin.maintenances.index'), cleaned, { preserveState: true, replace: true });
    };

    // Modal state
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<MaintenanceRow | null>(null);
    const [deletingItem, setDeletingItem] = useState<MaintenanceRow | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [loadingAsets, setLoadingAsets] = useState(false);
    const [desaAsets, setDesaAsets] = useState<AsetOption[]>([]);

    const [form, setForm] = useState({
        kecamatan_id: '',
        desa_id: '',
        aset_id: '',
        judul: '',
        jenis: 'Perbaikan',
        tanggal_mulai: new Date().toISOString().slice(0, 10),
        tanggal_selesai: '',
        biaya: '0',
        status: 'Dijadwalkan',
        pelaksana: '',
        catatan: '',
        set_aset_baik: false,
        evidence: null as File | null,
    });

    const formDesas = useMemo(() => {
        const kec = kecamatans.find((k) => String(k.id) === String(form.kecamatan_id));
        return kec?.desas ?? [];
    }, [kecamatans, form.kecamatan_id]);

    useEffect(() => {
        if (!modalOpen || !form.desa_id) {
            setDesaAsets([]);
            return;
        }
        setLoadingAsets(true);
        fetch(route('admin.maintenances.desa-asets', form.desa_id))
            .then((r) => r.json())
            .then((res) => setDesaAsets(res.asets ?? []))
            .finally(() => setLoadingAsets(false));
    }, [modalOpen, form.desa_id]);

    const openCreate = () => {
        setEditing(null);
        setForm({
            kecamatan_id: kecFilter || '',
            desa_id: desaFilter || '',
            aset_id: '',
            judul: '',
            jenis: 'Perbaikan',
            tanggal_mulai: new Date().toISOString().slice(0, 10),
            tanggal_selesai: '',
            biaya: '0',
            status: 'Dijadwalkan',
            pelaksana: '',
            catatan: '',
            set_aset_baik: false,
            evidence: null,
        });
        setModalOpen(true);
    };

    const openEdit = (item: MaintenanceRow) => {
        setEditing(item);
        setForm({
            kecamatan_id: String(item.kecamatan_id),
            desa_id: String(item.desa_id),
            aset_id: String(item.aset_id),
            judul: item.judul,
            jenis: item.jenis,
            tanggal_mulai: item.tanggal_mulai,
            tanggal_selesai: item.tanggal_selesai ?? '',
            biaya: String(item.biaya),
            status: item.status,
            pelaksana: item.pelaksana ?? '',
            catatan: item.catatan ?? '',
            set_aset_baik: false,
            evidence: null,
        });
        setModalOpen(true);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        const payload = {
            ...form,
            set_aset_baik: form.set_aset_baik ? 1 : 0,
        };

        if (editing) {
            router.post(
                route('admin.maintenances.update', editing.id),
                { _method: 'put', ...payload },
                {
                    forceFormData: true,
                    preserveScroll: true,
                    onSuccess: () => setModalOpen(false),
                    onFinish: () => setSubmitting(false),
                },
            );
        } else {
            router.post(route('admin.maintenances.store'), payload, {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
                onFinish: () => setSubmitting(false),
            });
        }
    };

    const confirmDelete = () => {
        if (!deletingItem) return;
        router.delete(route('admin.maintenances.destroy', deletingItem.id), {
            preserveScroll: true,
            onFinish: () => setDeletingItem(null),
        });
    };

    const statusBadge = (status: MaintenanceRow['status']) => {
        if (status === 'Selesai') return 'bg-[#e8f5ee] text-[#1a6b3c]';
        if (status === 'Berlangsung') return 'bg-[#e8f0ff] text-[#2547b5]';
        if (status === 'Dibatalkan') return 'bg-[#fdeaea] text-[#c0392b]';
        return 'bg-[#fdf4e0] text-[#c8930a]';
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Maintenance Aset per Desa/Kelurahan" />
            <div className="flex flex-1 flex-col gap-5 p-4 sm:p-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="flex items-center gap-2 text-lg font-bold">
                            <Wrench className="h-5 w-5 text-[#1a6b3c]" /> Maintenance Aset per Desa/Kelurahan
                        </h1>
                        <p className="text-xs text-muted-foreground">
                            Kelola jadwal, biaya, pelaksana, dan bukti pemeliharaan aset di setiap desa/kelurahan ({maintenances.total} catatan).
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a6b3c] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#2d9e5f]"
                    >
                        <Plus className="h-4 w-4" /> Tambah Maintenance
                    </button>
                </div>

                {selectedDesa && (
                    <div className="flex items-center justify-between rounded-lg border border-[#1a6b3c]/30 bg-[#e8f5ee] px-4 py-2.5 text-xs text-[#1a6b3c]">
                        <span>
                            Menampilkan maintenance khusus untuk{' '}
                            <b>
                                {selectedDesa.tipe} {selectedDesa.nama}
                            </b>{' '}
                            (Kec. {selectedDesa.kecamatan?.nama})
                        </span>
                        <button
                            type="button"
                            onClick={() => {
                                setKecFilter('');
                                setDesaFilter('');
                                applyFilters({ kecamatan_id: '', desa_id: '' });
                            }}
                            className="font-semibold underline"
                        >
                            Reset Filter Wilayah
                        </button>
                    </div>
                )}

                {flash?.success && (
                    <div className="rounded-lg border border-[#1a6b3c]/30 bg-[#e8f5ee] px-4 py-2.5 text-xs font-medium text-[#1a6b3c]">
                        {flash.success}
                    </div>
                )}

                {/* Filters */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    <select
                        value={kecFilter}
                        onChange={(e) => {
                            setKecFilter(e.target.value);
                            setDesaFilter('');
                            applyFilters({ kecamatan_id: e.target.value, desa_id: '' });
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
                        value={desaFilter}
                        disabled={!kecFilter}
                        onChange={(e) => {
                            setDesaFilter(e.target.value);
                            applyFilters({ desa_id: e.target.value });
                        }}
                        className="rounded-lg border bg-card px-3 py-2 text-sm disabled:opacity-60"
                    >
                        <option value="">Semua Desa/Kel</option>
                        {filterDesas.map((d) => (
                            <option key={d.id} value={d.id}>
                                {d.tipe} {d.nama}
                            </option>
                        ))}
                    </select>

                    <select
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            applyFilters({ status: e.target.value });
                        }}
                        className="rounded-lg border bg-card px-3 py-2 text-sm"
                    >
                        <option value="">Semua Status</option>
                        {statusList.map((s) => (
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
                        className="rounded-lg border bg-card px-3 py-2 text-sm"
                    >
                        <option value="">Semua Jenis</option>
                        {jenisList.map((j) => (
                            <option key={j} value={j}>
                                {j}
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
                            placeholder="Cari judul / aset / pelaksana..."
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
                                    <th className="px-4 py-3">Kegiatan &amp; Aset</th>
                                    <th className="px-4 py-3">Desa/Kel &amp; Kecamatan</th>
                                    <th className="px-4 py-3">Jadwal</th>
                                    <th className="px-4 py-3">Biaya</th>
                                    <th className="px-4 py-3">Bukti</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {maintenances.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-10 text-center text-xs text-muted-foreground">
                                            Belum ada data maintenance aset. Klik &ldquo;Tambah Maintenance&rdquo; untuk mencatat pemeliharaan baru.
                                        </td>
                                    </tr>
                                ) : (
                                    maintenances.data.map((m) => (
                                        <tr key={m.id} className="border-b last:border-0 hover:bg-muted/30">
                                            <td className="px-4 py-3">
                                                <div className="font-semibold">{m.judul}</div>
                                                <div className="text-xs text-muted-foreground">
                                                    {m.aset?.nama} ({m.aset?.kode}) · <span className="font-medium text-[#1a6b3c]">{m.jenis}</span>
                                                </div>
                                                {m.pelaksana && <div className="text-[11px] text-muted-foreground">Pelaksana: {m.pelaksana}</div>}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground">
                                                <div className="font-medium text-foreground">
                                                    {m.desa?.tipe} {m.desa?.nama}
                                                </div>
                                                <div>Kec. {m.kecamatan?.nama}</div>
                                            </td>
                                            <td className="px-4 py-3 text-xs whitespace-nowrap">
                                                <div>Mulai: {m.tanggal_mulai}</div>
                                                {m.tanggal_selesai && <div className="text-muted-foreground">Selesai: {m.tanggal_selesai}</div>}
                                            </td>
                                            <td className="px-4 py-3 font-medium whitespace-nowrap">{formatRupiah(m.biaya)}</td>
                                            <td className="px-4 py-3 text-xs">
                                                {m.evidence_url ? (
                                                    <a
                                                        href={m.evidence_url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-1 rounded-md bg-[#e8f5ee] px-2 py-1 text-[11px] font-medium text-[#1a6b3c] hover:bg-[#d7eee1]"
                                                    >
                                                        {/\.(jpg|jpeg|png|webp|gif)$/i.test(m.evidence_url) ? (
                                                            <ImageIcon className="h-3 w-3" />
                                                        ) : (
                                                            <FileText className="h-3 w-3" />
                                                        )}
                                                        Bukti
                                                    </a>
                                                ) : (
                                                    <span className="text-muted-foreground">—</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadge(m.status)}`}>
                                                    {m.status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap">
                                                <button
                                                    type="button"
                                                    onClick={() => openEdit(m)}
                                                    className="mr-1.5 inline-flex rounded-md border p-1.5 hover:bg-muted"
                                                    title="Edit"
                                                >
                                                    <Pencil className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeletingItem(m)}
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

                    {maintenances.last_page > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-xs text-muted-foreground">
                            <div>
                                Menampilkan {maintenances.from}–{maintenances.to} dari {maintenances.total}
                            </div>
                            <div className="flex flex-wrap gap-1">
                                {maintenances.links.map((link, idx) =>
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

            {/* Modal CRUD Maintenance */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-xl bg-card p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-base font-bold">{editing ? 'Edit Maintenance Aset' : 'Tambah Maintenance Aset'}</h2>
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded p-1 hover:bg-muted">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-3.5">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Kecamatan *</label>
                                    <select
                                        value={form.kecamatan_id}
                                        onChange={(e) => setForm({ ...form, kecamatan_id: e.target.value, desa_id: '', aset_id: '' })}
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
                                        value={form.desa_id}
                                        disabled={!form.kecamatan_id}
                                        onChange={(e) => setForm({ ...form, desa_id: e.target.value, aset_id: '' })}
                                        required
                                        className="w-full rounded-lg border bg-background px-3 py-2 text-sm disabled:opacity-60"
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

                            <div>
                                <label className="mb-1 block text-xs font-medium">Aset Desa/Kelurahan *</label>
                                <div className="relative">
                                    <select
                                        value={form.aset_id}
                                        disabled={!form.desa_id || loadingAsets}
                                        onChange={(e) => setForm({ ...form, aset_id: e.target.value })}
                                        required
                                        className="w-full rounded-lg border bg-background px-3 py-2 text-sm disabled:opacity-60"
                                    >
                                        <option value="">{loadingAsets ? 'Memuat aset...' : 'Pilih Aset'}</option>
                                        {desaAsets.map((a) => (
                                            <option key={a.id} value={a.id}>
                                                {a.nama} ({a.kode}) — {a.status}
                                            </option>
                                        ))}
                                    </select>
                                    {loadingAsets && <Loader2 className="absolute top-2.5 right-8 h-4 w-4 animate-spin text-[#1a6b3c]" />}
                                </div>
                                {errors.aset_id && <p className="mt-1 text-xs text-destructive">{errors.aset_id}</p>}
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Judul Maintenance *</label>
                                    <input
                                        type="text"
                                        value={form.judul}
                                        onChange={(e) => setForm({ ...form, judul: e.target.value })}
                                        required
                                        placeholder="Contoh: Perbaikan Atap Balai Desa"
                                        className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                    />
                                    {errors.judul && <p className="mt-1 text-xs text-destructive">{errors.judul}</p>}
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-medium">Jenis Maintenance *</label>
                                    <select
                                        value={form.jenis}
                                        onChange={(e) => setForm({ ...form, jenis: e.target.value })}
                                        required
                                        className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                    >
                                        {jenisList.map((j) => (
                                            <option key={j} value={j}>
                                                {j}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Tanggal Mulai *</label>
                                    <input
                                        type="date"
                                        value={form.tanggal_mulai}
                                        onChange={(e) => setForm({ ...form, tanggal_mulai: e.target.value })}
                                        required
                                        className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Tanggal Selesai</label>
                                    <input
                                        type="date"
                                        value={form.tanggal_selesai}
                                        onChange={(e) => setForm({ ...form, tanggal_selesai: e.target.value })}
                                        className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                    />
                                    {errors.tanggal_selesai && <p className="mt-1 text-xs text-destructive">{errors.tanggal_selesai}</p>}
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Biaya (Rp) *</label>
                                    <input
                                        type="number"
                                        min={0}
                                        value={form.biaya}
                                        onChange={(e) => setForm({ ...form, biaya: e.target.value })}
                                        required
                                        className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Status *</label>
                                    <select
                                        value={form.status}
                                        onChange={(e) => setForm({ ...form, status: e.target.value })}
                                        required
                                        className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                    >
                                        {statusList.map((s) => (
                                            <option key={s} value={s}>
                                                {s}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Pelaksana / Vendor</label>
                                    <input
                                        type="text"
                                        value={form.pelaksana}
                                        onChange={(e) => setForm({ ...form, pelaksana: e.target.value })}
                                        placeholder="Tim Teknis BKAD / CV..."
                                        className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                    />
                                </div>
                            </div>

                            {form.status === 'Selesai' && (
                                <label className="flex items-center gap-2 rounded-lg border border-[#1a6b3c]/30 bg-[#e8f5ee] px-3 py-2 text-xs font-medium text-[#1a6b3c]">
                                    <input
                                        type="checkbox"
                                        checked={form.set_aset_baik}
                                        onChange={(e) => setForm({ ...form, set_aset_baik: e.target.checked })}
                                        className="rounded border-[#1a6b3c]"
                                    />
                                    Otomatis perbarui kondisi aset terkait menjadi &ldquo;Baik&rdquo;
                                </label>
                            )}

                            <div>
                                <label className="mb-1 block text-xs font-medium">Catatan Pemeliharaan</label>
                                <textarea
                                    rows={2}
                                    value={form.catatan}
                                    onChange={(e) => setForm({ ...form, catatan: e.target.value })}
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium">Bukti Foto / Berita Acara (Opsional, maks. 5MB)</label>
                                <div className="flex items-center gap-2.5 rounded-lg border border-dashed border-[#1a6b3c]/40 bg-muted/20 p-2.5">
                                    <Upload className="h-4 w-4 shrink-0 text-[#1a6b3c]" />
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp,application/pdf"
                                        onChange={(e) => setForm({ ...form, evidence: e.target.files?.[0] ?? null })}
                                        className="w-full text-xs file:mr-3 file:rounded-md file:border-0 file:bg-[#e8f5ee] file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-[#1a6b3c]"
                                    />
                                </div>
                                {errors.evidence && <p className="mt-1 text-xs text-destructive">{errors.evidence}</p>}
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border px-4 py-2 text-xs font-medium">
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="rounded-lg bg-[#1a6b3c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2d9e5f] disabled:opacity-60"
                                >
                                    {submitting ? 'Menyimpan...' : 'Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <ConfirmDeleteDialog
                open={deletingItem !== null}
                title="Hapus Catatan Maintenance?"
                description={`Catatan maintenance "${deletingItem?.judul}" akan dihapus permanen.`}
                onConfirm={confirmDelete}
                onCancel={() => setDeletingItem(null)}
            />
        </AppLayout>
    );
}
