import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { type PaginatedData } from '@/types/sibkat';
import { Head, Link, router } from '@inertiajs/react';
import { History, Search } from 'lucide-react';
import { useState } from 'react';

interface AuditLogRow {
    id: number;
    action: string;
    subject_type?: string | null;
    subject_id?: number | null;
    description: string;
    properties?: Record<string, unknown> | null;
    ip_address?: string | null;
    created_at: string;
    user?: { id: number; name: string; email: string; role: string } | null;
}

interface AuditLogsProps {
    logs: PaginatedData<AuditLogRow>;
    filters: {
        action?: string;
        subject_type?: string;
        search?: string;
    };
    actions: string[];
    subjects: string[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Audit Log', href: '/admin/audit-logs' },
];

export default function AdminAuditLogsIndex({ logs, filters, actions, subjects }: AuditLogsProps) {
    const [action, setAction] = useState(filters.action ?? '');
    const [subjectType, setSubjectType] = useState(filters.subject_type ?? '');
    const [search, setSearch] = useState(filters.search ?? '');

    const applyFilters = (next: Partial<AuditLogsProps['filters']>) => {
        const params = {
            action: next.action ?? action,
            subject_type: next.subject_type ?? subjectType,
            search: next.search ?? search,
        };
        const cleaned = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== ''));
        router.get(route('admin.audit-logs.index'), cleaned, { preserveState: true, replace: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Audit Log Aktivitas" />
            <div className="flex flex-1 flex-col gap-5 p-4 sm:p-6">
                <div>
                    <h1 className="flex items-center gap-2 text-lg font-bold">
                        <History className="h-5 w-5 text-[#1a6b3c]" /> Audit Log Aktivitas Sistem
                    </h1>
                    <p className="text-xs text-muted-foreground">
                        Rekam jejak permanen perubahan data aset, aspirasi, pengguna, dan konfigurasi ({logs.total} log).
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <select
                        value={action}
                        onChange={(e) => {
                            setAction(e.target.value);
                            applyFilters({ action: e.target.value });
                        }}
                        className="rounded-lg border bg-card px-3 py-2 text-sm"
                    >
                        <option value="">Semua Aksi</option>
                        {actions.map((a) => (
                            <option key={a} value={a}>
                                {a}
                            </option>
                        ))}
                    </select>

                    <select
                        value={subjectType}
                        onChange={(e) => {
                            setSubjectType(e.target.value);
                            applyFilters({ subject_type: e.target.value });
                        }}
                        className="rounded-lg border bg-card px-3 py-2 text-sm"
                    >
                        <option value="">Semua Objek</option>
                        {subjects.map((s) => (
                            <option key={s} value={s}>
                                {s}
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
                        <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari deskripsi log..."
                            className="w-full rounded-lg border bg-card py-2 pr-3 pl-9 text-sm"
                        />
                    </form>
                </div>

                <div className="overflow-hidden rounded-xl border bg-card">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-sm">
                            <thead>
                                <tr className="border-b bg-[#e8f5ee] text-left text-xs font-semibold text-[#1a6b3c]">
                                    <th className="px-4 py-3">Waktu</th>
                                    <th className="px-4 py-3">Petugas</th>
                                    <th className="px-4 py-3">Aksi</th>
                                    <th className="px-4 py-3">Deskripsi &amp; Detail</th>
                                    <th className="px-4 py-3">IP</th>
                                </tr>
                            </thead>
                            <tbody>
                                {logs.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-4 py-10 text-center text-xs text-muted-foreground">
                                            Belum ada catatan aktivitas.
                                        </td>
                                    </tr>
                                ) : (
                                    logs.data.map((log) => (
                                        <tr key={log.id} className="border-b last:border-0 hover:bg-muted/30">
                                            <td className="px-4 py-2.5 text-xs whitespace-nowrap text-muted-foreground">
                                                {new Date(log.created_at).toLocaleString('id-ID')}
                                            </td>
                                            <td className="px-4 py-2.5 text-xs">
                                                <div className="font-medium">{log.user?.name ?? 'Sistem'}</div>
                                                {log.user?.role && <div className="text-[11px] text-muted-foreground">{log.user.role}</div>}
                                            </td>
                                            <td className="px-4 py-2.5">
                                                <span className="rounded bg-[#e8f5ee] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1a6b3c]">
                                                    {log.action}
                                                </span>
                                            </td>
                                            <td className="px-4 py-2.5 text-xs">
                                                <div className="font-medium text-foreground">{log.description}</div>
                                                {log.properties && (
                                                    <pre className="mt-1 max-w-md overflow-x-auto rounded bg-muted/50 p-1.5 font-mono text-[10px] text-muted-foreground">
                                                        {JSON.stringify(log.properties)}
                                                    </pre>
                                                )}
                                            </td>
                                            <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">{log.ip_address ?? '—'}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {logs.last_page > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-xs text-muted-foreground">
                            <div>
                                Menampilkan {logs.from}–{logs.to} dari {logs.total}
                            </div>
                            <div className="flex flex-wrap gap-1">
                                {logs.links.map((link, idx) =>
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
        </AppLayout>
    );
}
