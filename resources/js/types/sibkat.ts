export interface KecamatanSummary {
    id: number;
    kode: string;
    nama: string;
    latitude: number;
    longitude: number;
    desas_count: number;
    asets_count: number;
    total_nilai: number;
    total_nilai_miliar: number;
}

export interface DesaSummary {
    id: number;
    nama: string;
    tipe: 'Desa' | 'Kelurahan';
    asets_count: number;
    total_nilai: number;
    total_nilai_miliar: number;
}

export interface DesaOption {
    id: number;
    kecamatan_id: number;
    nama: string;
    tipe: 'Desa' | 'Kelurahan';
}

export interface KecamatanWithDesas {
    id: number;
    nama: string;
    latitude?: number;
    longitude?: number;
    desas: DesaOption[];
}

export interface AsetItem {
    id: number;
    kecamatan_id?: number;
    desa_id?: number;
    kode: string;
    nama: string;
    kategori: string;
    nilai: number;
    tahun: number;
    status: 'Baik' | 'Rusak';
    keterangan?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    kecamatan?: { id: number; nama: string };
    desa?: { id: number; nama: string; tipe?: string };
}

export interface AspirasiHistoryItem {
    id: number;
    aspirasi_id: number;
    user_id?: number | null;
    status_lama?: string | null;
    status_baru: string;
    catatan?: string | null;
    created_at: string;
    user?: { id: number; name: string } | null;
}

export interface AspirasiItem {
    id: number;
    ticket_code?: string | null;
    kecamatan_id: number;
    desa_id: number;
    nama?: string;
    kontak?: string;
    jenis: string;
    judul: string;
    detail: string;
    latitude?: number | null;
    longitude?: number | null;
    evidence_path?: string | null;
    evidence_url?: string | null;
    status: 'Pending' | 'Process' | 'Done';
    catatan_admin?: string | null;
    created_at: string;
    kecamatan?: { id: number; nama: string };
    desa?: { id: number; nama: string; tipe?: string };
    histories?: AspirasiHistoryItem[];
}

export interface OverviewStats {
    kpi: {
        total_kecamatan: number;
        total_desa: number;
        total_kelurahan: number;
        total_aset: number;
        total_nilai: number;
        total_nilai_miliar: number;
        aset_baik: number;
        aset_rusak: number;
        aspirasi_pending: number;
        aspirasi_total: number;
    };
    top_kecamatan: KecamatanSummary[];
    by_kategori: Array<{
        kategori: string;
        jumlah: number;
        total_nilai: number;
    }>;
    kondisi: Array<{
        label: string;
        jumlah: number;
    }>;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginationLink[];
}

export function formatRupiah(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount);
}

export function formatMiliar(amount: number): string {
    return `Rp ${(amount / 1_000_000_000).toFixed(2)} M`;
}
