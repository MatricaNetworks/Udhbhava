import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Search, Crosshair, Loader2, CheckCircle2 } from 'lucide-react';

const DEFAULT_CENTER = { lat: 12.9716, lng: 77.5946 };

const KARNATAKA_PRESETS = [
  { name: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
  { name: 'Mysuru', lat: 12.2958, lng: 76.6394 },
  { name: 'Coorg', lat: 12.4244, lng: 75.7382 },
  { name: 'Mangaluru', lat: 12.9141, lng: 74.856 },
  { name: 'Hubballi', lat: 15.3647, lng: 75.124 },
  { name: 'Hampi', lat: 15.335, lng: 76.46 },
];

function createPinIcon() {
  return L.divIcon({
    className: 'udhbhava-osm-pin',
    html: `<div style="width:28px;height:28px;border-radius:9999px 9999px 9999px 0;background:#D94204;transform:rotate(-45deg);border:3px solid #FFFDF9;box-shadow:0 4px 12px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;">
      <div style="width:8px;height:8px;border-radius:9999px;background:#FFFDF9;transform:rotate(45deg);"></div>
    </div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -28],
  });
}

export default function EventLocationMapPicker({
  latitude,
  longitude,
  mapAddress = '',
  placeName = '',
  onLocationChange,
  readOnly = false,
  heightClass = 'h-56',
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const onChangeRef = useRef(onLocationChange);
  onChangeRef.current = onLocationChange;

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [resolvingAddress, setResolvingAddress] = useState(false);

  const activeLat = typeof latitude === 'number' && !Number.isNaN(latitude) ? latitude : DEFAULT_CENTER.lat;
  const activeLng = typeof longitude === 'number' && !Number.isNaN(longitude) ? longitude : DEFAULT_CENTER.lng;

  const reverseGeocode = async (lat, lng) => {
    setResolvingAddress(true);
    let resolvedAddress = `${lat.toFixed(5)}, ${lng.toFixed(5)} (Karnataka, India)`;
    let suggestedPlace = '';
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`,
        { headers: { Accept: 'application/json' } }
      );
      if (res.ok) {
        const data = await res.json();
        if (data?.display_name) {
          resolvedAddress = data.display_name;
        }
        if (data?.name) {
          suggestedPlace = data.name;
        } else if (data?.address) {
          suggestedPlace =
            data.address.amenity ||
            data.address.building ||
            data.address.road ||
            data.address.suburb ||
            data.address.city ||
            '';
        }
      }
    } catch {
      // Fallback keeps coordinate string gracefully
    } finally {
      setResolvingAddress(false);
    }
    if (onChangeRef.current) {
      onChangeRef.current({
        latitude: Number(lat.toFixed(6)),
        longitude: Number(lng.toFixed(6)),
        mapAddress: resolvedAddress,
        suggestedPlace,
      });
    }
  };

  useEffect(() => {
    if (!containerRef.current) return;

    const map = L.map(containerRef.current, {
      center: [activeLat, activeLng],
      zoom: readOnly ? 14 : 12,
      scrollWheelZoom: !readOnly,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker([activeLat, activeLng], {
      icon: createPinIcon(),
      draggable: !readOnly,
    }).addTo(map);

    if (placeName || mapAddress) {
      marker.bindPopup(`<strong>${placeName || 'Event Venue'}</strong><br/>${mapAddress || ''}`);
    }

    if (!readOnly) {
      map.on('click', (e) => {
        const { lat, lng } = e.latlng;
        marker.setLatLng([lat, lng]);
        reverseGeocode(lat, lng);
      });

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        reverseGeocode(pos.lat, pos.lng);
      });
    }

    mapRef.current = map;
    markerRef.current = marker;

    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 220);

    return () => {
      clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [readOnly]);

  useEffect(() => {
    if (mapRef.current && markerRef.current && typeof latitude === 'number' && typeof longitude === 'number') {
      markerRef.current.setLatLng([latitude, longitude]);
      mapRef.current.setView([latitude, longitude], mapRef.current.getZoom(), { animate: true });
      if (placeName || mapAddress) {
        markerRef.current.bindPopup(`<strong>${placeName || 'Event Venue'}</strong><br/>${mapAddress || ''}`);
      }
    }
  }, [latitude, longitude, placeName, mapAddress]);

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setSearchResults([]);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=in&q=${encodeURIComponent(
          searchQuery.trim()
        )}`,
        { headers: { Accept: 'application/json' } }
      );
      if (res.ok) {
        const data = await res.json();
        setSearchResults(Array.isArray(data) ? data : []);
      }
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const selectPosition = (lat, lng, addr, suggestedPlace = '') => {
    const numLat = Number(lat);
    const numLng = Number(lng);
    if (mapRef.current && markerRef.current) {
      markerRef.current.setLatLng([numLat, numLng]);
      mapRef.current.setView([numLat, numLng], 15, { animate: true });
    }
    if (onChangeRef.current) {
      onChangeRef.current({
        latitude: Number(numLat.toFixed(6)),
        longitude: Number(numLng.toFixed(6)),
        mapAddress: addr,
        suggestedPlace,
      });
    }
    setSearchResults([]);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) return;
    setResolvingAddress(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        if (mapRef.current && markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
          mapRef.current.setView([lat, lng], 15, { animate: true });
        }
        reverseGeocode(lat, lng);
      },
      () => {
        setResolvingAddress(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="space-y-2.5">
      {!readOnly && (
        <>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-[#877568] absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSearch();
                  }
                }}
                placeholder="Search venue, street, landmark on OpenStreetMap..."
                className="w-full h-9 pl-8 pr-3 rounded-[9px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204] outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleSearch}
              disabled={searching}
              className="h-9 px-3.5 rounded-[9px] bg-[#1C1410] dark:bg-[#D94204] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 hover:opacity-90"
            >
              {searching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
              <span>Find on Map</span>
            </button>
            <button
              type="button"
              onClick={handleUseMyLocation}
              className="h-9 px-3 rounded-[9px] border border-[#E2D5C5] dark:border-[#3A2C23] bg-[#FFFDF9] dark:bg-[#221914] text-xs font-semibold text-[#1C1410] dark:text-[#FBF5EC] flex items-center justify-center gap-1.5 shrink-0 hover:border-[#D94204]"
              title="Pin my current GPS location"
            >
              <Crosshair className="w-3.5 h-3.5 text-[#D94204]" />
              <span className="hidden sm:inline">My Location</span>
            </button>
          </div>

          {/* Quick Karnataka Hub Jump Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#877568] mr-1">Jump to:</span>
            {KARNATAKA_PRESETS.map((city) => (
              <button
                key={city.name}
                type="button"
                onClick={() => reverseGeocode(city.lat, city.lng)}
                className="px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-[#57483E] dark:text-[#D4C4B4] hover:border-[#D94204]"
              >
                {city.name}
              </button>
            ))}
          </div>

          {/* Search Results Dropdown */}
          {searchResults.length > 0 && (
            <div className="rounded-[10px] border border-[#E2D5C5] dark:border-[#3A2C23] bg-white dark:bg-[#221914] divide-y divide-[#E2D5C5] dark:divide-[#3A2C23] max-h-36 overflow-y-auto shadow-md">
              {searchResults.map((item) => (
                <button
                  key={item.place_id}
                  type="button"
                  onClick={() =>
                    selectPosition(
                      item.lat,
                      item.lon,
                      item.display_name,
                      item.name || item.display_name.split(',')[0]
                    )
                  }
                  className="w-full text-left px-3 py-2 text-xs hover:bg-[#F3EBE0] dark:hover:bg-[#2C211B] flex items-start gap-2"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#D94204] shrink-0 mt-0.5" />
                  <span className="text-[#1C1410] dark:text-[#FBF5EC] line-clamp-2">{item.display_name}</span>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* Map Canvas */}
      <div
        ref={containerRef}
        className={`w-full ${heightClass} rounded-[12px] overflow-hidden border border-[#E2D5C5] dark:border-[#3A2C23] z-0`}
      />

      {/* Pinned Coordinates & Address Readout */}
      <div className="p-2.5 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] flex items-start justify-between gap-2 text-xs">
        <div className="flex items-start gap-2 min-w-0">
          {resolvingAddress ? (
            <Loader2 className="w-4 h-4 text-[#D94204] animate-spin shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0 mt-0.5" />
          )}
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#877568] block">
              OpenStreetMap Pinned Location {!readOnly && '(Click map or drag pin to refine)'}
            </span>
            <p className="text-xs font-medium text-[#1C1410] dark:text-[#FBF5EC] break-words">
              {mapAddress || 'Click anywhere on the OpenStreetMap above to pin your exact event venue'}
            </p>
          </div>
        </div>
        {typeof latitude === 'number' && typeof longitude === 'number' && (
          <span className="text-[10px] font-mono text-[#D94204] dark:text-[#FA5A0F] whitespace-nowrap shrink-0">
            {latitude.toFixed(4)}, {longitude.toFixed(4)}
          </span>
        )}
      </div>
    </div>
  );
}
