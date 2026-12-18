import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { FileCode2, Mail, Save, Send, Server } from 'lucide-react';
import { type FormEvent, useState } from 'react';

interface MailSettingsData {
    mailer: 'smtp' | 'log';
    host: string;
    port: number;
    username: string;
    has_password: boolean;
    encryption: string;
    from_address: string;
    from_name: string;
    notify_on_aspirasi_created: boolean;
    notify_on_aspirasi_updated: boolean;
}

interface MailTemplateRow {
    id: number;
    slug: string;
    name: string;
    subject: string;
    body: string;
    is_active: boolean;
}

interface MailSettingsProps {
    settings: MailSettingsData;
    templates: MailTemplateRow[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Pengaturan Email', href: '/admin/mail-settings' },
];

const PLACEHOLDERS = ['{{nama}}', '{{judul}}', '{{jenis}}', '{{wilayah}}', '{{status}}', '{{catatan}}'];

export default function AdminMailSettingsIndex({ settings, templates }: MailSettingsProps) {
    const { flash } = usePage<SharedData>().props;
    const [activeTab, setActiveTab] = useState<'smtp' | 'templates' | 'test'>('smtp');

    // SMTP Form
    const smtpForm = useForm({
        mailer: settings.mailer,
        host: settings.host,
        port: String(settings.port),
        username: settings.username,
        password: '',
        encryption: settings.encryption,
        from_address: settings.from_address,
        from_name: settings.from_name,
        notify_on_aspirasi_created: settings.notify_on_aspirasi_created,
        notify_on_aspirasi_updated: settings.notify_on_aspirasi_updated,
    });

    const handleSaveSmtp = (e: FormEvent) => {
        e.preventDefault();
        smtpForm.put(route('admin.mail-settings.smtp'), {
            preserveScroll: true,
            onSuccess: () => smtpForm.setData('password', ''),
        });
    };

    // Template Editing State
    const [templateDrafts, setTemplateDrafts] = useState<Record<number, { subject: string; body: string; is_active: boolean }>>(() =>
        Object.fromEntries(templates.map((t) => [t.id, { subject: t.subject, body: t.body, is_active: t.is_active }])),
    );
    const [savingTemplateId, setSavingTemplateId] = useState<number | null>(null);

    const handleSaveTemplate = (templateId: number) => {
        setSavingTemplateId(templateId);
        router.put(route('admin.mail-settings.templates.update', templateId), templateDrafts[templateId], {
            preserveScroll: true,
            onFinish: () => setSavingTemplateId(null),
        });
    };

    // Test Mail Form
    const testForm = useForm({
        recipient_email: '',
    });

    const handleSendTest = (e: FormEvent) => {
        e.preventDefault();
        testForm.post(route('admin.mail-settings.test'), {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Pengaturan Email & SMTP" />
            <div className="flex flex-1 flex-col gap-5 p-4 sm:p-6">
                <div>
                    <h1 className="flex items-center gap-2 text-lg font-bold">
                        <Mail className="h-5 w-5 text-[#1a6b3c]" /> Pengaturan Email, SMTP &amp; Template
                    </h1>
                    <p className="text-xs text-muted-foreground">
                        Kelola konfigurasi SMTP, template notifikasi aspirasi otomatis, dan uji pengiriman email.
                    </p>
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

                {/* Tabs */}
                <div className="flex flex-wrap gap-2 border-b pb-2">
                    <button
                        type="button"
                        onClick={() => setActiveTab('smtp')}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                            activeTab === 'smtp' ? 'bg-[#1a6b3c] text-white' : 'border bg-card hover:bg-muted'
                        }`}
                    >
                        <Server className="h-3.5 w-3.5" /> Pengaturan SMTP
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('templates')}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                            activeTab === 'templates' ? 'bg-[#1a6b3c] text-white' : 'border bg-card hover:bg-muted'
                        }`}
                    >
                        <FileCode2 className="h-3.5 w-3.5" /> Template Email ({templates.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('test')}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                            activeTab === 'test' ? 'bg-[#1a6b3c] text-white' : 'border bg-card hover:bg-muted'
                        }`}
                    >
                        <Send className="h-3.5 w-3.5" /> Uji Coba Email
                    </button>
                </div>

                {/* Tab 1: SMTP Settings */}
                {activeTab === 'smtp' && (
                    <form onSubmit={handleSaveSmtp} className="max-w-3xl space-y-4 rounded-xl border bg-card p-6">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-medium">Mailer Driver *</label>
                                <select
                                    value={smtpForm.data.mailer}
                                    onChange={(e) => smtpForm.setData('mailer', e.target.value as 'smtp' | 'log')}
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                >
                                    <option value="smtp">SMTP</option>
                                    <option value="log">Log (Pengembangan Lokal)</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium">Enkripsi</label>
                                <select
                                    value={smtpForm.data.encryption}
                                    onChange={(e) => smtpForm.setData('encryption', e.target.value)}
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                >
                                    <option value="tls">TLS (STARTTLS)</option>
                                    <option value="ssl">SSL</option>
                                    <option value="">Tanpa Enkripsi (Mailpit / Lokal)</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium">SMTP Host</label>
                                <input
                                    type="text"
                                    value={smtpForm.data.host}
                                    onChange={(e) => smtpForm.setData('host', e.target.value)}
                                    placeholder="smtp.gmail.com atau 127.0.0.1"
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium">SMTP Port *</label>
                                <input
                                    type="number"
                                    value={smtpForm.data.port}
                                    onChange={(e) => smtpForm.setData('port', e.target.value)}
                                    placeholder="587 / 465 / 1025"
                                    required
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium">SMTP Username</label>
                                <input
                                    type="text"
                                    value={smtpForm.data.username}
                                    onChange={(e) => smtpForm.setData('username', e.target.value)}
                                    placeholder="user@domain.go.id"
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium">
                                    SMTP Password {settings.has_password ? '(tersimpan, kosongkan jika tidak diubah)' : ''}
                                </label>
                                <input
                                    type="password"
                                    value={smtpForm.data.password}
                                    onChange={(e) => smtpForm.setData('password', e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium">Email Pengirim (From Address) *</label>
                                <input
                                    type="email"
                                    value={smtpForm.data.from_address}
                                    onChange={(e) => smtpForm.setData('from_address', e.target.value)}
                                    required
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                />
                                {smtpForm.errors.from_address && (
                                    <p className="mt-1 text-xs text-destructive">{smtpForm.errors.from_address}</p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium">Nama Pengirim (From Name) *</label>
                                <input
                                    type="text"
                                    value={smtpForm.data.from_name}
                                    onChange={(e) => smtpForm.setData('from_name', e.target.value)}
                                    required
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                />
                            </div>
                        </div>

                        <div className="space-y-2 rounded-lg border bg-muted/30 p-3.5 text-xs">
                            <div className="font-semibold text-foreground">Notifikasi Otomatis Aspirasi</div>
                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={smtpForm.data.notify_on_aspirasi_created}
                                    onChange={(e) => smtpForm.setData('notify_on_aspirasi_created', e.target.checked)}
                                />
                                Kirim email konfirmasi otomatis saat masyarakat mengirim aspirasi (jika kontak berupa email)
                            </label>
                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={smtpForm.data.notify_on_aspirasi_updated}
                                    onChange={(e) => smtpForm.setData('notify_on_aspirasi_updated', e.target.checked)}
                                />
                                Kirim email notifikasi otomatis saat admin memperbarui status tindak lanjut aspirasi
                            </label>
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={smtpForm.processing}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a6b3c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2d9e5f] disabled:opacity-60"
                            >
                                <Save className="h-4 w-4" /> {smtpForm.processing ? 'Menyimpan...' : 'Simpan Pengaturan SMTP'}
                            </button>
                        </div>
                    </form>
                )}

                {/* Tab 2: Mail Templates */}
                {activeTab === 'templates' && (
                    <div className="space-y-5">
                        <div className="rounded-lg border border-[#1a6b3c]/25 bg-[#e8f5ee] p-3 text-xs text-[#1a6b3c]">
                            <span className="font-semibold">Variabel Placeholder yang Tersedia: </span>
                            <span className="inline-flex flex-wrap gap-1.5">
                                {PLACEHOLDERS.map((p) => (
                                    <code key={p} className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold">
                                        {p}
                                    </code>
                                ))}
                            </span>
                        </div>

                        {templates.map((tpl) => {
                            const draft = templateDrafts[tpl.id];
                            return (
                                <div key={tpl.id} className="space-y-3 rounded-xl border bg-card p-5">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <h2 className="text-sm font-bold">{tpl.name}</h2>
                                            <div className="font-mono text-[11px] text-muted-foreground">slug: {tpl.slug}</div>
                                        </div>
                                        <label className="inline-flex items-center gap-2 text-xs font-medium">
                                            <input
                                                type="checkbox"
                                                checked={draft.is_active}
                                                onChange={(e) =>
                                                    setTemplateDrafts({
                                                        ...templateDrafts,
                                                        [tpl.id]: { ...draft, is_active: e.target.checked },
                                                    })
                                                }
                                            />
                                            Aktif
                                        </label>
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-medium">Subject Email</label>
                                        <input
                                            type="text"
                                            value={draft.subject}
                                            onChange={(e) =>
                                                setTemplateDrafts({
                                                    ...templateDrafts,
                                                    [tpl.id]: { ...draft, subject: e.target.value },
                                                })
                                            }
                                            className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-medium">Isi Pesan (Body)</label>
                                        <textarea
                                            rows={6}
                                            value={draft.body}
                                            onChange={(e) =>
                                                setTemplateDrafts({
                                                    ...templateDrafts,
                                                    [tpl.id]: { ...draft, body: e.target.value },
                                                })
                                            }
                                            className="w-full rounded-lg border bg-background px-3 py-2 font-mono text-xs"
                                        />
                                    </div>

                                    <div className="flex justify-end">
                                        <button
                                            type="button"
                                            disabled={savingTemplateId === tpl.id}
                                            onClick={() => handleSaveTemplate(tpl.id)}
                                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a6b3c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2d9e5f] disabled:opacity-60"
                                        >
                                            <Save className="h-3.5 w-3.5" />
                                            {savingTemplateId === tpl.id ? 'Menyimpan...' : 'Simpan Template'}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Tab 3: Send Test Mail */}
                {activeTab === 'test' && (
                    <form onSubmit={handleSendTest} className="max-w-lg space-y-4 rounded-xl border bg-card p-6">
                        <div>
                            <h2 className="text-sm font-bold">Kirim Email Uji Coba</h2>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Pastikan konfigurasi SMTP sudah disimpan terlebih dahulu sebelum menguji pengiriman email.
                            </p>
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-medium">Alamat Email Tujuan *</label>
                            <input
                                type="email"
                                required
                                value={testForm.data.recipient_email}
                                onChange={(e) => testForm.setData('recipient_email', e.target.value)}
                                placeholder="tujuan@contoh.com"
                                className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                            />
                            {testForm.errors.recipient_email && (
                                <p className="mt-1 text-xs text-destructive">{testForm.errors.recipient_email}</p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={testForm.processing}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a6b3c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2d9e5f] disabled:opacity-60"
                        >
                            <Send className="h-4 w-4" />
                            {testForm.processing ? 'Mengirim...' : 'Kirim Email Uji Coba'}
                        </button>
                    </form>
                )}
            </div>
        </AppLayout>
    );
}
