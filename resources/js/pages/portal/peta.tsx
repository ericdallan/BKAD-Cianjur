import PortalLayout from '@/layouts/portal-layout';
import { type AsetItem, type DesaSummary, formatMiliar, formatRupiah, type KecamatanSummary } from '@/types/sibkat';
import L from 'leaflet';
import { ArrowLeft, Building2, ChevronRight, Home, Loader2, MapPin, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

interface PetaProps {
    kecamatans: KecamatanSummary[];
}

interface DesaDetailResponse {
    desa: {
        id: number;
        nama: string;
        tipe: string;
        kecamatan_id: number;
        kecamatan_nama: string;
    };
    summary: {
        total_aset: number;
        baik: number;
        rusak: number;
        total_nilai: number;
        total_nilai_miliar: number;
    };
    asets: AsetItem[];
}

function getMarkerColor(totalAset: number): string {
    if (totalAset >= 95) return '#0f4a28';
    if (totalAset >= 75) return '#1a6b3c';
    if (totalAset >= 55) return '#2d9e5f';
    return '#7bc89c';
}

function getMarkerRadius(totalAset: number): number {
    if (totalAset >= 95) return 14;
    if (totalAset >= 75) return 12;
    if (totalAset >= 55) return 10;
    return 8;
}

export default function Peta({ kecamatans }: PetaProps) {
    const mapContainerRef = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<L.Map | null>(null);
    const markersRef = useRef<Map<number, L.CircleMarker>>(new Map());
    const assetMarkersRef = useRef<L.LayerGroup | null>(null);

    const [search, setSearch] = useState('');
    const [selectedKec, setSelectedKec] = useState<KecamatanSummary | null>(null);
    const [desas, setDesas] = useState<DesaSummary[]>([]);
    const [loadingDesas, setLoadingDesas] = useState(false);

    const [selectedDesa, setSelectedDesa] = useState<DesaDetailResponse | null>(null);
    const [loadingAsets, setLoadingAsets] = useState(false);

    const filteredKecamatans = useMemo(() => {
        if (!search.trim()) return kecamatans;
        const q = search.toLowerCase();
        return kecamatans.filter((k) => k.nama.toLowerCase().includes(q) || k.kode.includes(q));
    }, [kecamatans, search]);

    const handleSelectKec = async (kec: KecamatanSummary) => {
        setSelectedKec(kec);
        setSelectedDesa(null);
        setLoadingDesas(true);

        if (mapRef.current) {
            mapRef.current.flyTo([kec.latitude, kec.longitude], 12, { duration: 1.2 });
        }

        try {
            const response = await fetch(route('portal.peta.kecamatan', kec.id));
            const data = await response.json();
            setDesas(data.desas ?? []);
        } finally {
            setLoadingDesas(false);
        }
    };

    const handleSelectDesa = async (desaId: number) => {
        setLoadingAsets(true);
        try {
            const response = await fetch(route('portal.peta.desa', desaId));
            const data: DesaDetailResponse = await response.json();
            setSelectedDesa(data);
        } finally {
            setLoadingAsets(false);
        }
    };

    const handleGoHome = () => {
        setSelectedKec(null);
        setSelectedDesa(null);
        setDesas([]);
        if (mapRef.current) {
            mapRef.current.flyTo([-7.05, 107.15], 10, { duration: 1.2 });
        }
    };

    useEffect(() => {
        if (!mapContainerRef.current || mapRef.current) return;

        const map = L.map(mapContainerRef.current).setView([-7.05, 107.15], 10);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 18,
        }).addTo(map);

        // Local Cianjur kecamatan GeoJSON choropleth layer
        const kecById = new Map(kecamatans.map((k) => [k.id, k]));
        fetch('/geojson/cianjur-kecamatan.geojson')
            .then((r) => (r.ok ? r.json() : null))
            .then((geojson) => {
                if (!geojson || !mapRef.current) return;
                L.geoJSON(geojson, {
                    style: (feature) => {
                        const kec = kecById.get(feature?.properties?.id);
                        const color = kec ? getMarkerColor(kec.asets_count) : '#1a6b3c';
                        return {
                            color: '#1a6b3c',
                            weight: 1.2,
                            fillColor: color,
                            fillOpacity: 0.16,
                        };
                    },
                    onEachFeature: (feature, layer) => {
                        const kec = kecById.get(feature?.properties?.id);
                        if (kec) {
                            layer.on('click', () => handleSelectKec(kec));
                        }
                    },
                }).addTo(mapRef.current);
            })
            .catch(() => {
                // Fallback ignored
            });

        kecamatans.forEach((kec) => {
            const marker = L.circleMarker([kec.latitude, kec.longitude], {
                radius: getMarkerRadius(kec.asets_count),
                fillColor: getMarkerColor(kec.asets_count),
                color: '#ffffff',
                weight: 2,
                opacity: 1,
                fillOpacity: 0.88,
            }).addTo(map);

            marker.bindTooltip(`<b>Kec. ${kec.nama}</b><br/>${kec.asets_count} aset · Rp ${kec.total_nilai_miliar}M`, {
                direction: 'top',
                offset: [0, -10],
            });

            marker.on('click', () => {
                handleSelectKec(kec);
            });

            markersRef.current.set(kec.id, marker);
        });

        mapRef.current = map;
        assetMarkersRef.current = L.layerGroup().addTo(map);

        return () => {
            map.remove();
            mapRef.current = null;
            assetMarkersRef.current = null;
            markersRef.current.clear();
        };
    }, [kecamatans]);

    useEffect(() => {
        kecamatans.forEach((kec) => {
            const marker = markersRef.current.get(kec.id);
            if (!marker) return;

            const isSelected = selectedKec?.id === kec.id;
            marker.setStyle({
                fillColor: isSelected ? '#c8930a' : getMarkerColor(kec.asets_count),
                fillOpacity: isSelected ? 1 : 0.88,
                radius: isSelected ? getMarkerRadius(kec.asets_count) + 3 : getMarkerRadius(kec.asets_count),
            });
        });
    }, [selectedKec, kecamatans]);

    useEffect(() => {
        const layerGroup = assetMarkersRef.current;
        if (!layerGroup) return;

        layerGroup.clearLayers();
        if (!selectedDesa) return;

        const withCoords = selectedDesa.asets.filter((a) => a.latitude != null && a.longitude != null);
        withCoords.forEach((a) => {
            const marker = L.circleMarker([a.latitude as number, a.longitude as number], {
                radius: 7,
                fillColor: a.status === 'Rusak' ? '#c0392b' : '#2547b5',
                color: '#ffffff',
                weight: 2,
                opacity: 1,
                fillOpacity: 0.95,
            }).addTo(layerGroup);

            marker.bindPopup(
                `<div style="font-size:12px"><b>${a.nama}</b><br/>${a.kode} · ${a.kategori}<br/>${formatRupiah(a.nilai)} (${a.status})</div>`,
            );
        });

        if (withCoords.length > 0 && mapRef.current) {
            const first = withCoords[0];
            mapRef.current.flyTo([first.latitude as number, first.longitude as number], 14, { duration: 1 });
        }
    }, [selectedDesa]);

    return (
        <PortalLayout title="Peta Aset Daerah" activeNav="peta">
            <div className="bg-gradient-to-br from-[#0f4a28] via-[#1a6b3c] to-[#1e7d44] px-6 py-6 text-center text-white">
                <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-xs font-medium">
                    <MapPin className="h-3.5 w-3.5" />
                    Kabupaten Cianjur, Jawa Barat
                </div>
                <h1 className="text-xl font-bold sm:text-2xl">Temukan Data Aset Daerah di Wilayah Anda</h1>
                <p className="mt-1 text-xs text-white/85 sm:text-sm">
                    Pilih kecamatan atau desa di peta untuk melihat detail aset, nilai perolehan, dan kondisi terkini.
                </p>
            </div>

            <div className="grid h-[calc(100vh-192px)] min-h-[540px] grid-cols-1 lg:grid-cols-[360px_1fr]">
                {/* Sidebar */}
                <aside className="flex flex-col overflow-hidden border-r border-[#d8e4da] bg-white">
                    {!selectedKec && (
                        <>
                            <div className="border-b border-[#d8e4da] px-5 py-4">
                                <div className="mb-1 text-xs font-medium text-[#555]">Kabupaten Cianjur</div>
                                <div className="text-[15px] font-semibold text-[#1a1a1a]">Daftar Kecamatan ({kecamatans.length})</div>
                                <div className="relative mt-2.5">
                                    <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#888]" />
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Cari kecamatan..."
                                        className="w-full rounded-lg border border-[#d8e4da] bg-[#f8faf8] py-1.5 pr-3 pl-9 text-xs text-[#1a1a1a] focus:border-[#1a6b3c] focus:outline-none"
                                    />
                                </div>
                            </div>
                            <div className="flex-1 overflow-y-auto py-1">
                                {filteredKecamatans.map((k) => (
                                    <button
                                        key={k.id}
                                        type="button"
                                        onClick={() => handleSelectKec(k)}
                                        className="flex w-full items-center gap-2.5 border-l-3 border-transparent px-5 py-2.5 text-left transition hover:border-[#2d9e5f] hover:bg-[#e8f5ee]"
                                    >
                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e8f5ee] text-[#1a6b3c]">
                                            <Building2 className="h-4 w-4" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="truncate text-[13px] font-medium text-[#1a1a1a]">{k.nama}</div>
                                            <div className="text-[11px] text-[#777]">
                                                {k.desas_count} desa/kel · Rp {k.total_nilai_miliar}M
                                            </div>
                                        </div>
                                        <span className="rounded-full bg-[#e8f5ee] px-2 py-0.5 text-[11px] font-semibold text-[#1a6b3c]">
                                            {k.asets_count}
                                        </span>
                                        <ChevronRight className="h-3.5 w-3.5 text-[#999]" />
                                    </button>
                                ))}
                            </div>
                        </>
                    )}

                    {selectedKec && !selectedDesa && (
                        <>
                            <div className="border-b border-[#d8e4da] px-5 py-4">
                                <div className="mb-2 flex items-center gap-1.5 text-xs text-[#888]">
                                    <button type="button" onClick={handleGoHome} className="hover:text-[#1a6b3c]">
                                        Cianjur
                                    </button>
                                    <span>/</span>
                                    <span className="font-medium text-[#1a1a1a]">{selectedKec.nama}</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleGoHome}
                                    className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#1a6b3c] hover:underline"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" /> Semua Kecamatan
                                </button>
                                <div className="text-base font-bold text-[#1a1a1a]">Kec. {selectedKec.nama}</div>
                                <div className="text-xs text-[#777]">
                                    Kode {selectedKec.kode} · {selectedKec.desas_count} desa/kelurahan
                                </div>

                                <div className="mt-3 grid grid-cols-3 gap-2">
                                    <div className="rounded-lg bg-[#e8f5ee] p-2 text-center">
                                        <div className="text-base font-bold text-[#1a6b3c]">{selectedKec.asets_count}</div>
                                        <div className="text-[10px] text-[#666]">Total Aset</div>
                                    </div>
                                    <div className="rounded-lg bg-[#fdf4e0] p-2 text-center">
                                        <div className="text-base font-bold text-[#c8930a]">{selectedKec.total_nilai_miliar}</div>
                                        <div className="text-[10px] text-[#666]">Nilai (M)</div>
                                    </div>
                                    <div className="rounded-lg bg-[#e8f0ff] p-2 text-center">
                                        <div className="text-base font-bold text-[#2547b5]">{selectedKec.desas_count}</div>
                                        <div className="text-[10px] text-[#666]">Desa/Kel</div>
                                    </div>
                                </div>
                            </div>

                            <div className="px-5 pt-3 pb-1 text-[11px] font-semibold tracking-wider text-[#777] uppercase">
                                Daftar Desa / Kelurahan
                            </div>

                            <div className="flex-1 overflow-y-auto py-1">
                                {loadingDesas ? (
                                    <div className="flex items-center justify-center py-10 text-xs text-[#777]">
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#1a6b3c]" /> Memuat data desa...
                                    </div>
                                ) : (
                                    desas.map((d) => (
                                        <button
                                            key={d.id}
                                            type="button"
                                            onClick={() => handleSelectDesa(d.id)}
                                            className="flex w-full items-center gap-2.5 border-l-3 border-transparent px-5 py-2.5 text-left transition hover:border-[#2d9e5f] hover:bg-[#e8f5ee]"
                                        >
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e8f5ee] text-[#1a6b3c]">
                                                {d.tipe === 'Kelurahan' ? <Building2 className="h-4 w-4" /> : <Home className="h-4 w-4" />}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="truncate text-[13px] font-medium text-[#1a1a1a]">{d.nama}</div>
                                                <div className="text-[11px] text-[#777]">
                                                    {d.tipe} · Rp {d.total_nilai_miliar}M
                                                </div>
                                            </div>
                                            <span className="rounded-full bg-[#e8f5ee] px-2 py-0.5 text-[11px] font-semibold text-[#1a6b3c]">
                                                {d.asets_count}
                                            </span>
                                            <ChevronRight className="h-3.5 w-3.5 text-[#999]" />
                                        </button>
                                    ))
                                )}
                            </div>
                        </>
                    )}

                    {selectedKec && selectedDesa && (
                        <>
                            <div className="border-b border-[#d8e4da] px-5 py-4">
                                <div className="mb-2 flex items-center gap-1.5 text-xs text-[#888]">
                                    <button type="button" onClick={handleGoHome} className="hover:text-[#1a6b3c]">
                                        Cianjur
                                    </button>
                                    <span>/</span>
                                    <button type="button" onClick={() => setSelectedDesa(null)} className="hover:text-[#1a6b3c]">
                                        {selectedKec.nama}
                                    </button>
                                    <span>/</span>
                                    <span className="font-medium text-[#1a1a1a]">{selectedDesa.desa.nama}</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setSelectedDesa(null)}
                                    className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#1a6b3c] hover:underline"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Kec. {selectedKec.nama}
                                </button>
                                <div className="text-base font-bold text-[#1a1a1a]">
                                    {selectedDesa.desa.tipe} {selectedDesa.desa.nama}
                                </div>
                                <div className="text-xs text-[#777]">{selectedDesa.summary.total_aset} aset tercatat</div>
                            </div>

                            <div className="flex-1 overflow-y-auto px-4 py-3">
                                {loadingAsets ? (
                                    <div className="flex items-center justify-center py-10 text-xs text-[#777]">
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#1a6b3c]" /> Memuat daftar aset...
                                    </div>
                                ) : (
                                    <>
                                        <table className="w-full border-collapse text-xs">
                                            <thead>
                                                <tr className="bg-[#e8f5ee] text-left text-[11px] font-semibold text-[#1a6b3c]">
                                                    <th className="px-2 py-1.5">Nama Aset</th>
                                                    <th className="px-2 py-1.5">Kategori</th>
                                                    <th className="px-2 py-1.5">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {selectedDesa.asets.map((a) => (
                                                    <tr key={a.id} className="border-b border-[#e5eee7]">
                                                        <td className="px-2 py-2">
                                                            <div className="font-medium text-[#1a1a1a]">{a.nama}</div>
                                                            <div className="text-[10px] text-[#777]">
                                                                {a.kode} · {a.tahun} · {formatRupiah(a.nilai)}
                                                            </div>
                                                            {a.latitude != null && a.longitude != null && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        mapRef.current?.flyTo([a.latitude as number, a.longitude as number], 16, {
                                                                            duration: 1,
                                                                        })
                                                                    }
                                                                    className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-medium text-[#2547b5] hover:underline"
                                                                >
                                                                    <MapPin className="h-2.5 w-2.5" /> Lihat Titik Aset
                                                                </button>
                                                            )}
                                                        </td>
                                                        <td className="px-2 py-2">
                                                            <span className="rounded bg-[#e8f0ff] px-1.5 py-0.5 text-[10px] font-medium text-[#2547b5]">
                                                                {a.kategori}
                                                            </span>
                                                        </td>
                                                        <td className="px-2 py-2">
                                                            <span
                                                                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                                                    a.status === 'Baik'
                                                                        ? 'bg-[#e8f5ee] text-[#1a6b3c]'
                                                                        : 'bg-[#fdeaea] text-[#c0392b]'
                                                                }`}
                                                            >
                                                                {a.status}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>

                                        <div className="mt-3 flex items-center justify-between rounded-lg border border-[#c8930a]/25 bg-[#fdf4e0] px-3 py-2.5">
                                            <span className="text-xs font-medium text-[#555]">Total Nilai Aset</span>
                                            <span className="text-sm font-bold text-[#c8930a]">{formatMiliar(selectedDesa.summary.total_nilai)}</span>
                                        </div>

                                        <div className="mt-2 grid grid-cols-3 gap-2">
                                            <div className="rounded-lg bg-[#e8f5ee] p-2 text-center">
                                                <div className="text-sm font-bold text-[#1a6b3c]">{selectedDesa.summary.baik}</div>
                                                <div className="text-[10px] text-[#666]">Kondisi Baik</div>
                                            </div>
                                            <div className="rounded-lg bg-[#fdeaea] p-2 text-center">
                                                <div className="text-sm font-bold text-[#c0392b]">{selectedDesa.summary.rusak}</div>
                                                <div className="text-[10px] text-[#666]">Perlu Perbaikan</div>
                                            </div>
                                            <div className="rounded-lg bg-[#fdf4e0] p-2 text-center">
                                                <div className="text-sm font-bold text-[#c8930a]">{selectedDesa.summary.total_aset}</div>
                                                <div className="text-[10px] text-[#666]">Total Aset</div>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        </>
                    )}
                </aside>

                {/* Map Area */}
                <section className="relative h-full min-h-[400px]">
                    <div ref={mapContainerRef} className="h-full w-full" />

                    <div className="absolute top-3 right-3 z-[500] min-w-[170px] rounded-xl bg-white/95 p-3 shadow-md backdrop-blur-xs">
                        <div className="mb-2 text-[11px] font-semibold tracking-wider text-[#777] uppercase">Kerapatan Aset</div>
                        <div className="space-y-1.5 text-xs text-[#444]">
                            <div className="flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#0f4a28]" /> &ge; 95 aset
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#1a6b3c]" /> 75 – 94 aset
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#2d9e5f]" /> 55 – 74 aset
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#7bc89c]" /> &lt; 55 aset
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#c8930a]" /> Dipilih
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </PortalLayout>
    );
}
