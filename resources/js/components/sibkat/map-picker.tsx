import L from 'leaflet';
import { Crosshair, MapPin, Trash2 } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface MapPickerProps {
    latitude: string;
    longitude: string;
    onChange: (lat: string, lng: string) => void;
    centerLat?: number;
    centerLng?: number;
    heightClass?: string;
    allowClear?: boolean;
}

const DEFAULT_LAT = -6.8212;
const DEFAULT_LNG = 107.14;

export default function MapPicker({
    latitude,
    longitude,
    onChange,
    centerLat,
    centerLng,
    heightClass = 'h-52',
    allowClear = true,
}: MapPickerProps) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<L.Map | null>(null);
    const markerRef = useRef<L.CircleMarker | null>(null);
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    const parsedLat = latitude !== '' && !Number.isNaN(Number(latitude)) ? Number(latitude) : null;
    const parsedLng = longitude !== '' && !Number.isNaN(Number(longitude)) ? Number(longitude) : null;

    useEffect(() => {
        if (!containerRef.current || mapRef.current) return;

        const initialLat = parsedLat ?? centerLat ?? DEFAULT_LAT;
        const initialLng = parsedLng ?? centerLng ?? DEFAULT_LNG;

        const map = L.map(containerRef.current).setView([initialLat, initialLng], parsedLat !== null ? 14 : 11);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap',
            maxZoom: 18,
        }).addTo(map);

        map.on('click', (e: L.LeafletMouseEvent) => {
            onChangeRef.current(e.latlng.lat.toFixed(6), e.latlng.lng.toFixed(6));
        });

        mapRef.current = map;

        // Ensure proper rendering inside modals/tabs
        const timer = setTimeout(() => {
            map.invalidateSize();
        }, 150);

        return () => {
            clearTimeout(timer);
            map.remove();
            mapRef.current = null;
            markerRef.current = null;
        };
    }, []);

    // Recenter when selected kecamatan changes and no point is set yet
    useEffect(() => {
        if (!mapRef.current || parsedLat !== null || parsedLng !== null) return;
        if (centerLat !== undefined && centerLng !== undefined) {
            mapRef.current.flyTo([centerLat, centerLng], 12, { duration: 0.7 });
        }
    }, [centerLat, centerLng, parsedLat, parsedLng]);

    // Sync marker with lat/lng inputs
    useEffect(() => {
        const map = mapRef.current;
        if (!map) return;

        if (parsedLat !== null && parsedLng !== null) {
            if (!markerRef.current) {
                markerRef.current = L.circleMarker([parsedLat, parsedLng], {
                    radius: 9,
                    fillColor: '#c8930a',
                    color: '#ffffff',
                    weight: 2.5,
                    opacity: 1,
                    fillOpacity: 1,
                }).addTo(map);
            } else {
                markerRef.current.setLatLng([parsedLat, parsedLng]);
            }
            map.panTo([parsedLat, parsedLng]);
        } else if (markerRef.current) {
            markerRef.current.remove();
            markerRef.current = null;
        }
    }, [parsedLat, parsedLng]);

    const handleUseMyLocation = () => {
        if (!navigator.geolocation) return;
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const lat = pos.coords.latitude.toFixed(6);
                const lng = pos.coords.longitude.toFixed(6);
                onChange(lat, lng);
                mapRef.current?.setView([pos.coords.latitude, pos.coords.longitude], 15);
            },
            () => {
                // Ignore permission errors gracefully
            },
        );
    };

    return (
        <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] text-[#666]">
                    <MapPin className="h-3.5 w-3.5 text-[#1a6b3c]" /> Klik pada peta untuk menentukan titik koordinat
                </span>
                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        onClick={handleUseMyLocation}
                        className="inline-flex items-center gap-1 rounded-md border border-[#1a6b3c]/30 bg-[#e8f5ee] px-2 py-1 text-[11px] font-medium text-[#1a6b3c] hover:bg-[#d7eee1]"
                    >
                        <Crosshair className="h-3 w-3" /> Lokasi Saya
                    </button>
                    {allowClear && (latitude !== '' || longitude !== '') && (
                        <button
                            type="button"
                            onClick={() => onChange('', '')}
                            className="inline-flex items-center gap-1 rounded-md border border-[#c0392b]/30 bg-[#fdeaea] px-2 py-1 text-[11px] font-medium text-[#c0392b] hover:bg-[#fbd5d5]"
                        >
                            <Trash2 className="h-3 w-3" /> Hapus Titik
                        </button>
                    )}
                </div>
            </div>
            <div ref={containerRef} className={`${heightClass} w-full overflow-hidden rounded-lg border border-[#d8e4da]`} />
        </div>
    );
}
