import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  MapPin,
  Route,
  Building2,
  Navigation,
  Clock,
  Crosshair,
  Maximize2,
  Check,
  ExternalLink,
  AlertCircle,
  Map as MapIcon,
  Smile,
} from 'lucide-react';
import {
  DESTINATIONS,
  LODGINGS,
  TIMELINE_DAYS,
  haversineKm,
  type Lodging,
  type StatusTier,
} from '../data/klData';
import {
  buildCartoonLandLayerGroup,
  createCartoonSeaGridLayer,
} from '../utils/cartoonMapLayer';

interface MapRouteTabProps {
  selectedLodgingId: string;
  onSelectLodging: (id: string) => void;
}

type MapStyleMode = 'detail' | 'cartoon';
type RouteDayFilter = 'all' | 1 | 2 | 3 | 4;

const STATUS_COLORS: Record<
  StatusTier,
  { hex: string; pastelBg: string; pastelBorder: string; softBg: string; text: string; border: string }
> = {
  recommended: {
    hex: '#15803d',
    pastelBg: '#dcfce7',
    pastelBorder: '#22c55e',
    softBg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
  },
  budget: {
    hex: '#16a34a',
    pastelBg: '#ecfccb',
    pastelBorder: '#65a30d',
    softBg: 'bg-green-50',
    text: 'text-green-800',
    border: 'border-green-200',
  },
  medium: {
    hex: '#d97706',
    pastelBg: '#fef3c7',
    pastelBorder: '#f59e0b',
    softBg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
  },
  premium: {
    hex: '#dc2626',
    pastelBg: '#fee2e2',
    pastelBorder: '#f87171',
    softBg: 'bg-red-50',
    text: 'text-red-800',
    border: 'border-red-200',
  },
  reference: {
    hex: '#64748b',
    pastelBg: '#f1f5f9',
    pastelBorder: '#94a3b8',
    softBg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-300',
  },
};

const PROXIMITY_STYLE: Record<'close' | 'medium' | 'far', string> = {
  close: 'text-emerald-700 font-semibold',
  medium: 'text-amber-700 font-semibold',
  far: 'text-red-700 font-semibold',
};

const LODGING_EMOJI: Record<string, string> = {
  revopackers: '🏨',
  setapak: '🏢',
  hamka: '🏠',
  ampang: '🏡',
  cheras: '🏢',
  soho: '🏙️',
  seedspv12: '🛏️',
};

const DEST_EMOJI: Record<string, string> = {
  klia: '✈️',
  kbri: '🏛️',
  usim: '🎓',
  muzium: '🏺',
  putrajaya: '🕌',
  'pcim-pandan': '🏢',
  'pcim-bharu': '🏢',
  'pcim-kepong': '🏢',
};

// Generate a smooth quadratic Bezier arc between two points for friendly/cartoon routes
function buildCurvedSegment(
  start: [number, number],
  end: [number, number],
  bendFactor = 0.14,
  steps = 20
): [number, number][] {
  const lat1 = start[0];
  const lng1 = start[1];
  const lat2 = end[0];
  const lng2 = end[1];
  const dLat = lat2 - lat1;
  const dLng = lng2 - lng1;
  const midLat = (lat1 + lat2) / 2;
  const midLng = (lng1 + lng2) / 2;
  // Perpendicular control point
  const ctrlLat = midLat - dLng * bendFactor;
  const ctrlLng = midLng + dLat * bendFactor;

  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    const lat = inv * inv * lat1 + 2 * inv * t * ctrlLat + t * t * lat2;
    const lng = inv * inv * lng1 + 2 * inv * t * ctrlLng + t * t * lng2;
    pts.push([lat, lng]);
  }
  return pts;
}

