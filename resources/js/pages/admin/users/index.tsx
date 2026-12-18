import ConfirmDeleteDialog from '@/components/sibkat/confirm-delete-dialog';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { type PaginatedData } from '@/types/sibkat';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Pencil, Plus, Search, ShieldCheck, Trash2, Users, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';

interface UserRow {
    id: number;
    name: string;
    email: string;
    role: 'super_admin' | 'admin_bkad' | 'operator_kecamatan';
    kecamatan_id?: number | null;
    kecamatan?: { id: number; nama: string } | null;
    email_verified_at: string | null;
    created_at: string;
}

interface AdminUsersProps {
    users: PaginatedData<UserRow>;
    filters: {
        search?: string;
    };
    roles: Record<string, string>;
    kecamatans: Array<{ id: number; nama: string }>;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Manajemen User', href: '/admin/users' },
];

export default function AdminUsersIndex({ users, filters, roles, kecamatans }: AdminUsersProps) {
    const { auth, flash } = usePage<SharedData>().props;
    const [search, setSearch] = useState(filters.search ?? '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<UserRow | null>(null);
    const [deletingUser, setDeletingUser] = useState<UserRow | null>(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        email: '',
        role: 'admin_bkad',
        kecamatan_id: '',
        password: '',
        password_confirmation: '',
    });

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        router.get(route('admin.users.index'), search ? { search } : {}, { preserveState: true, replace: true });
    };

    const openCreateModal = () => {
        setEditing(null);
        clearErrors();
        reset();
        setModalOpen(true);
    };

    const openEditModal = (user: UserRow) => {
        setEditing(user);
        clearErrors();
        setData({
            name: user.name,
            email: user.email,
            role: user.role,
            kecamatan_id: user.kecamatan_id ? String(user.kecamatan_id) : '',
            password: '',
            password_confirmation: '',
        });
        setModalOpen(true);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();

        if (editing) {
            put(route('admin.users.update', editing.id), {
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
            return;
        }

        post(route('admin.users.store'), {
            preserveScroll: true,
            onSuccess: () => {
                setModalOpen(false);
                reset();
            },
        });
    };

    const confirmDelete = () => {
        if (!deletingUser) return;
        router.delete(route('admin.users.destroy', deletingUser.id), {
            preserveScroll: true,
            onFinish: () => setDeletingUser(null),
        });
    };

    const roleBadge = (role: string) => {
        if (role === 'super_admin') return 'bg-[#fdf4e0] text-[#9a7007]';
        if (role === 'operator_kecamatan') return 'bg-[#e8f0ff] text-[#2547b5]';
        return 'bg-[#e8f5ee] text-[#1a6b3c]';
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manajemen User Admin" />
            <div className="flex flex-1 flex-col gap-5 p-4 sm:p-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="flex items-center gap-2 text-lg font-bold">
                            <Users className="h-5 w-5 text-[#1a6b3c]" /> Manajemen User &amp; Hak Akses (RBAC)
                        </h1>
                        <p className="text-xs text-muted-foreground">
                            Atur peran Super Admin, Admin BKAD, dan Operator Kecamatan ({users.total} akun).
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a6b3c] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#2d9e5f]"
                    >
                        <Plus className="h-4 w-4" /> Tambah User
                    </button>
                </div>

                {flash?.success && (
                    <div className="rounded-lg border border-[#1a6b3c]/30 bg-[#e8f5ee] px-4 py-2.5 text-xs font-medium text-[#1a6b3c]">
                        {flash.success}
                    </div>
                )}

                {flash?.error && (
                    <div className="rounded-lg border border-destructive/30 bg-[#fdeaea] px-4 py-2.5 text-xs font-medium text-destructive">
                        {flash.error}
                    </div>
                )}

                <form onSubmit={handleSearch} className="relative max-w-sm">
                    <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama atau email..."
                        className="w-full rounded-lg border bg-card py-2 pr-3 pl-9 text-sm"
                    />
                </form>

                <div className="overflow-hidden rounded-xl border bg-card">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-sm">
                            <thead>
                                <tr className="border-b bg-[#e8f5ee] text-left text-xs font-semibold text-[#1a6b3c]">
                                    <th className="px-4 py-3">Nama</th>
                                    <th className="px-4 py-3">Email</th>
                                    <th className="px-4 py-3">Peran &amp; Wilayah</th>
                                    <th className="px-4 py-3">Terdaftar</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.data.map((u) => {
                                    const isCurrentUser = auth.user?.id === u.id;
                                    return (
                                        <tr key={u.id} className="border-b last:border-0 hover:bg-muted/30">
                                            <td className="px-4 py-2.5 font-semibold">
                                                {u.name}
                                                {isCurrentUser && (
                                                    <span className="ml-2 rounded-full bg-[#fdf4e0] px-2 py-0.5 text-[10px] font-semibold text-[#9a7007]">
                                                        Anda
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-2.5 text-xs text-muted-foreground">{u.email}</td>
                                            <td className="px-4 py-2.5">
                                                <span
                                                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${roleBadge(u.role)}`}
                                                >
                                                    <ShieldCheck className="h-3 w-3" /> {roles[u.role] ?? u.role}
                                                </span>
                                                {u.kecamatan?.nama && (
                                                    <div className="mt-0.5 text-[11px] text-muted-foreground">Kec. {u.kecamatan.nama}</div>
                                                )}
                                            </td>
                                            <td className="px-4 py-2.5 text-xs text-muted-foreground">
                                                {new Date(u.created_at).toLocaleDateString('id-ID')}
                                            </td>
                                            <td className="px-4 py-2.5 text-right whitespace-nowrap">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditModal(u)}
                                                    className="mr-1.5 inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium hover:bg-muted"
                                                >
                                                    <Pencil className="h-3.5 w-3.5" /> Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={isCurrentUser}
                                                    onClick={() => setDeletingUser(u)}
                                                    className="inline-flex rounded-md border border-destructive/30 p-1.5 text-destructive hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-40"
                                                    title={isCurrentUser ? 'Tidak dapat menghapus akun sendiri' : 'Hapus'}
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {users.last_page > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-xs text-muted-foreground">
                            <div>
                                Menampilkan {users.from}–{users.to} dari {users.total}
                            </div>
                            <div className="flex flex-wrap gap-1">
                                {users.links.map((link, idx) =>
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
            </div>

            {/* Form Modal */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-xl bg-card p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-base font-bold">{editing ? 'Edit User Admin' : 'Tambah User Admin Baru'}</h2>
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded p-1 hover:bg-muted">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-3.5">
                            <div>
                                <label className="mb-1 block text-xs font-medium">Nama Lengkap *</label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    required
                                    placeholder="Nama Operator BKAD"
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                />
                                {errors.name && <p className="mt-1 text-xs text-destructive">{errors.name}</p>}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium">Email *</label>
                                <input
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    required
                                    placeholder="operator@bkad-cianjur.go.id"
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                />
                                {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email}</p>}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium">Peran (Role) *</label>
                                <select
                                    value={data.role}
                                    onChange={(e) => {
                                        setData('role', e.target.value);
                                        if (e.target.value !== 'operator_kecamatan') setData('kecamatan_id', '');
                                    }}
                                    required
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                >
                                    {Object.entries(roles).map(([key, label]) => (
                                        <option key={key} value={key}>
                                            {label}
                                        </option>
                                    ))}
                                </select>
                                {errors.role && <p className="mt-1 text-xs text-destructive">{errors.role}</p>}
                            </div>

                            {data.role === 'operator_kecamatan' && (
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Wilayah Kecamatan *</label>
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
                            )}

                            <div>
                                <label className="mb-1 block text-xs font-medium">
                                    Password {editing ? '(kosongkan jika tidak diubah)' : '*'}
                                </label>
                                <input
                                    type="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    required={!editing}
                                    placeholder="Minimal 8 karakter"
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                />
                                {errors.password && <p className="mt-1 text-xs text-destructive">{errors.password}</p>}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium">
                                    Konfirmasi Password {editing ? '(opsional)' : '*'}
                                </label>
                                <input
                                    type="password"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    required={!editing || data.password !== ''}
                                    placeholder="Ulangi password"
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                />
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
                open={deletingUser !== null}
                title="Hapus Akun Admin?"
                description={`Akun "${deletingUser?.name}" (${deletingUser?.email}) akan dihapus permanen dan tidak lagi dapat mengakses panel admin.`}
                onConfirm={confirmDelete}
                onCancel={() => setDeletingUser(null)}
            />
        </AppLayout>
    );
}
