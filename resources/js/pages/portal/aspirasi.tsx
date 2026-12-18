import EvidencePreviewModal from '@/components/sibkat/evidence-preview-modal';
import MapPicker from '@/components/sibkat/map-picker';
import PortalLayout from '@/layouts/portal-layout';
import { type SharedData } from '@/types';
import { type AspirasiItem, type KecamatanWithDesas, type PaginatedData } from '@/types/sibkat';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import {
    Calendar,
    Check,
    Clock,
    Copy,
    ExternalLink,
    Eye,
    FileText,
    History,
    Image as ImageIcon,
    Info,
    MapPin,
    Megaphone,
    RefreshCw,
    Search,
    Send,
    ShieldCheck,
    Tag,
    Ticket,
    Upload,
    X,
} from 'lucide-react';
import { type FormEvent, useMemo, useRef, useState } from 'react';

interface AspirasiProps {
    kecamatans: KecamatanWithDesas[];
    aspirasis: PaginatedData<AspirasiItem>;
    filters: {
        status?: string;
        search?: string;
    };
    jenisList: string[];
    statusList: string[];
    captcha: {
        image: string;
        question_hint: string;
    };
}

export default function Aspirasi({ kecamatans, aspirasis, filters, jenisList, statusList, captcha }: AspirasiProps) {
    const { flash } = usePage<SharedData>().props;
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [fileError, setFileError] = useState<string | null>(null);
    const [captchaImage, setCaptchaImage] = useState(captcha.image);
    const [refreshingCaptcha, setRefreshingCaptcha] = useState(false);

    const [statusFilter, setStatusFilter] = useState(filters.status ?? '');
    const [searchFilter, setSearchFilter] = useState(filters.search ?? '');
    const [timelineItem, setTimelineItem] = useState<AspirasiItem | null>(null);
    const [lightbox, setLightbox] = useState<{ url: string; title: string } | null>(null);
    const [copiedTicket, setCopiedTicket] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm<{
        nama: string;
        kontak: string;
        kecamatan_id: string;
        desa_id: string;
        jenis: string;
        judul: string;
        detail: string;
        latitude: string;
        longitude: string;
        evidence: File | null;
        captcha: string;
    }>({
        nama: '',
        kontak: '',
        kecamatan_id: '',
        desa_id: '',
        jenis: '',
        judul: '',
        detail: '',
        latitude: '',
        longitude: '',
        evidence: null,
        captcha: '',
    });

    const selectedKec = useMemo(() => kecamatans.find((k) => String(k.id) === data.kecamatan_id), [kecamatans, data.kecamatan_id]);
    const availableDesas = selectedKec?.desas ?? [];

    const refreshCaptcha = async () => {
        setRefreshingCaptcha(true);
        try {
            const response = await fetch(route('portal.aspirasi.captcha'));
            const next = await response.json();
            if (next.image) {
                setCaptchaImage(next.image);
                setData('captcha', '');
            }
        } finally {
            setRefreshingCaptcha(false);
        }
    };

    const handleFileChange = (file: File | null) => {
        setFileError(null);

        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            setPreviewUrl(null);
        }

        if (file && file.size > 2 * 1024 * 1024) {
            setFileError('Ukuran file melebihi batas maksimal 2 MB. Jika memiliki beberapa gambar, silakan satukan ke dalam satu file PDF.');
            setData('evidence', null);
            if (fileInputRef.current) fileInputRef.current.value = '';
            return;
        }

        setData('evidence', file);
        if (file && file.type.startsWith('image/')) {
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post(route('portal.aspirasi.store'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset();
                if (previewUrl) URL.revokeObjectURL(previewUrl);
                setPreviewUrl(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
                refreshCaptcha();
            },
            onError: () => {
                refreshCaptcha();
            },
        });
    };

    const applyHistoryFilter = (next: Partial<AspirasiProps['filters']>) => {
        const params = {
            status: next.status ?? statusFilter,
            search: next.search ?? searchFilter,
        };
        const cleaned = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== ''));
        router.get(route('portal.aspirasi.index'), cleaned, { preserveState: true, preserveScroll: true, replace: true });
    };

    const statusBadgeClass = (status: string) => {
        if (status === 'Done') return 'bg-[#e8f5ee] text-[#1a6b3c]';
        if (status === 'Process') return 'bg-[#e8f0ff] text-[#2547b5]';
        return 'bg-[#fdf4e0] text-[#c8930a]';
    };

    const isImageUrl = (url: string) => /\.(jpg|jpeg|png|webp|gif)$/i.test(url);

    return (
        <PortalLayout title="Aspirasi & Laporan Masyarakat" activeNav="aspirasi">
            <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-8">
                {/* Header */}
                <div>
                    <h1 className="flex items-center gap-2 text-xl font-bold text-[#1a1a1a]">
                        <Megaphone className="h-5 w-5 text-[#c8930a]" /> Ajukan Aspirasi / Laporan Masalah Aset
                    </h1>
                    <p className="mt-1 text-sm text-[#666]">
                        Sampaikan aspirasi atau laporkan kondisi aset daerah lengkap dengan titik lokasi dan bukti foto/dokumen.
                    </p>
                </div>

                {/* Ticket Confirmation Banner */}
                {flash?.ticket_code && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1a6b3c]/35 bg-[#e8f5ee] px-5 py-4 text-[#14532d] shadow-xs">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1a6b3c] text-white">
                                <Ticket className="h-5 w-5" />
                            </div>
                            <div>
                                <div className="text-xs font-medium">Aspirasi Anda berhasil tercatat! Nomor Tiket:</div>
                                <div className="font-mono text-lg font-bold tracking-wider">{flash.ticket_code}</div>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                navigator.clipboard?.writeText(flash.ticket_code ?? '');
                                setCopiedTicket(true);
                                setTimeout(() => setCopiedTicket(false), 2000);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a6b3c] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2d9e5f]"
                        >
                            {copiedTicket ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                            {copiedTicket ? 'Tersalin!' : 'Salin Nomor Tiket'}
                        </button>
                    </div>
                )}

                {/* Form Section (Top) */}
                <section className="rounded-xl border border-[#d8e4da] bg-white p-6 shadow-xs">
                    <h2 className="mb-4 text-base font-semibold text-[#1a1a1a]">Formulir Aspirasi Masyarakat</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-[#444]">Nama Lengkap *</label>
                                <input
                                    type="text"
                                    value={data.nama}
                                    onChange={(e) => setData('nama', e.target.value)}
                                    required
                                    placeholder="Masukkan nama Anda"
                                    className="w-full rounded-lg border border-[#d8e4da] px-3 py-2 text-sm focus:border-[#1a6b3c] focus:outline-none"
                                />
                                {errors.nama && <p className="mt-1 text-xs text-[#c0392b]">{errors.nama}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-[#444]">Email / No. HP *</label>
                                <input
                                    type="text"
                                    value={data.kontak}
                                    onChange={(e) => setData('kontak', e.target.value)}
                                    required
                                    placeholder="email@contoh.com (untuk notifikasi) atau 0812xxxx"
                                    className="w-full rounded-lg border border-[#d8e4da] px-3 py-2 text-sm focus:border-[#1a6b3c] focus:outline-none"
                                />
                                {errors.kontak && <p className="mt-1 text-xs text-[#c0392b]">{errors.kontak}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-[#444]">Kecamatan *</label>
                                <select
                                    value={data.kecamatan_id}
                                    onChange={(e) => {
                                        setData('kecamatan_id', e.target.value);
                                        setData('desa_id', '');
                                    }}
                                    required
                                    className="w-full rounded-lg border border-[#d8e4da] bg-white px-3 py-2 text-sm focus:border-[#1a6b3c] focus:outline-none"
                                >
                                    <option value="">Pilih Kecamatan</option>
                                    {kecamatans.map((k) => (
                                        <option key={k.id} value={k.id}>
                                            {k.nama}
                                        </option>
                                    ))}
                                </select>
                                {errors.kecamatan_id && <p className="mt-1 text-xs text-[#c0392b]">{errors.kecamatan_id}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-[#444]">Desa / Kelurahan *</label>
                                <select
                                    value={data.desa_id}
                                    onChange={(e) => setData('desa_id', e.target.value)}
                                    required
                                    disabled={!data.kecamatan_id}
                                    className="w-full rounded-lg border border-[#d8e4da] bg-white px-3 py-2 text-sm disabled:bg-[#f5f7f5] focus:border-[#1a6b3c] focus:outline-none"
                                >
                                    <option value="">Pilih Desa/Kelurahan</option>
                                    {availableDesas.map((d) => (
                                        <option key={d.id} value={d.id}>
                                            {d.tipe} {d.nama}
                                        </option>
                                    ))}
                                </select>
                                {errors.desa_id && <p className="mt-1 text-xs text-[#c0392b]">{errors.desa_id}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-[#444]">Jenis Aspirasi *</label>
                                <select
                                    value={data.jenis}
                                    onChange={(e) => setData('jenis', e.target.value)}
                                    required
                                    className="w-full rounded-lg border border-[#d8e4da] bg-white px-3 py-2 text-sm focus:border-[#1a6b3c] focus:outline-none"
                                >
                                    <option value="">Pilih Jenis</option>
                                    {jenisList.map((j) => (
                                        <option key={j} value={j}>
                                            {j}
                                        </option>
                                    ))}
                                </select>
                                {errors.jenis && <p className="mt-1 text-xs text-[#c0392b]">{errors.jenis}</p>}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-[#444]">Judul Aspirasi *</label>
                                <input
                                    type="text"
                                    value={data.judul}
                                    onChange={(e) => setData('judul', e.target.value)}
                                    required
                                    placeholder="Contoh: Perbaikan Jalan Desa"
                                    className="w-full rounded-lg border border-[#d8e4da] px-3 py-2 text-sm focus:border-[#1a6b3c] focus:outline-none"
                                />
                                {errors.judul && <p className="mt-1 text-xs text-[#c0392b]">{errors.judul}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-[#444]">Detail Aspirasi *</label>
                            <textarea
                                rows={3}
                                value={data.detail}
                                onChange={(e) => setData('detail', e.target.value)}
                                required
                                placeholder="Jelaskan detail aspirasi atau masalah aset yang ingin disampaikan..."
                                className="w-full rounded-lg border border-[#d8e4da] px-3 py-2 text-sm focus:border-[#1a6b3c] focus:outline-none"
                            />
                            {errors.detail && <p className="mt-1 text-xs text-[#c0392b]">{errors.detail}</p>}
                        </div>

                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                            {/* Location Picker */}
                            <div className="rounded-lg border border-[#d8e4da] bg-[#f8fbf9] p-3.5">
                                <div className="mb-2 text-xs font-semibold text-[#1a6b3c]">Titik Lokasi (Opsional)</div>
                                <MapPicker
                                    latitude={data.latitude}
                                    longitude={data.longitude}
                                    centerLat={selectedKec?.latitude}
                                    centerLng={selectedKec?.longitude}
                                    onChange={(lat, lng) => {
                                        setData('latitude', lat);
                                        setData('longitude', lng);
                                    }}
                                    heightClass="h-44"
                                />
                                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                                    <div>
                                        <label className="mb-1 block text-[11px] font-medium text-[#555]">Latitude</label>
                                        <input
                                            type="text"
                                            value={data.latitude}
                                            onChange={(e) => setData('latitude', e.target.value)}
                                            placeholder="-6.821200"
                                            className="w-full rounded-md border border-[#d8e4da] bg-white px-2.5 py-1.5 text-xs focus:border-[#1a6b3c] focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-[11px] font-medium text-[#555]">Longitude</label>
                                        <input
                                            type="text"
                                            value={data.longitude}
                                            onChange={(e) => setData('longitude', e.target.value)}
                                            placeholder="107.140000"
                                            className="w-full rounded-md border border-[#d8e4da] bg-white px-2.5 py-1.5 text-xs focus:border-[#1a6b3c] focus:outline-none"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Evidence + CAPTCHA */}
                            <div className="flex flex-col justify-between gap-4">
                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-[#444]">
                                        Bukti Foto / Dokumen (Opsional, maks. 2 MB · PDF / PNG / JPG)
                                    </label>
                                    <div className="flex items-center gap-3 rounded-lg border border-dashed border-[#1a6b3c]/40 bg-[#f8fbf9] p-3">
                                        <Upload className="h-5 w-5 shrink-0 text-[#1a6b3c]" />
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                                            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                                            className="w-full text-xs text-[#444] file:mr-3 file:rounded-md file:border-0 file:bg-[#e8f5ee] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#1a6b3c] hover:file:bg-[#d7eee1]"
                                        />
                                    </div>
                                    <p className="mt-1.5 flex items-start gap-1.5 text-[11px] text-[#555]">
                                        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#c8930a]" />
                                        <span>
                                            Format yang didukung: <b>PDF, PNG, atau JPG</b> (maks. <b>2 MB</b>). Apabila memiliki lebih dari satu
                                            gambar, mohon satukan terlebih dahulu ke dalam satu file <b>PDF</b>.
                                        </span>
                                    </p>
                                    {previewUrl && (
                                        <img
                                            src={previewUrl}
                                            alt="Pratinjau bukti"
                                            className="mt-2 h-24 w-auto rounded-lg border border-[#d8e4da] object-cover"
                                        />
                                    )}
                                    {(fileError || errors.evidence) && (
                                        <p className="mt-1 text-xs font-medium text-[#c0392b]">{fileError ?? errors.evidence}</p>
                                    )}
                                </div>

                                {/* Anti-Spam CAPTCHA */}
                                <div className="rounded-lg border border-[#d8e4da] bg-[#f8fbf9] p-3.5">
                                    <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#1a6b3c]">
                                        <ShieldCheck className="h-4 w-4" /> Verifikasi Anti-Spam (CAPTCHA) *
                                    </label>
                                    <div className="flex flex-wrap items-center gap-3">
                                        <img
                                            src={captchaImage}
                                            alt="CAPTCHA"
                                            className="h-11 rounded-lg border border-[#d8e4da] bg-[#e8f5ee]"
                                        />
                                        <button
                                            type="button"
                                            onClick={refreshCaptcha}
                                            disabled={refreshingCaptcha}
                                            title="Muat ulang CAPTCHA"
                                            className="inline-flex items-center gap-1 rounded-lg border border-[#d8e4da] bg-white px-2.5 py-2 text-xs font-medium text-[#444] hover:bg-[#e8f5ee]"
                                        >
                                            <RefreshCw className={`h-3.5 w-3.5 ${refreshingCaptcha ? 'animate-spin' : ''}`} />
                                            Ulang
                                        </button>
                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            value={data.captcha}
                                            onChange={(e) => setData('captcha', e.target.value)}
                                            required
                                            placeholder="Hasil..."
                                            className="w-28 rounded-lg border border-[#d8e4da] bg-white px-3 py-2 text-sm font-semibold focus:border-[#1a6b3c] focus:outline-none"
                                        />
                                    </div>
                                    <p className="mt-1.5 text-[11px] text-[#666]">{captcha.question_hint}</p>
                                    {errors.captcha && <p className="mt-1 text-xs font-medium text-[#c0392b]">{errors.captcha}</p>}
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1a6b3c] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2d9e5f] disabled:opacity-60"
                                >
                                    <Send className="h-4 w-4" />
                                    {processing ? 'Mengirim...' : 'Kirim Aspirasi'}
                                </button>
                            </div>
                        </div>
                    </form>
                </section>

                {/* History Section (Bottom: Multi-column Card Grid + Pagination) */}
                <section className="space-y-4">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="flex items-center gap-2 text-lg font-bold text-[#1a1a1a]">
                                <History className="h-5 w-5 text-[#1a6b3c]" /> Riwayat Aspirasi &amp; Tindak Lanjut ({aspirasis.total})
                            </h2>
                            <p className="text-xs text-[#666]">Pantau perkembangan tindak lanjut setiap aspirasi masyarakat secara transparan.</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <select
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    applyHistoryFilter({ status: e.target.value });
                                }}
                                className="rounded-lg border border-[#d8e4da] bg-white px-3 py-2 text-xs text-[#1a1a1a] focus:border-[#1a6b3c] focus:outline-none"
                            >
                                <option value="">Semua Status</option>
                                {statusList.map((s) => (
                                    <option key={s} value={s}>
                                        {s}
                                    </option>
                                ))}
                            </select>

                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    applyHistoryFilter({ search: searchFilter });
                                }}
                                className="relative"
                            >
                                <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-[#888]" />
                                <input
                                    type="text"
                                    value={searchFilter}
                                    onChange={(e) => setSearchFilter(e.target.value)}
                                    placeholder="Cari nomor tiket / judul..."
                                    className="w-56 rounded-lg border border-[#d8e4da] bg-white py-2 pr-3 pl-8 text-xs focus:border-[#1a6b3c] focus:outline-none"
                                />
                            </form>
                        </div>
                    </div>

                    {aspirasis.data.length === 0 ? (
                        <div className="rounded-xl border border-[#d8e4da] bg-white py-12 text-center text-sm text-[#777]">
                            Belum ada aspirasi yang sesuai filter.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {aspirasis.data.map((a) => (
                                <article
                                    key={a.id}
                                    className="flex flex-col justify-between rounded-xl border border-[#d8e4da] bg-white p-4 shadow-2xs transition hover:border-[#1a6b3c]/40"
                                >
                                    <div>
                                        <div className="mb-2 flex items-start justify-between gap-2">
                                            <div>
                                                {a.ticket_code && (
                                                    <span className="mb-1 inline-flex items-center gap-1 rounded bg-[#f4faf6] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#1a6b3c]">
                                                        <Ticket className="h-2.5 w-2.5" /> {a.ticket_code}
                                                    </span>
                                                )}
                                                <h3 className="line-clamp-2 text-sm font-semibold text-[#1a1a1a]">{a.judul}</h3>
                                            </div>
                                            <span
                                                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusBadgeClass(a.status)}`}
                                            >
                                                {a.status}
                                            </span>
                                        </div>

                                        <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#777]">
                                            <span className="inline-flex items-center gap-1">
                                                <Calendar className="h-3 w-3" /> {new Date(a.created_at).toLocaleDateString('id-ID')}
                                            </span>
                                            <span className="inline-flex items-center gap-1 text-[#555]">
                                                <MapPin className="h-3 w-3 text-[#1a6b3c]" /> {a.kecamatan?.nama}, {a.desa?.nama}
                                            </span>
                                        </div>

                                        <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px]">
                                            <span className="inline-flex items-center gap-1 rounded bg-[#e8f5ee] px-1.5 py-0.5 font-medium text-[#1a6b3c]">
                                                <Tag className="h-3 w-3" /> {a.jenis}
                                            </span>
                                        </div>

                                        <p className="line-clamp-3 text-xs leading-relaxed text-[#444]">{a.detail}</p>

                                        {a.evidence_url && (
                                            <div className="mt-2.5 space-y-1.5">
                                                {isImageUrl(a.evidence_url) && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setLightbox({ url: a.evidence_url as string, title: `Bukti: ${a.judul}` })}
                                                        className="block w-full overflow-hidden rounded-lg border border-[#d8e4da]"
                                                    >
                                                        <img
                                                            src={a.evidence_url}
                                                            alt={`Bukti ${a.judul}`}
                                                            className="h-28 w-full object-cover transition hover:scale-[1.02]"
                                                        />
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => setLightbox({ url: a.evidence_url as string, title: `Bukti: ${a.judul}` })}
                                                    className="inline-flex items-center gap-1.5 rounded-md border border-[#1a6b3c]/25 bg-[#f8fbf9] px-2.5 py-1 text-[11px] font-semibold text-[#1a6b3c] hover:bg-[#e8f5ee]"
                                                >
                                                    {isImageUrl(a.evidence_url) ? (
                                                        <ImageIcon className="h-3.5 w-3.5" />
                                                    ) : (
                                                        <FileText className="h-3.5 w-3.5" />
                                                    )}
                                                    <Eye className="h-3 w-3" /> Lihat Bukti {isImageUrl(a.evidence_url) ? 'Foto' : 'PDF'}
                                                </button>
                                            </div>
                                        )}

                                        {a.catatan_admin && (
                                            <div className="mt-2.5 rounded-md border-l-3 border-[#1a6b3c] bg-[#f4faf6] px-2.5 py-1.5 text-[11px] text-[#2d5a3f]">
                                                <span className="font-semibold">Tanggapan Terbaru: </span>
                                                <span className="line-clamp-2">{a.catatan_admin}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-3 flex items-center justify-between border-t border-[#eef3ef] pt-3">
                                        {a.latitude != null && a.longitude != null ? (
                                            <a
                                                href={`https://www.google.com/maps?q=${a.latitude},${a.longitude}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2547b5] hover:underline"
                                            >
                                                <ExternalLink className="h-3 w-3" /> Peta
                                            </a>
                                        ) : (
                                            <span className="text-[11px] text-[#999]">Tanpa titik GPS</span>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => setTimelineItem(a)}
                                            className="inline-flex items-center gap-1 rounded-md bg-[#e8f5ee] px-2.5 py-1 text-[11px] font-semibold text-[#1a6b3c] hover:bg-[#d7eee1]"
                                        >
                                            <Clock className="h-3 w-3" />
                                            Riwayat Tindak Lanjut ({a.histories?.length ?? 0})
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}

                    {/* Pagination */}
                    {aspirasis.last_page > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d8e4da] bg-white px-4 py-3 text-xs text-[#666]">
                            <div>
                                Menampilkan {aspirasis.from}–{aspirasis.to} dari {aspirasis.total} aspirasi
                            </div>
                            <div className="flex flex-wrap gap-1">
                                {aspirasis.links.map((link, idx) =>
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
                </section>
            </div>

            {/* Public Follow-Up History Timeline Modal */}
            {timelineItem && (
                <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
                        <div className="mb-3 flex items-start justify-between gap-3">
                            <div>
                                <h3 className="text-base font-bold text-[#1a1a1a]">Riwayat Tindak Lanjut</h3>
                                <p className="text-xs text-[#666]">{timelineItem.judul}</p>
                            </div>
                            <button type="button" onClick={() => setTimelineItem(null)} className="rounded p-1 hover:bg-[#f5f7f5]">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {timelineItem.evidence_url && (
                            <div className="mb-4 rounded-lg border border-[#d8e4da] bg-[#f8fbf9] p-3">
                                <div className="mb-1.5 text-[11px] font-semibold text-[#1a6b3c]">Bukti Lampiran Aspirasi</div>
                                {isImageUrl(timelineItem.evidence_url) && (
                                    <a href={timelineItem.evidence_url} target="_blank" rel="noreferrer" className="mb-2 block">
                                        <img
                                            src={timelineItem.evidence_url}
                                            alt={`Bukti ${timelineItem.judul}`}
                                            className="max-h-48 w-full rounded-md border border-[#d8e4da] object-cover"
                                        />
                                    </a>
                                )}
                                <a
                                    href={timelineItem.evidence_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1a6b3c] hover:underline"
                                >
                                    <Eye className="h-3.5 w-3.5" /> Buka Bukti di Tab Baru
                                </a>
                            </div>
                        )}

                        {!timelineItem.histories || timelineItem.histories.length === 0 ? (
                            <div className="rounded-lg border border-[#d8e4da] bg-[#f8fbf9] p-4 text-center text-xs text-[#666]">
                                Belum ada catatan riwayat tindak lanjut. Status saat ini: <b>{timelineItem.status}</b>.
                            </div>
                        ) : (
                            <ol className="relative ml-2 space-y-4 border-l-2 border-[#d8e4da] pl-4">
                                {timelineItem.histories.map((h) => (
                                    <li key={h.id} className="relative">
                                        <span className="absolute -left-[23px] top-1 h-3 w-3 rounded-full border-2 border-white bg-[#1a6b3c]" />
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusBadgeClass(h.status_baru)}`}
                                            >
                                                {h.status_lama ? `${h.status_lama} → ${h.status_baru}` : h.status_baru}
                                            </span>
                                            <span className="text-[11px] text-[#777]">
                                                {new Date(h.created_at).toLocaleString('id-ID')}
                                            </span>
                                        </div>
                                        {h.user?.name && <div className="mt-0.5 text-[11px] font-medium text-[#555]">Petugas: {h.user.name}</div>}
                                        {h.catatan && <p className="mt-1 text-xs leading-relaxed text-[#333]">{h.catatan}</p>}
                                    </li>
                                ))}
                            </ol>
                        )}
                    </div>
                </div>
            )}
            <EvidencePreviewModal url={lightbox?.url ?? null} title={lightbox?.title} onClose={() => setLightbox(null)} />
        </PortalLayout>
    );
}