export const MapRouteTab: React.FC<MapRouteTabProps> = ({
  selectedLodgingId,
  onSelectLodging,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const baseLayerRef = useRef<L.Layer | null>(null);
  const cartoonLandRef = useRef<L.LayerGroup | null>(null);
  const lodgingLayerRef = useRef<L.LayerGroup | null>(null);
  const mainDestLayerRef = useRef<L.LayerGroup | null>(null);
  const pcimLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);

  const [mapStyle, setMapStyle] = useState<MapStyleMode>('detail');
  const [showLodgings, setShowLodgings] = useState(true);
  const [showMainDest, setShowMainDest] = useState(true);
  const [showPcim, setShowPcim] = useState(true);
  const [showRoutes, setShowRoutes] = useState(true);
  const [routeDay, setRouteDay] = useState<RouteDayFilter>('all');

  const selectedLodging: Lodging = useMemo(
    () => LODGINGS.find((l) => l.id === selectedLodgingId) || LODGINGS[0],
    [selectedLodgingId]
  );

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [3.155, 101.71],
      zoom: 12,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    // Dedicated pane for local cartoon landmass & decorative props (above sea grid 200, below overlays 400 & markers 600)
    const cartoonPane = map.createPane('cartoonLandPane');
    cartoonPane.style.zIndex = '250';
    cartoonPane.style.pointerEvents = 'none';

    baseLayerRef.current = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    lodgingLayerRef.current = L.layerGroup().addTo(map);
    mainDestLayerRef.current = L.layerGroup().addTo(map);
    pcimLayerRef.current = L.layerGroup().addTo(map);
    routeLayerRef.current = L.layerGroup().addTo(map);

    mapRef.current = map;

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      baseLayerRef.current = null;
      cartoonLandRef.current = null;
    };
  }, []);

  // Swap base layer smoothly between OpenStreetMap Detail and 100% local Cartoon Sea+Land layer
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (baseLayerRef.current) {
      map.removeLayer(baseLayerRef.current);
      baseLayerRef.current = null;
    }
    if (cartoonLandRef.current) {
      map.removeLayer(cartoonLandRef.current);
      cartoonLandRef.current = null;
    }

    if (mapStyle === 'cartoon') {
      const seaGrid = createCartoonSeaGridLayer();
      seaGrid.addTo(map);
      baseLayerRef.current = seaGrid;

      const landGroup = buildCartoonLandLayerGroup('cartoonLandPane');
      landGroup.addTo(map);
      cartoonLandRef.current = landGroup;
    } else {
      const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);
      osmLayer.bringToBack();
      baseLayerRef.current = osmLayer;
    }
  }, [mapStyle]);

  // Render markers & routes whenever selection, visibility, or map style changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const lGroup = lodgingLayerRef.current;
    const mGroup = mainDestLayerRef.current;
    const pGroup = pcimLayerRef.current;
    const rGroup = routeLayerRef.current;

    if (!lGroup || !mGroup || !pGroup || !rGroup) return;

    lGroup.clearLayers();
    mGroup.clearLayers();
    pGroup.clearLayers();
    rGroup.clearLayers();

    const isCartoon = mapStyle === 'cartoon';

    // 1. Lodging markers with price label
    if (showLodgings) {
      LODGINGS.forEach((lodging) => {
        const isSelected = lodging.id === selectedLodgingId;
        const styleInfo = STATUS_COLORS[lodging.status];
        const color = styleInfo.hex;
        const emoji = LODGING_EMOJI[lodging.id] || '🏨';

        const icon = isCartoon
          ? L.divIcon({
              className: 'custom-div-marker',
              html: `
                <div style="display:flex;flex-direction:column;align-items:center;pointer-events:auto;${isSelected ? 'transform:scale(1.1);' : ''}">
                  <div style="position:relative;display:inline-flex;align-items:center;gap:4px;background:${isSelected ? '#1e293b' : styleInfo.pastelBg};color:${isSelected ? '#ffffff' : '#0f172a'};border:2.5px solid ${isSelected ? '#ffffff' : styleInfo.pastelBorder};border-radius:999px;padding:4px 10px;font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:${isSelected ? '0 0 0 3px #1e293b, 0 10px 22px rgba(15,23,42,0.28)' : '0 5px 14px rgba(15,23,42,0.16)'};line-height:1.15;">
                    <span style="font-size:13px;line-height:1;">${emoji}</span>
                    <span>${lodging.mapLabelPrice}</span>
                  </div>
                  <div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:6px solid ${isSelected ? '#1e293b' : styleInfo.pastelBorder};margin-top:-1px;"></div>
                  <div style="width:10px;height:10px;background:${color};border:2px solid #ffffff;border-radius:50%;margin-top:1px;box-shadow:0 2px 6px rgba(15,23,42,0.25);"></div>
                </div>
              `,
              iconSize: [116, 46],
              iconAnchor: [58, 44],
              popupAnchor: [0, -44],
            })
          : L.divIcon({
              className: 'custom-div-marker',
              html: `
                <div style="display:flex;flex-direction:column;align-items:center;pointer-events:auto;${isSelected ? 'transform:scale(1.06);' : ''}">
                  <div style="background:${isSelected ? '#0f172a' : '#ffffff'};color:${isSelected ? '#ffffff' : '#0f172a'};border:2px solid ${color};border-radius:8px;padding:3px 7px;font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:${isSelected ? '0 0 0 3px #0f172a, 0 8px 18px rgba(15,23,42,0.28)' : '0 3px 10px rgba(15,23,42,0.2)'};line-height:1.2;">
                    ${lodging.mapLabelPrice}
                  </div>
                  <div style="width:12px;height:12px;background:${color};border:2px solid #ffffff;border-radius:50%;margin-top:2px;box-shadow:0 2px 5px rgba(0,0,0,0.3);"></div>
                </div>
              `,
              iconSize: [96, 36],
              iconAnchor: [48, 34],
              popupAnchor: [0, -34],
            });

        const popupHtml = `
          <div style="width:265px;padding:13px 15px;font-family:'DM Sans',sans-serif;color:#0f172a;background:${isCartoon ? '#fefefe' : '#ffffff'};">
            <div style="font-size:11px;font-weight:700;color:${color};margin-bottom:4px;">${isCartoon ? `${emoji} ` : ''}${lodging.statusLabel}</div>
            <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:14px;font-weight:700;line-height:1.25;margin-bottom:4px;">${lodging.name}</div>
            <div style="font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:700;color:#0f172a;margin-bottom:6px;">${lodging.priceText}</div>
            <div style="font-size:11.5px;color:#475569;margin-bottom:8px;">${lodging.address}</div>
            <div style="font-size:11.5px;color:#334155;border-top:1px solid #e2e8f0;padding-top:6px;">
              <strong>Kapasitas:</strong> ${lodging.roomsSummary}
            </div>
            <div style="font-size:11.5px;color:#334155;margin-top:4px;">
              <strong>Transit:</strong> ${lodging.transitHighlight}
            </div>
          </div>
        `;

        const marker = L.marker([lodging.lat, lodging.lng], {
          icon,
          zIndexOffset: isSelected ? 1000 : 300,
        }).bindPopup(popupHtml);

        marker.on('click', () => {
          onSelectLodging(lodging.id);
        });

        marker.addTo(lGroup);
      });
    }

    // 2. Main Destinations
    if (showMainDest) {
      DESTINATIONS.filter((d) => d.category === 'main').forEach((dest) => {
        const emoji = DEST_EMOJI[dest.id] || '📍';
        const icon = isCartoon
          ? L.divIcon({
              className: 'custom-div-marker',
              html: `
                <div style="display:inline-flex;align-items:center;gap:5px;background:#e0f2fe;border:2px solid #38bdf8;color:#0c4a6e;padding:3px 9px;border-radius:999px;font-size:10.5px;font-weight:700;white-space:nowrap;box-shadow:0 4px 12px rgba(2,132,199,0.22);">
                  <span style="font-size:13px;line-height:1;">${emoji}</span>
                  <span>H${dest.day} · ${dest.shortName}</span>
                </div>
              `,
              iconSize: [145, 26],
              iconAnchor: [20, 13],
              popupAnchor: [0, -14],
            })
          : L.divIcon({
              className: 'custom-div-marker',
              html: `
                <div style="display:flex;align-items:center;gap:5px;white-space:nowrap;">
                  <div style="width:14px;height:14px;background:#0284c7;border:2.5px solid #ffffff;border-radius:4px;box-shadow:0 2px 6px rgba(2,132,199,0.45);"></div>
                  <span style="background:rgba(255,255,255,0.95);border:1px solid #bae6fd;color:#0369a1;font-size:10.5px;font-weight:700;padding:1px 6px;border-radius:5px;box-shadow:0 1px 4px rgba(15,23,42,0.12);">
                    H${dest.day} · ${dest.shortName}
                  </span>
                </div>
              `,
              iconSize: [130, 22],
              iconAnchor: [7, 11],
              popupAnchor: [0, -12],
            });

        const distKm = haversineKm(selectedLodging.lat, selectedLodging.lng, dest.lat, dest.lng).toFixed(1);
        const popupHtml = `
          <div style="width:245px;padding:12px 14px;font-family:'DM Sans',sans-serif;color:#0f172a;">
            <div style="font-size:11px;font-weight:700;color:#0284c7;margin-bottom:3px;">${isCartoon ? `${emoji} ` : ''}Destinasi Utama · ${dest.timeWindow}</div>
            <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:13.5px;font-weight:700;margin-bottom:4px;">${dest.name}</div>
            <div style="font-size:11.5px;color:#475569;margin-bottom:6px;">${dest.description}</div>
            <div style="font-size:11px;color:#334155;border-top:1px solid #e2e8f0;padding-top:6px;">
              Jarak lurus dari <strong>${selectedLodging.shortName}</strong>: <span style="font-family:'JetBrains Mono',monospace;font-weight:700;">${distKm} km</span>
            </div>
          </div>
        `;

        L.marker([dest.lat, dest.lng], { icon, zIndexOffset: 200 }).bindPopup(popupHtml).addTo(mGroup);
      });
    }

    // 3. PCIM SB markers (Distinctive Indigo Diamond or Pastel Lavender Bubble)
    if (showPcim) {
      DESTINATIONS.filter((d) => d.category === 'pcim').forEach((dest) => {
        const icon = isCartoon
          ? L.divIcon({
              className: 'custom-div-marker',
              html: `
                <div style="display:inline-flex;align-items:center;gap:5px;background:#e0e7ff;border:2.5px solid #6366f1;color:#312e81;padding:3px 10px;border-radius:999px;font-size:10.5px;font-weight:800;white-space:nowrap;box-shadow:0 5px 14px rgba(79,70,229,0.28);">
                  <span style="font-size:13px;line-height:1;">🏢</span>
                  <span>${dest.shortName}</span>
                </div>
              `,
              iconSize: [148, 28],
              iconAnchor: [22, 14],
              popupAnchor: [0, -15],
            })
          : L.divIcon({
              className: 'custom-div-marker',
              html: `
                <div style="display:flex;align-items:center;gap:5px;white-space:nowrap;">
                  <div style="width:15px;height:15px;background:#4338ca;border:2.5px solid #ffffff;transform:rotate(45deg);border-radius:2px;box-shadow:0 2px 8px rgba(67,56,202,0.5);"></div>
                  <span style="background:#312e81;color:#ffffff;font-size:10.5px;font-weight:700;padding:2px 7px;border-radius:5px;box-shadow:0 2px 6px rgba(49,46,129,0.35);">
                    ${dest.shortName}
                  </span>
                </div>
              `,
              iconSize: [140, 24],
              iconAnchor: [8, 12],
              popupAnchor: [0, -14],
            });

        const distKm = haversineKm(selectedLodging.lat, selectedLodging.lng, dest.lat, dest.lng).toFixed(1);
        const popupHtml = `
          <div style="width:248px;padding:12px 14px;font-family:'DM Sans',sans-serif;color:#0f172a;">
            <div style="font-size:11px;font-weight:700;color:#4338ca;margin-bottom:3px;">${isCartoon ? '🏢 ' : ''}Kluster PCIM SB · ${dest.timeWindow}</div>
            <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:13.5px;font-weight:700;margin-bottom:4px;">${dest.name}</div>
            <div style="font-size:11.5px;color:#475569;margin-bottom:4px;">${dest.areaNote}</div>
            <div style="font-size:11.5px;color:#475569;margin-bottom:6px;">${dest.description}</div>
            <div style="font-size:11px;color:#334155;border-top:1px solid #e2e8f0;padding-top:6px;">
              Jarak lurus dari <strong>${selectedLodging.shortName}</strong>: <span style="font-family:'JetBrains Mono',monospace;font-weight:700;">${distKm} km</span>
            </div>
          </div>
        `;

        L.marker([dest.lat, dest.lng], { icon, zIndexOffset: 250 }).bindPopup(popupHtml).addTo(pGroup);
      });
    }

    // 4. Daily Route Polylines from selected lodging
    if (showRoutes) {
      const origin: [number, number] = [selectedLodging.lat, selectedLodging.lng];
      const byId = Object.fromEntries(DESTINATIONS.map((d) => [d.id, d]));

      const drawLine = (
        pts: [number, number][],
        color: string,
        dashArray?: string,
        weight = 2.6,
        label?: string,
        bend = 0.14
      ) => {
        const finalPts: [number, number][] = isCartoon
          ? pts.flatMap((pt, idx) => {
              if (idx === pts.length - 1) return [];
              const seg = buildCurvedSegment(pt, pts[idx + 1], idx % 2 === 0 ? bend : -bend);
              return idx === 0 ? seg : seg.slice(1);
            })
          : pts;

        const line = L.polyline(finalPts, {
          color,
          weight: isCartoon ? Math.max(4, weight + 1.4) : weight,
          opacity: isCartoon ? 0.9 : 0.85,
          dashArray: isCartoon ? '9, 9' : dashArray,
          lineCap: 'round',
          lineJoin: 'round',
        });
        if (label) {
          line.bindTooltip(label, { sticky: true, direction: 'top' });
        }
        line.addTo(rGroup);
      };

      if (routeDay === 'all' || routeDay === 1) {
        const klia = byId['klia'];
        drawLine(
          [[klia.lat, klia.lng], origin],
          isCartoon ? '#38bdf8' : '#0284c7',
          '6, 6',
          2.4,
          `${isCartoon ? '✈️ ' : ''}Hari 1: KLIA → ${selectedLodging.shortName}`,
          0.12
        );
      }
      if (routeDay === 'all' || routeDay === 2) {
        const kbri = byId['kbri'];
        const usim = byId['usim'];
        drawLine(
          [origin, [kbri.lat, kbri.lng], [usim.lat, usim.lng], origin],
          isCartoon ? '#14b8a6' : '#0d9488',
          undefined,
          2.6,
          `${isCartoon ? '🏛️ ' : ''}Hari 2: ${selectedLodging.shortName} → KBRI → USIM → Kembali`,
          0.16
        );
      }
      if (routeDay === 'all' || routeDay === 3) {
        const muzium = byId['muzium'];
        const putrajaya = byId['putrajaya'];
        drawLine(
          [origin, [muzium.lat, muzium.lng], [putrajaya.lat, putrajaya.lng], origin],
          isCartoon ? '#f59e0b' : '#d97706',
          '8, 5',
          2.6,
          `${isCartoon ? '🕌 ' : ''}Hari 3: ${selectedLodging.shortName} → Muzium Negara → Masjid Putra → Kembali`,
          -0.14
        );
      }
      if (routeDay === 'all' || routeDay === 4) {
        const pandan = byId['pcim-pandan'];
        const bharu = byId['pcim-bharu'];
        const kepong = byId['pcim-kepong'];
        const pcimColor = isCartoon ? '#818cf8' : '#4338ca';
        drawLine(
          [origin, [bharu.lat, bharu.lng]],
          pcimColor,
          '4, 5',
          2.2,
          `${isCartoon ? '🏢 ' : ''}Hari 4: ${selectedLodging.shortName} → PCIM Kg Bharu`,
          0.18
        );
        drawLine(
          [origin, [pandan.lat, pandan.lng]],
          pcimColor,
          '4, 5',
          2.2,
          `${isCartoon ? '🏢 ' : ''}Hari 4: ${selectedLodging.shortName} → PCIM Kg Pandan`,
          -0.18
        );
        drawLine(
          [origin, [kepong.lat, kepong.lng]],
          pcimColor,
          '4, 5',
          2.2,
          `${isCartoon ? '🏢 ' : ''}Hari 4: ${selectedLodging.shortName} → PCIM Kepong`,
          0.12
        );
        L.polygon(
          [
            [bharu.lat, bharu.lng],
            [pandan.lat, pandan.lng],
            [kepong.lat, kepong.lng],
          ],
          {
            color: pcimColor,
            weight: isCartoon ? 2 : 1.5,
            dashArray: '6, 8',
            fillColor: isCartoon ? '#a5b4fc' : '#6366f1',
            fillOpacity: isCartoon ? 0.14 : 0.08,
          }
        )
          .bindTooltip(`${isCartoon ? '🏢 ' : ''}Kluster 3 Lokasi PCIM SB (Hari 4)`, { sticky: true })
          .addTo(rGroup);
      }
    }
  }, [selectedLodgingId, selectedLodging, showLodgings, showMainDest, showPcim, showRoutes, routeDay, mapStyle, onSelectLodging]);

  const handleFocusKL = () => {
    mapRef.current?.flyTo([3.162, 101.708], 12, { duration: 0.7 });
  };

  const handleFocusAll = () => {
    const allPts: [number, number][] = [
      ...LODGINGS.map((l) => [l.lat, l.lng] as [number, number]),
      ...DESTINATIONS.map((d) => [d.lat, d.lng] as [number, number]),
    ];
    mapRef.current?.fitBounds(L.latLngBounds(allPts).pad(0.1), { duration: 0.7 });
  };

  const distanceToDestinations = useMemo(() => {
    return DESTINATIONS.map((dest) => ({
      ...dest,
      km: haversineKm(selectedLodging.lat, selectedLodging.lng, dest.lat, dest.lng),
    }));
  }, [selectedLodging]);

  const pcimIds = {
    bharu: DESTINATIONS.find((d) => d.id === 'pcim-bharu')!,
    pandan: DESTINATIONS.find((d) => d.id === 'pcim-pandan')!,
    kepong: DESTINATIONS.find((d) => d.id === 'pcim-kepong')!,
  };

  return (
    <div className="space-y-8">
      {/* Control Toolbar + Interactive Map Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left / Main Map Area */}
        <div className="xl:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          {/* Map Style Selector + Layer Controls Header */}
          <div className="p-4 border-b border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* 2-Mode Map Style Switcher */}
              <div
                className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
                role="group"
                aria-label="Pilih gaya peta"
              >
                <button
                  type="button"
                  onClick={() => setMapStyle('detail')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    mapStyle === 'detail'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  Peta Lengkap (Detail)
                </button>
                <button
                  type="button"
                  onClick={() => setMapStyle('cartoon')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    mapStyle === 'cartoon'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Smile className="w-3.5 h-3.5" />
                  Peta Ramah / Kartun
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleFocusKL}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title="Fokus ke pusat Kuala Lumpur & PCIM SB"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  Pusat KL
                </button>
                <button
                  type="button"
                  onClick={handleFocusAll}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title="Tampilkan semua titik termasuk KLIA & USIM"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  Semua (+KLIA)
                </button>
              </div>
            </div>

            {/* Layer Toggle Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowLodgings((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showLodgings
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                Penginapan (7)
              </button>
              <button
                type="button"
                onClick={() => setShowMainDest((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showMainDest
                    ? 'bg-sky-50 border-sky-200 text-sky-800'
                    : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                Destinasi Utama (5)
              </button>
              <button
                type="button"
                onClick={() => setShowPcim((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showPcim
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-800'
                    : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800'
                }`}
              >
                <Navigation className="w-3.5 h-3.5" />
                PCIM SB (3)
              </button>
              <button
                type="button"
                onClick={() => setShowRoutes((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showRoutes
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                <Route className="w-3.5 h-3.5" />
                Garis Rute Harian
              </button>
            </div>
          </div>

          {/* Route Day Filter Strip */}
          {showRoutes && (
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-600">
                Rute dari <strong className="text-slate-900">{selectedLodging.shortName}</strong>
                {mapStyle === 'cartoon' ? ' (garis lengkung pastel)' : ''}:
              </span>
              <div className="flex flex-wrap items-center gap-1 bg-slate-200/70 p-0.5 rounded-lg">
                {(
                  [
                    { id: 'all', label: 'Semua Hari' },
                    { id: 1, label: 'Hari 1 · KLIA' },
                    { id: 2, label: 'Hari 2 · KBRI/USIM' },
                    { id: 3, label: 'Hari 3 · Muzium/Putra' },
                    { id: 4, label: 'Hari 4 · PCIM SB' },
                  ] as { id: RouteDayFilter; label: string }[]
                ).map((item) => (
                  <button
                    key={String(item.id)}
                    type="button"
                    onClick={() => setRouteDay(item.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      routeDay === item.id
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Leaflet Map Container */}
          <div className={mapStyle === 'cartoon' ? 'map-style-cartoon' : ''}>
            <div
              ref={mapContainerRef}
              className="w-full h-[460px] lg:h-[540px] relative"
              aria-label="Peta interaktif penginapan, destinasi utama, dan PCIM SB di Kuala Lumpur"
            />
          </div>

          {/* Clean Color Legend */}
          <div className="px-4 py-3 bg-white border-t border-slate-200 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">Legenda:</span>
            <span className="inline-flex items-center gap-1.5">
              {mapStyle === 'cartoon' ? <span aria-hidden="true">🏨</span> : <span className="w-3 h-3 rounded-full bg-emerald-700 inline-block" />}
              Hemat / Rekomendasi
            </span>
            <span className="inline-flex items-center gap-1.5">
              {mapStyle === 'cartoon' ? <span aria-hidden="true">🏡</span> : <span className="w-3 h-3 rounded-full bg-amber-600 inline-block" />}
              Menengah
            </span>
            <span className="inline-flex items-center gap-1.5">
              {mapStyle === 'cartoon' ? <span aria-hidden="true">🏙️</span> : <span className="w-3 h-3 rounded-full bg-red-600 inline-block" />}
              Mahal / Premium (Di Atas Anggaran)
            </span>
            <span className="inline-flex items-center gap-1.5">
              {mapStyle === 'cartoon' ? <span aria-hidden="true">🛏️</span> : <span className="w-3 h-3 rounded-full bg-slate-500 inline-block" />}
              Pembanding Opsional
            </span>
            <span className="inline-flex items-center gap-1.5">
              {mapStyle === 'cartoon' ? <span aria-hidden="true">🏛️</span> : <span className="w-3 h-3 rounded-[3px] bg-sky-600 inline-block" />}
              Destinasi Utama (H1–H3)
            </span>
            <span className="inline-flex items-center gap-1.5">
              {mapStyle === 'cartoon' ? <span aria-hidden="true">🏢</span> : <span className="w-2.5 h-2.5 rotate-45 rounded-[1px] bg-indigo-700 inline-block" />}
              Kluster PCIM SB (H4)
            </span>
          </div>
        </div>

        {/* Right Side Panel: Selected Lodging Analysis */}
        <aside className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-2">Pilih Penginapan untuk Dianalisis</p>
            <div className="flex flex-wrap gap-1.5">
              {LODGINGS.map((l) => {
                const isSelected = l.id === selectedLodgingId;
                const s = STATUS_COLORS[l.status];
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => {
                      onSelectLodging(l.id);
                      mapRef.current?.panTo([l.lat, l.lng], { animate: true, duration: 0.45 });
                    }}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : `bg-white ${s.border} text-slate-700 hover:bg-slate-50`
                    }`}
                  >
                    {mapStyle === 'cartoon' ? `${LODGING_EMOJI[l.id] || ''} ` : ''}
                    {l.shortName}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className={`font-semibold ${STATUS_COLORS[selectedLodging.status].text}`}>
                {selectedLodging.statusLabel}
              </span>
              <span className="text-slate-500 font-mono tabular-nums">{selectedLodging.areaLabel}</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 leading-snug">{selectedLodging.name}</h2>
            <div className="flex items-baseline gap-2">
              <span className="font-mono tabular-nums text-base font-bold text-slate-900">
                {selectedLodging.priceText}
              </span>
              {selectedLodging.pricePerPerson && (
                <span className="text-xs text-slate-500 font-mono tabular-nums">
                  · ~Rp{selectedLodging.pricePerPerson.toLocaleString('id-ID')}/org
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{selectedLodging.address}</p>
            {selectedLodging.link && (
              <a
                href={selectedLodging.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800 hover:underline pt-1"
              >
                Buka tautan properti
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          {/* Sekitar Lokasi Ada Apa */}
          <div className="pt-4 border-t border-slate-200 space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">Sekitar Lokasi Ada Apa</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{selectedLodging.aroundSummary}</p>
            <p className="text-xs font-medium text-slate-800 pt-1">
              Akses utama: <span className="font-normal text-slate-600">{selectedLodging.transitHighlight}</span>
            </p>
          </div>

          {/* Kedekatan ke 3 PCIM SB */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Kedekatan ke 3 PCIM SB (Hari 4)</h3>
            <div className="space-y-2.5">
              {(
                [
                  { key: 'kampungBharu', label: 'PCIM SB Kampung Bharu', dest: pcimIds.bharu },
                  { key: 'kampungPandan', label: 'PCIM SB Kampung Pandan', dest: pcimIds.pandan },
                  { key: 'kepong', label: 'PCIM SB Kepong', dest: pcimIds.kepong },
                ] as const
              ).map((item) => {
                const prox = selectedLodging.pcimProximity[item.key];
                const km = haversineKm(selectedLodging.lat, selectedLodging.lng, item.dest.lat, item.dest.lng);
                return (
                  <div key={item.key} className="pb-2.5 border-b border-slate-100 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-900">{item.label}</span>
                      <span className="font-mono tabular-nums text-slate-500">{km.toFixed(1)} km*</span>
                    </div>
                    <div className="mt-0.5 text-xs">
                      <span className={PROXIMITY_STYLE[prox.level]}>{prox.label}</span>
                      <span className="text-slate-400 mx-1.5">·</span>
                      <span className="text-slate-600">{prox.note}</span>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400">
              *Jarak garis lurus (Haversine) berdasarkan koordinat lokasi; waktu tempuh aktual bergantung lalu lintas &amp; rute transit.
            </p>
          </div>
        </aside>
      </div>

      {/* Straight-line distance matrix + Timeline Hari 1-4 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Distance Summary Table for Selected Lodging */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="text-base font-bold text-slate-900">
              Estimasi Jarak dari {selectedLodging.shortName}
            </h3>
            <span className="text-xs text-slate-500">Garis lurus (km)</span>
          </div>
          <div className="divide-y divide-slate-100">
            {distanceToDestinations.map((d) => (
              <div key={d.id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className={d.category === 'pcim' ? 'text-indigo-700 font-semibold' : 'text-sky-700 font-semibold'}>
                      {d.category === 'pcim' ? 'PCIM SB · H4' : `Hari ${d.day}`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{d.areaNote}</span>
                  </div>
                  <p className="text-sm font-medium text-slate-900 truncate">{d.name}</p>
                </div>
                <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 shrink-0">
                  {d.km.toFixed(1)} km
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline Hari 1-4 & Evaluation */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="text-base font-bold text-slate-900">
              Timeline Kegiatan (MYT) &amp; Evaluasi {selectedLodging.shortName}
            </h3>
            <span className="text-xs text-slate-500 inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              28–31 Jan 2027
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {TIMELINE_DAYS.map((day) => {
              const evalKey = `day${day.day}` as keyof Lodging['routeEval'];
              return (
                <div key={day.day} className="border border-slate-200 rounded-lg p-4 flex flex-col justify-between bg-slate-50/50">
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                      <span className="font-semibold" style={{ color: day.color }}>
                        Hari {day.day}
                      </span>
                      <span className="font-mono tabular-nums">{day.dateLabel}</span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 mb-2.5">{day.title}</h4>
                    <ul className="space-y-1.5 mb-3">
                      {day.segments.map((seg, i) => (
                        <li key={i} className="flex items-baseline gap-2 text-xs text-slate-700">
                          <span className="font-mono tabular-nums text-slate-500 shrink-0">{seg.time}</span>
                          <span>{seg.activity}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-xs text-slate-600 pt-2.5 border-t border-slate-200 leading-relaxed">
                    <strong className="text-slate-800">Evaluasi:</strong> {selectedLodging.routeEval[evalKey]}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Comparative PCIM SB Cluster Matrix */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Analisis Komparatif Kluster PCIM SB (Hari 4 · 31 Jan 2027)
            </h3>
            <p className="text-sm text-slate-600 mt-1 max-w-3xl">
              Tiga titik PCIM SB tersebar di barat laut (Kepong), utara-tengah (Kampung Bharu), dan timur-tenggara (Kampung Pandan). Tidak ada satu penginapan tepat di tengah ketiganya — klik baris untuk menyorot di peta.
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 whitespace-nowrap">Penginapan</th>
                <th className="py-3 px-4 whitespace-nowrap">PCIM Kg Bharu</th>
                <th className="py-3 px-4 whitespace-nowrap">PCIM Kg Pandan</th>
                <th className="py-3 px-4 whitespace-nowrap">PCIM Kepong</th>
                <th className="py-3 px-4 whitespace-nowrap text-right">Rata-rata Jarak</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {LODGINGS.filter((l) => !l.isOptional).map((l) => {
                const dBharu = haversineKm(l.lat, l.lng, pcimIds.bharu.lat, pcimIds.bharu.lng);
                const dPandan = haversineKm(l.lat, l.lng, pcimIds.pandan.lat, pcimIds.pandan.lng);
                const dKepong = haversineKm(l.lat, l.lng, pcimIds.kepong.lat, pcimIds.kepong.lng);
                const avg = (dBharu + dPandan + dKepong) / 3;
                const isSelected = l.id === selectedLodgingId;
                return (
                  <tr
                    key={l.id}
                    onClick={() => onSelectLodging(l.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">
                      <span className="inline-flex items-center gap-2">
                        {l.shortName}
                        {l.status === 'premium' && (
                          <span className="text-[11px] font-medium text-red-700">(Premium)</span>
                        )}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={PROXIMITY_STYLE[l.pcimProximity.kampungBharu.level]}>
                        {l.pcimProximity.kampungBharu.label}
                      </span>
                      <span className="font-mono tabular-nums text-xs text-slate-500 ml-2">{dBharu.toFixed(1)} km</span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={PROXIMITY_STYLE[l.pcimProximity.kampungPandan.level]}>
                        {l.pcimProximity.kampungPandan.label}
                      </span>
                      <span className="font-mono tabular-nums text-xs text-slate-500 ml-2">{dPandan.toFixed(1)} km</span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={PROXIMITY_STYLE[l.pcimProximity.kepong.level]}>
                        {l.pcimProximity.kepong.label}
                      </span>
                      <span className="font-mono tabular-nums text-xs text-slate-500 ml-2">{dKepong.toFixed(1)} km</span>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums font-semibold text-slate-900 text-right whitespace-nowrap">
                      {avg.toFixed(1)} km
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="p-4 bg-slate-50 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-700">
          <div className="flex items-start gap-2">
            <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <p>
              <strong>Revopackers &amp; SOHO</strong> paling unggul untuk kombinasi Kampung Bharu + Kampung Pandan.
            </p>
          </div>
          <div className="flex items-start gap-2">
            <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <p>
              <strong>Setapak &amp; Rumah HAMKA</strong> paling unggul untuk kombinasi Kepong + Kampung Bharu (koridor utara).
            </p>
          </div>
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p>
              <strong>Comfy Ampang</strong> seimbang untuk Kampung Pandan + Kampung Bharu, namun menuju Kepong harus melalui MRR2.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
