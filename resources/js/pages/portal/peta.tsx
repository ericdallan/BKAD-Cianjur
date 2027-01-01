import PortalLayout from '@/layouts/portal-layout';
import { type AsetItem, type DesaSummary, formatMiliar, formatRupiah, type KecamatanSummary } from '@/types/sibkat';
import L from 'leaflet';
import { ArrowLeft, Building2, ChevronRight, Home, Layers, Loader2, MapPin, Search, Tag } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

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

type MapColorMode = 'kecamatan' | 'kerapatan';

interface KecamatanGeoProperties {
    id?: number;
    kode?: string;
    nama?: string;
    color?: string;
    center?: [number, number];
}

interface KecamatanPolygonEntry {
    kecamatan: KecamatanSummary;
    layer: L.Path;
    color: string;
    center: [number, number];
}

const FALLBACK_PALETTE = [
    '#f59e0b',
    '#ec4899',
    '#38bdf8',
    '#84cc16',
    '#a855f7',
    '#fb7185',
    '#14b8a6',
    '#eab308',
    '#6366f1',
    '#f97316',
    '#22c55e',
    '#06b6d4',
];

function normalizeKecName(name: string): string {
    return name.toLowerCase().replace(/\s+/g, '');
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

function getFallbackColor(id: number): string {
    return FALLBACK_PALETTE[(id - 1) % FALLBACK_PALETTE.length] ?? '#38bdf8';
}

export default function Peta({ kecamatans }: PetaProps) {
    const mapContainerRef = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<L.Map | null>(null);
    const markersRef = useRef<Map<number, L.CircleMarker>>(new Map());
    const polygonEntriesRef = useRef<Map<number, KecamatanPolygonEntry>>(new Map());
    const labelMarkersRef = useRef<Map<number, L.Marker>>(new Map());
    const labelsGroupRef = useRef<L.LayerGroup | null>(null);
    const assetMarkersRef = useRef<L.LayerGroup | null>(null);
    const overallBoundsRef = useRef<L.LatLngBounds | null>(null);

    const [search, setSearch] = useState('');
    const [colorMode, setColorMode] = useState<MapColorMode>('kecamatan');
    const [showLabels, setShowLabels] = useState(true);
    const [zoomLevel, setZoomLevel] = useState(10);
    const [kecColors, setKecColors] = useState<Record<number, string>>({});

    const [selectedKec, setSelectedKec] = useState<KecamatanSummary | null>(null);
    const [desas, setDesas] = useState<DesaSummary[]>([]);
    const [loadingDesas, setLoadingDesas] = useState(false);

    const [selectedDesa, setSelectedDesa] = useState<DesaDetailResponse | null>(null);
    const [loadingAsets, setLoadingAsets] = useState(false);

    const colorModeRef = useRef<MapColorMode>(colorMode);
    colorModeRef.current = colorMode;
    const selectedKecIdRef = useRef<number | null>(null);
    selectedKecIdRef.current = selectedKec?.id ?? null;

    const filteredKecamatans = useMemo(() => {
        if (!search.trim()) return kecamatans;
        const q = search.toLowerCase();
        return kecamatans.filter((k) => k.nama.toLowerCase().includes(q) || k.kode.includes(q));
    }, [kecamatans, search]);

    const getPolygonStyle = useCallback((kec: KecamatanSummary, fillHex: string, isSelected: boolean, isHovered: boolean): L.PathOptions => {
        if (colorModeRef.current === 'kecamatan') {
            return {
                color: isSelected ? '#111827' : isHovered ? '#0f172a' : '#1e293b',
                weight: isSelected ? 3.2 : isHovered ? 2.6 : 1.6,
                opacity: 0.95,
                fillColor: fillHex,
                fillOpacity: isSelected ? 0.82 : isHovered ? 0.75 : 0.56,
            };
        }

        return {
            color: isSelected ? '#c8930a' : '#ffffff',
            weight: isSelected ? 3 : isHovered ? 2.2 : 1.4,
            opacity: 0.95,
            fillColor: getMarkerColor(kec.asets_count),
            fillOpacity: isSelected ? 0.72 : isHovered ? 0.56 : 0.36,
        };
    }, []);

    const handleSelectKec = useCallback(async (kec: KecamatanSummary) => {
        setSelectedKec(kec);
        setSelectedDesa(null);
        setLoadingDesas(true);

        if (mapRef.current) {
            const polyEntry = polygonEntriesRef.current.get(kec.id);
            const polyBounds = (polyEntry?.layer as unknown as { getBounds?: () => L.LatLngBounds })?.getBounds?.();
            if (polyBounds && polyBounds.isValid()) {
                mapRef.current.fitBounds(polyBounds, { padding: [36, 36], maxZoom: 13, animate: true });
            } else {
                mapRef.current.flyTo([kec.latitude, kec.longitude], 12, { duration: 1.0 });
            }
        }

        try {
            const response = await fetch(route('portal.peta.kecamatan', kec.id));
            const data = await response.json();
            setDesas(data.desas ?? []);
        } finally {
            setLoadingDesas(false);
        }
    }, []);

    const handleSelectKecRef = useRef(handleSelectKec);
    handleSelectKecRef.current = handleSelectKec;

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
            if (overallBoundsRef.current && overallBoundsRef.current.isValid()) {
                mapRef.current.fitBounds(overallBoundsRef.current, { padding: [24, 24], animate: true });
            } else {
                mapRef.current.flyTo([-7.05, 107.15], 10, { duration: 1.0 });
            }
        }
    };

    useEffect(() => {
        if (!mapContainerRef.current || mapRef.current) return;

        let disposed = false;
        const markersMap = markersRef.current;
        const polygonEntriesMap = polygonEntriesRef.current;
        const labelMarkersMap = labelMarkersRef.current;
        const map = L.map(mapContainerRef.current).setView([-7.05, 107.15], 10);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 18,
        }).addTo(map);

        map.on('zoomend', () => {
            setZoomLevel(map.getZoom());
        });

        const labelsGroup = L.layerGroup().addTo(map);
        labelsGroupRef.current = labelsGroup;

        const kecById = new Map(kecamatans.map((k) => [k.id, k]));
        const kecByKode = new Map(kecamatans.map((k) => [k.kode, k]));
        const kecByName = new Map(kecamatans.map((k) => [normalizeKecName(k.nama), k]));

        const createOrUpdateMarker = (kec: KecamatanSummary, center: [number, number]) => {
            const existing = markersRef.current.get(kec.id);
            if (existing) {
                existing.setLatLng(center);
                return;
            }
            const marker = L.circleMarker(center, {
                radius: 5,
                fillColor: '#ffffff',
                color: '#1e293b',
                weight: 2,
                opacity: 1,
                fillOpacity: 0.95,
            }).addTo(map);

            marker.bindTooltip(`<b>Kec. ${kec.nama}</b><br/>${kec.asets_count} aset · Rp ${kec.total_nilai_miliar}M`, {
                direction: 'top',
                offset: [0, -8],
            });

            marker.on('click', () => {
                handleSelectKecRef.current(kec);
            });

            markersRef.current.set(kec.id, marker);
        };

        // Initial markers from DB coordinates (re-centered once GeoJSON loads)
        kecamatans.forEach((kec) => {
            createOrUpdateMarker(kec, [kec.latitude, kec.longitude]);
        });

        // Local Cianjur kecamatan GeoJSON administrative boundary layer
        fetch('/geojson/cianjur-kecamatan.geojson')
            .then((r) => (r.ok ? r.json() : null))
            .then((geojson) => {
                if (disposed || !geojson || !mapRef.current) return;

                const resolvedColors: Record<number, string> = {};

                const geoLayer = L.geoJSON(geojson, {
                    style: (feature) => {
                        const props = (feature?.properties ?? {}) as KecamatanGeoProperties;
                        const kec =
                            (props.kode ? kecByKode.get(props.kode) : undefined) ??
                            (props.nama ? kecByName.get(normalizeKecName(props.nama)) : undefined) ??
                            (props.id ? kecById.get(props.id) : undefined);

                        const color = props.color ?? getFallbackColor(kec?.id ?? props.id ?? 1);
                        if (!kec) {
                            return { color: '#1e293b', weight: 1.5, fillColor: color, fillOpacity: 0.45 };
                        }
                        return getPolygonStyle(kec, color, selectedKecIdRef.current === kec.id, false);
                    },
                    onEachFeature: (feature, layer) => {
                        const props = (feature?.properties ?? {}) as KecamatanGeoProperties;
                        const kec =
                            (props.kode ? kecByKode.get(props.kode) : undefined) ??
                            (props.nama ? kecByName.get(normalizeKecName(props.nama)) : undefined) ??
                            (props.id ? kecById.get(props.id) : undefined);

                        if (!kec) return;

                        const fillHex = props.color ?? getFallbackColor(kec.id);
                        resolvedColors[kec.id] = fillHex;

                        const pathLayer = layer as L.Path;
                        const layerBounds = (layer as unknown as { getBounds?: () => L.LatLngBounds }).getBounds?.();
                        const center: [number, number] =
                            Array.isArray(props.center) && props.center.length === 2
                                ? props.center
                                : layerBounds
                                  ? [layerBounds.getCenter().lat, layerBounds.getCenter().lng]
                                  : [kec.latitude, kec.longitude];

                        polygonEntriesRef.current.set(kec.id, {
                            kecamatan: kec,
                            layer: pathLayer,
                            color: fillHex,
                            center,
                        });

                        createOrUpdateMarker(kec, center);

                        const labelMarker = L.marker(center, {
                            interactive: false,
                            keyboard: false,
                            icon: L.divIcon({
                                className: 'sibkat-kec-label',
                                iconSize: [0, 0],
                                html: `<span class="sibkat-kec-label-text">${kec.nama}</span>`,
                            }),
                        }).addTo(labelsGroup);
                        labelMarkersRef.current.set(kec.id, labelMarker);

                        layer.bindTooltip(
                            `<b>Kec. ${kec.nama}</b><br/>${kec.desas_count} desa/kel · ${kec.asets_count} aset · Rp ${kec.total_nilai_miliar}M`,
                            { sticky: true, direction: 'top', offset: [0, -8] },
                        );

                        layer.on({
                            mouseover: () => {
                                pathLayer.setStyle(getPolygonStyle(kec, fillHex, selectedKecIdRef.current === kec.id, true));
                                pathLayer.bringToFront();
                            },
                            mouseout: () => {
                                pathLayer.setStyle(getPolygonStyle(kec, fillHex, selectedKecIdRef.current === kec.id, false));
                            },
                            click: () => {
                                handleSelectKecRef.current(kec);
                            },
                        });
                    },
                }).addTo(mapRef.current);

                geoLayer.bringToBack();
                setKecColors(resolvedColors);

                const bounds = geoLayer.getBounds();
                if (bounds.isValid()) {
                    overallBoundsRef.current = bounds;
                    mapRef.current.fitBounds(bounds, { padding: [24, 24] });
                }
            })
            .catch(() => {
                // Fallback ignored
            });

        mapRef.current = map;
        assetMarkersRef.current = L.layerGroup().addTo(map);

        return () => {
            disposed = true;
            map.remove();
            mapRef.current = null;
            assetMarkersRef.current = null;
            labelsGroupRef.current = null;
            markersMap.clear();
            polygonEntriesMap.clear();
            labelMarkersMap.clear();
        };
    }, [kecamatans, getPolygonStyle]);

    // Sync polygon, marker, and label highlight styles when mode or selected kecamatan changes
    useEffect(() => {
        polygonEntriesRef.current.forEach((entry, id) => {
            const isSelected = selectedKec?.id === id;
            entry.layer.setStyle(getPolygonStyle(entry.kecamatan, entry.color, isSelected, false));
            if (isSelected) {
                entry.layer.bringToFront();
            }
        });

        kecamatans.forEach((kec) => {
            const marker = markersRef.current.get(kec.id);
            if (!marker) return;

            const isSelected = selectedKec?.id === kec.id;
            if (colorMode === 'kecamatan') {
                marker.setStyle({
                    fillColor: isSelected ? '#c8930a' : '#ffffff',
                    color: isSelected ? '#ffffff' : '#1e293b',
                    weight: 2,
                    fillOpacity: 0.95,
                    radius: isSelected ? 7 : 4.5,
                });
            } else {
                marker.setStyle({
                    fillColor: isSelected ? '#c8930a' : getMarkerColor(kec.asets_count),
                    color: '#ffffff',
                    weight: 2,
                    fillOpacity: isSelected ? 1 : 0.88,
                    radius: isSelected ? getMarkerRadius(kec.asets_count) + 3 : getMarkerRadius(kec.asets_count),
                });
            }
        });

        labelMarkersRef.current.forEach((labelMarker, id) => {
            const isSelected = selectedKec?.id === id;
            const kec = kecamatans.find((k) => k.id === id);
            if (!kec) return;
            labelMarker.setIcon(
                L.divIcon({
                    className: 'sibkat-kec-label',
                    iconSize: [0, 0],
                    html: `<span class="sibkat-kec-label-text${isSelected ? ' is-selected' : ''}">${kec.nama}</span>`,
                }),
            );
        });
    }, [selectedKec, kecamatans, colorMode, getPolygonStyle]);

    // Toggle permanent kecamatan labels on map
    useEffect(() => {
        const map = mapRef.current;
        const labelsGroup = labelsGroupRef.current;
        if (!map || !labelsGroup) return;

        const shouldShow = showLabels && zoomLevel >= 9;
        if (shouldShow && !map.hasLayer(labelsGroup)) {
            labelsGroup.addTo(map);
        } else if (!shouldShow && map.hasLayer(labelsGroup)) {
            map.removeLayer(labelsGroup);
        }
    }, [showLabels, zoomLevel]);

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
                                {filteredKecamatans.map((k) => {
                                    const badgeColor = kecColors[k.id] ?? getFallbackColor(k.id);
                                    return (
                                        <button
                                            key={k.id}
                                            type="button"
                                            onClick={() => handleSelectKec(k)}
                                            className="flex w-full items-center gap-2.5 border-l-3 border-transparent px-5 py-2.5 text-left transition hover:border-[#2d9e5f] hover:bg-[#e8f5ee]"
                                        >
                                            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e8f5ee] text-[#1a6b3c]">
                                                <Building2 className="h-4 w-4" />
                                                {colorMode === 'kecamatan' && (
                                                    <span
                                                        className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border border-white shadow-xs"
                                                        style={{ backgroundColor: badgeColor }}
                                                    />
                                                )}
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
                                    );
                                })}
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

                    <div className="absolute top-3 right-3 z-[500] w-[210px] rounded-xl border border-[#d8e4da] bg-white/95 p-3 shadow-md backdrop-blur-xs">
                        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#555] uppercase">
                            <Layers className="h-3.5 w-3.5 text-[#1a6b3c]" />
                            Tampilan Peta
                        </div>

                        <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#f1f6f2] p-0.5 text-[11px]">
                            <button
                                type="button"
                                onClick={() => setColorMode('kecamatan')}
                                className={`rounded-md px-2 py-1 font-medium transition ${
                                    colorMode === 'kecamatan' ? 'bg-[#1a6b3c] text-white shadow-xs' : 'text-[#555] hover:text-[#1a1a1a]'
                                }`}
                            >
                                Wilayah
                            </button>
                            <button
                                type="button"
                                onClick={() => setColorMode('kerapatan')}
                                className={`rounded-md px-2 py-1 font-medium transition ${
                                    colorMode === 'kerapatan' ? 'bg-[#1a6b3c] text-white shadow-xs' : 'text-[#555] hover:text-[#1a1a1a]'
                                }`}
                            >
                                Kerapatan
                            </button>
                        </div>

                        <label className="mt-2.5 flex cursor-pointer items-center justify-between border-t border-[#e5eee7] pt-2 text-xs text-[#444]">
                            <span className="inline-flex items-center gap-1.5">
                                <Tag className="h-3 w-3 text-[#1a6b3c]" />
                                Label Kecamatan
                            </span>
                            <input
                                type="checkbox"
                                checked={showLabels}
                                onChange={(e) => setShowLabels(e.target.checked)}
                                className="h-3.5 w-3.5 rounded border-[#d8e4da] accent-[#1a6b3c]"
                            />
                        </label>

                        {colorMode === 'kecamatan' ? (
                            <div className="mt-2.5 border-t border-[#e5eee7] pt-2 text-[11px] leading-relaxed text-[#555]">
                                <div className="flex items-center gap-1.5 font-medium text-[#1a1a1a]">
                                    <span className="inline-block h-2.5 w-2.5 rounded-xs border border-[#1e293b] bg-[#f59e0b]" />
                                    <span>32 Kecamatan Berwarna</span>
                                </div>
                                <p className="mt-1 text-[10px] text-[#777]">
                                    Tiap kecamatan dibedakan warna dan garis batas tegas. Klik wilayah untuk melihat detail desa &amp; aset.
                                </p>
                                {selectedKec && (
                                    <div className="mt-2 flex items-center gap-2 rounded-md bg-[#f5f7f5] px-2 py-1 text-[11px] font-semibold text-[#1a1a1a]">
                                        <span
                                            className="h-2.5 w-2.5 shrink-0 rounded-xs border border-[#1e293b]"
                                            style={{ backgroundColor: kecColors[selectedKec.id] ?? getFallbackColor(selectedKec.id) }}
                                        />
                                        <span className="truncate">Kec. {selectedKec.nama}</span>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="mt-2.5 border-t border-[#e5eee7] pt-2">
                                <div className="mb-1.5 text-[10px] font-semibold tracking-wider text-[#777] uppercase">Kerapatan Aset</div>
                                <div className="space-y-1 text-xs text-[#444]">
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
                        )}
                    </div>
                </section>
            </div>
        </PortalLayout>
    );
}
