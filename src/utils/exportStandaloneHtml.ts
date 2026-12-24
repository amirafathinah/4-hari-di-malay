import { DESTINATIONS, LODGINGS, ROOM_ALLOCATION_PLANS, TIMELINE_DAYS } from '../data/klData';
import {
  CARTOON_ISLANDS,
  CARTOON_RIVERS,
  CARTOON_ROADS,
  FOREST_ZONES,
  PENINSULAR_MAINLAND_COORDS,
  URBAN_GLOW_ZONES,
} from './cartoonMapLayer';

function escapeJsonForScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function downloadStandaloneHtml(): void {
  const cartoonData = {
    mainland: PENINSULAR_MAINLAND_COORDS,
    islands: CARTOON_ISLANDS,
    forests: FOREST_ZONES,
    urban: URBAN_GLOW_ZONES,
    rivers: CARTOON_RIVERS,
    roads: CARTOON_ROADS,
  };

  const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Analisis Penginapan & Rute KKN INTERNASIONAL MALAYSIA 40 — 20 Orang</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=JetBrains+Mono:wght@500;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet" />
  <style>
    body { font-family: 'DM Sans', sans-serif; }
    h1, h2, h3, h4 { font-family: 'Plus Jakarta Sans', sans-serif; }
    .font-mono { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }
    .custom-div-marker { background: transparent; border: none; }
    .map-style-cartoon .leaflet-container { background: #8fd3fe; }
    .map-style-cartoon .leaflet-popup-content-wrapper { border-radius: 18px; border: 2px solid #e0e7ff; box-shadow: 0 14px 32px -8px rgba(79,70,229,0.2); }
    .map-style-cartoon .leaflet-tooltip { border-radius: 999px; border: 2px solid #fff; background: rgba(255,255,255,0.96); font-weight: 600; padding: 4px 10px; box-shadow: 0 6px 16px rgba(15,23,42,0.14); }
  </style>
</head>
<body class="bg-slate-50 text-slate-900">
  <header class="bg-white border-b border-slate-200 sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
      <div class="font-bold text-lg text-slate-900 whitespace-nowrap">KL 2027</div>
      <nav class="flex items-center gap-4 text-sm font-medium">
        <button data-tab="map" class="tab-btn text-slate-900 border-b-2 border-emerald-700 py-5 whitespace-nowrap">Peta & Rute</button>
        <button data-tab="compare" class="tab-btn text-slate-500 py-5 whitespace-nowrap">Perbandingan</button>
        <button data-tab="rooms" class="tab-btn text-slate-500 py-5 whitespace-nowrap">Simulasi Kamar</button>
      </nav>
      <button onclick="window.print()" class="px-3.5 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg whitespace-nowrap">Cetak</button>
    </div>
  </header>

  <main class="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-8">
    <div>
      <p class="text-xs text-slate-500 font-medium mb-1">28–31 Januari 2027 · 3 Malam · 20 Peserta (1 Dosen Pria, 1 Dosen Wanita, 15 Mahasiswi, 3 Mahasiswa)</p>
      <h1 class="text-2xl md:text-4xl font-extrabold tracking-tight text-slate-900">Analisis Penginapan & Rute KKN INTERNASIONAL MALAYSIA 40 — 20 Orang</h1>
    </div>

    <section id="panel-map" class="tab-panel space-y-6">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div class="p-3 border-b border-slate-200 space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                <button id="style-detail" class="px-3 py-1.5 text-xs font-semibold rounded-md bg-white text-slate-900 shadow-sm">Peta Lengkap (Detail)</button>
                <button id="style-cartoon" class="px-3 py-1.5 text-xs font-semibold rounded-md text-slate-600">Peta Ramah / Kartun</button>
              </div>
              <div class="flex gap-1.5">
                <button id="focus-kl" class="px-2.5 py-1.5 text-xs font-medium bg-slate-100 rounded-lg">Pusat KL</button>
                <button id="focus-all" class="px-2.5 py-1.5 text-xs font-medium bg-slate-100 rounded-lg">Semua (+KLIA)</button>
              </div>
            </div>
            <div class="flex flex-wrap gap-2">
              <button id="toggle-lodgings" class="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800">Penginapan (7)</button>
              <button id="toggle-dest" class="px-3 py-1.5 text-xs font-semibold rounded-lg bg-sky-50 border border-sky-200 text-sky-800">Destinasi Utama (5)</button>
              <button id="toggle-pcim" class="px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-800">PCIM SB (3)</button>
              <button id="toggle-routes" class="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white">Garis Rute Harian</button>
            </div>
          </div>
          <div id="map-wrap"><div id="map" class="w-full h-[500px]"></div></div>
          <div id="legend-strip" class="px-4 py-3 text-xs text-slate-600 flex flex-wrap gap-4 border-t border-slate-200"></div>
        </div>
        <aside class="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div class="flex flex-wrap gap-1.5" id="lodging-picker"></div>
          <div id="lodging-detail" class="space-y-3 pt-3 border-t border-slate-200"></div>
        </aside>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" id="timeline-cards"></div>
    </section>

    <section id="panel-compare" class="tab-panel hidden space-y-6">
      <div class="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-900">
        <strong>Pembanding Awal · Di Atas Anggaran:</strong> SOHO Suites KLCC merupakan kategori <strong>Premium — Melebihi Target Anggaran (Rp25,5 Juta)</strong> sehingga tetap dicantumkan sebagai tolok ukur lokasi dan kenyamanan.
      </div>
      <div id="review-cards" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"></div>
      <div class="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table class="w-full text-xs text-left min-w-[1000px]" id="compare-table"></table>
      </div>
    </section>

    <section id="panel-rooms" class="tab-panel hidden space-y-6">
      <div id="room-plans" class="grid grid-cols-1 md:grid-cols-2 gap-6"></div>
      <div class="bg-slate-900 text-white rounded-xl p-6 space-y-3">
        <h2 class="text-xl font-bold">Kesimpulan & Rekomendasi Akhir</h2>
        <p class="text-sm text-slate-300"><strong>Jika mutlak harga:</strong> Setapak TerataiMewahApart (Rp6,1 Juta) atau Rumah HAMKA Malaysia (Rp7 Juta).</p>
        <p class="text-sm text-slate-300"><strong>Jika mengutamakan rute KL + 3 PCIM SB + privasi dosen wanita + pemisahan gender rapi:</strong> Revopackers 12 Unit (Rp8.188.933) atau Comfy Big Group Stay Ampang (Rp12 Juta).</p>
      </div>
    </section>
  </main>

  <footer class="border-t border-slate-200 bg-white mt-8">
    <div class="max-w-7xl mx-auto px-4 md:px-6 py-4 text-xs text-slate-500">
      KKN Internasional Malaysia 40 · Peta Detail (OpenStreetMap) & Peta Ramah/Kartun 100% Lokal (tanpa API key).
    </div>
  </footer>

  <script>
    const LODGINGS = ${escapeJsonForScript(LODGINGS)};
    const DESTINATIONS = ${escapeJsonForScript(DESTINATIONS)};
    const TIMELINE = ${escapeJsonForScript(TIMELINE_DAYS)};
    const ROOM_PLANS = ${escapeJsonForScript(ROOM_ALLOCATION_PLANS)};
    const CARTOON_GEO = ${escapeJsonForScript(cartoonData)};

    const COLORS = { recommended: '#15803d', budget: '#16a34a', medium: '#d97706', premium: '#dc2626', reference: '#64748b' };
    const PASTEL = { recommended: ['#dcfce7','#22c55e'], budget: ['#ecfccb','#65a30d'], medium: ['#fef3c7','#f59e0b'], premium: ['#fee2e2','#f87171'], reference: ['#f1f5f9','#94a3b8'] };
    const L_EMOJI = { revopackers:'🏨', setapak:'🏢', hamka:'🏠', ampang:'🏡', cheras:'🏢', soho:'🏙️', seedspv12:'🛏️' };
    const D_EMOJI = { klia:'✈️', kbri:'🏛️', usim:'🎓', muzium:'🏺', putrajaya:'🕌', 'pcim-pandan':'🏢', 'pcim-bharu':'🏢', 'pcim-kepong':'🏢' };

    const HILL_SVG = '<svg width="46" height="28" viewBox="0 0 46 28" fill="none"><path d="M2 26C7 10 15 6 22 26H2Z" fill="#69db7c" stroke="#2f9e44" stroke-width="2" stroke-linejoin="round"/><path d="M16 26C23 4 34 4 44 26H16Z" fill="#51cf66" stroke="#2b8a3e" stroke-width="2" stroke-linejoin="round"/></svg>';
    const TREE_SVG = '<svg width="26" height="30" viewBox="0 0 26 30" fill="none"><rect x="11" y="19" width="4" height="9" rx="1.5" fill="#9c6644"/><circle cx="13" cy="12" r="8.5" fill="#51cf66" stroke="#2b8a3e" stroke-width="1.8"/></svg>';
    const CLOUD_SVG = '<svg width="64" height="32" viewBox="0 0 64 32" fill="none"><path d="M16 26H48C54 26 58 22 58 17C58 12.5 54.5 9 50 8.5C48.5 3.8 44 1 39 1C33.5 1 28.8 4.4 27 9.2C25.5 8.5 23.8 8 22 8C16.5 8 12 12 12 17C8 17.5 6 20 6 22.5C6 24.8 8.5 26 16 26Z" fill="#ffffff" fill-opacity="0.88" stroke="#a5d8ff" stroke-width="2"/></svg>';

    let selectedId = 'revopackers';
    let mapStyle = 'detail';
    let showL = true, showD = true, showP = true, showR = true;

    const map = L.map('map').setView([3.155, 101.71], 12);
    const cartoonPane = map.createPane('cartoonLandPane');
    cartoonPane.style.zIndex = '250';
    cartoonPane.style.pointerEvents = 'none';

    let baseLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors', maxZoom: 19 }).addTo(map);
    let cartoonLand = null;
    const lGroup = L.layerGroup().addTo(map);
    const dGroup = L.layerGroup().addTo(map);
    const pGroup = L.layerGroup().addTo(map);
    const rGroup = L.layerGroup().addTo(map);

    function createLocalCartoonSea() {
      const SeaLayer = L.GridLayer.extend({
        createTile(coords) {
          const tile = document.createElement('canvas');
          const s = this.getTileSize();
          tile.width = s.x; tile.height = s.y;
          const ctx = tile.getContext('2d');
          ctx.fillStyle = '#8fd3fe';
          ctx.fillRect(0, 0, s.x, s.y);
          const seed = (coords.x * 31 + coords.y * 17) & 7;
          ctx.strokeStyle = 'rgba(255,255,255,0.48)';
          ctx.lineWidth = 2.2; ctx.lineCap = 'round';
          [34,88,146,204,240].forEach((y, ri) => {
            const ox = ((ri*47 + seed*19) % 72) - 10;
            for (let x=ox; x<s.x+40; x+=84) {
              ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+12,y-7,x+24,y); ctx.quadraticCurveTo(x+36,y+7,x+48,y); ctx.stroke();
            }
          });
          return tile;
        }
      });
      return new SeaLayer({ attribution: 'Peta Ramah / Kartun (100% Lokal · Tanpa API Key)', maxZoom: 20 });
    }

    function createLocalCartoonLand() {
      const g = L.layerGroup();
      L.polygon(CARTOON_GEO.mainland, { pane:'cartoonLandPane', interactive:false, stroke:true, color:'#63e6be', opacity:0.45, weight:26, lineJoin:'round', fill:false }).addTo(g);
      L.polygon(CARTOON_GEO.mainland, { pane:'cartoonLandPane', interactive:false, color:'#ffe8a3', weight:14, lineJoin:'round', fillColor:'#ffe8a3', fillOpacity:1 }).addTo(g);
      L.polygon(CARTOON_GEO.mainland, { pane:'cartoonLandPane', interactive:false, color:'#40c057', weight:4, lineJoin:'round', fillColor:'#b2f2bb', fillOpacity:1 }).addTo(g);
      CARTOON_GEO.islands.forEach(c => {
        L.polygon(c, { pane:'cartoonLandPane', interactive:false, color:'#ffe8a3', weight:8, fillColor:'#b2f2bb', fillOpacity:1 }).addTo(g);
        L.polygon(c, { pane:'cartoonLandPane', interactive:false, color:'#40c057', weight:2.5, fillColor:'#b2f2bb', fillOpacity:1 }).addTo(g);
      });
      CARTOON_GEO.forests.forEach(c => L.polygon(c, { pane:'cartoonLandPane', interactive:false, color:'#69db7c', weight:2, fillColor:'#8ce99a', fillOpacity:0.72 }).addTo(g));
      CARTOON_GEO.urban.forEach(z => L.circle(z.center, { pane:'cartoonLandPane', interactive:false, radius:z.radiusM, stroke:false, fillColor:z.fill, fillOpacity:0.52 }).addTo(g));
      CARTOON_GEO.rivers.forEach(pts => L.polyline(pts, { pane:'cartoonLandPane', interactive:false, color:'#74c0fc', weight:6, opacity:0.85, lineCap:'round' }).addTo(g));
      CARTOON_GEO.roads.forEach(pts => {
        L.polyline(pts, { pane:'cartoonLandPane', interactive:false, color:'#fff', weight:7, opacity:0.9, lineCap:'round' }).addTo(g);
        L.polyline(pts, { pane:'cartoonLandPane', interactive:false, color:'#ffd8a8', weight:3.5, opacity:0.95, lineCap:'round' }).addTo(g);
      });
      [[3.27,101.81],[3.16,101.84],[3.04,101.84],[3.255,101.58],[2.89,101.87]].forEach(pt => L.marker(pt, { pane:'cartoonLandPane', interactive:false, icon:L.divIcon({ className:'custom-div-marker', html:HILL_SVG, iconSize:[46,28], iconAnchor:[23,20] }) }).addTo(g));
      [[3.21,101.79],[3.09,101.80],[2.99,101.80],[3.24,101.62],[3.12,101.57],[2.82,101.62],[2.79,101.84]].forEach(pt => L.marker(pt, { pane:'cartoonLandPane', interactive:false, icon:L.divIcon({ className:'custom-div-marker', html:TREE_SVG, iconSize:[26,30], iconAnchor:[13,26] }) }).addTo(g));
      [[3.18,101.18],[2.92,101.15],[2.72,101.30],[3.32,101.10]].forEach(pt => L.marker(pt, { pane:'cartoonLandPane', interactive:false, icon:L.divIcon({ className:'custom-div-marker', html:CLOUD_SVG, iconSize:[64,32], iconAnchor:[32,16] }) }).addTo(g));
      L.marker([3.06,101.14], { pane:'cartoonLandPane', interactive:false, icon:L.divIcon({ className:'custom-div-marker', html:'<div style="color:#1971c2;font-style:italic;font-weight:700;font-size:13px;white-space:nowrap;">Selat Melaka</div>', iconSize:[110,20], iconAnchor:[55,10] }) }).addTo(g);
      return g;
    }

    function curved(a, b, bend) {
      const pts = [], midLat = (a[0]+b[0])/2 - (b[1]-a[1])*bend, midLng = (a[1]+b[1])/2 + (b[0]-a[0])*bend;
      for (let i=0;i<=18;i++){ const t=i/18, iv=1-t; pts.push([iv*iv*a[0]+2*iv*t*midLat+t*t*b[0], iv*iv*a[1]+2*iv*t*midLng+t*t*b[1]]); }
      return pts;
    }

    function applyBase() {
      if (baseLayer) { map.removeLayer(baseLayer); baseLayer = null; }
      if (cartoonLand) { map.removeLayer(cartoonLand); cartoonLand = null; }
      if (mapStyle === 'cartoon') {
        baseLayer = createLocalCartoonSea().addTo(map);
        cartoonLand = createLocalCartoonLand().addTo(map);
        document.getElementById('map-wrap').classList.add('map-style-cartoon');
      } else {
        baseLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors', maxZoom: 19 }).addTo(map);
        baseLayer.bringToBack();
        document.getElementById('map-wrap').classList.remove('map-style-cartoon');
      }
    }

    function renderMap() {
      lGroup.clearLayers(); dGroup.clearLayers(); pGroup.clearLayers(); rGroup.clearLayers();
      const sel = LODGINGS.find(x => x.id === selectedId) || LODGINGS[0];
      const cart = mapStyle === 'cartoon';
      document.getElementById('legend-strip').innerHTML =
        '<span>'+(cart?'🏨':'<strong class="text-emerald-700">●</strong>')+' Hemat / Rekomendasi</span>'+
        '<span>'+(cart?'🏡':'<strong class="text-amber-600">●</strong>')+' Menengah</span>'+
        '<span>'+(cart?'🏙️':'<strong class="text-red-600">●</strong>')+' Mahal / Premium (Di Atas Anggaran)</span>'+
        '<span>'+(cart?'🏛️':'<strong class="text-sky-600">■</strong>')+' Destinasi Utama</span>'+
        '<span>'+(cart?'🏢':'<strong class="text-indigo-700">◆</strong>')+' Kluster PCIM SB (Hari 4)</span>';

      if (showL) {
        LODGINGS.forEach(l => {
          const c = COLORS[l.status], p = PASTEL[l.status], em = L_EMOJI[l.id] || '🏨';
          const isSel = l.id === selectedId;
          const html = cart
            ? '<div style="display:inline-flex;align-items:center;gap:4px;background:'+(isSel?'#1e293b':p[0])+';color:'+(isSel?'#fff':'#0f172a')+';border:2.5px solid '+(isSel?'#fff':p[1])+';border-radius:999px;padding:4px 10px;font-family:JetBrains Mono,monospace;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 5px 14px rgba(15,23,42,0.18);">'+em+' '+l.mapLabelPrice+'</div>'
            : '<div style="background:'+(isSel?'#0f172a':'#fff')+';color:'+(isSel?'#fff':'#0f172a')+';border:2px solid '+c+';border-radius:6px;padding:2px 6px;font-family:JetBrains Mono,monospace;font-size:11px;font-weight:700;white-space:nowrap;">'+l.mapLabelPrice+'</div>';
          L.marker([l.lat, l.lng], { icon: L.divIcon({ className:'custom-div-marker', html, iconSize:[100,28], iconAnchor:[50,14] }), zIndexOffset: isSel?1000:300 }).bindPopup('<strong>'+(cart?em+' ':'')+l.name+'</strong><br/>'+l.priceText+'<br/>'+l.address).on('click', () => { selectedId = l.id; renderAll(); }).addTo(lGroup);
        });
      }
      if (showD) {
        DESTINATIONS.filter(x => x.category === 'main').forEach(d => {
          const em = D_EMOJI[d.id] || '📍';
          const html = cart
            ? '<div style="background:#e0f2fe;border:2px solid #38bdf8;color:#0c4a6e;font-size:10.5px;font-weight:700;padding:3px 9px;border-radius:999px;white-space:nowrap;box-shadow:0 4px 12px rgba(2,132,199,0.2);">'+em+' H'+d.day+' '+d.shortName+'</div>'
            : '<div style="background:#0284c7;color:#fff;font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px;white-space:nowrap;">H'+d.day+' '+d.shortName+'</div>';
          L.marker([d.lat, d.lng], { icon: L.divIcon({ className:'custom-div-marker', html }), zIndexOffset:200 }).bindPopup('<strong>'+(cart?em+' ':'')+d.name+'</strong><br/>'+d.timeWindow).addTo(dGroup);
        });
      }
      if (showP) {
        DESTINATIONS.filter(x => x.category === 'pcim').forEach(d => {
          const html = cart
            ? '<div style="background:#e0e7ff;border:2.5px solid #6366f1;color:#312e81;font-size:10.5px;font-weight:800;padding:3px 10px;border-radius:999px;white-space:nowrap;box-shadow:0 5px 14px rgba(79,70,229,0.25);">🏢 '+d.shortName+'</div>'
            : '<div style="background:#312e81;color:#fff;font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px;white-space:nowrap;">◆ '+d.shortName+'</div>';
          L.marker([d.lat, d.lng], { icon: L.divIcon({ className:'custom-div-marker', html }), zIndexOffset:250 }).bindPopup('<strong>'+(cart?'🏢 ':'')+d.name+'</strong><br/>'+d.areaNote).addTo(pGroup);
        });
      }
      if (showR) {
        const o = [sel.lat, sel.lng];
        const byId = Object.fromEntries(DESTINATIONS.map(d => [d.id, d]));
        const drawSeg = (a, b, col, bend) => L.polyline(cart ? curved(a, b, bend) : [a, b], { color: col, weight: cart ? 4 : 2.3, dashArray: cart ? '9,9' : '5,5', lineCap: 'round' }).addTo(rGroup);
        drawSeg([byId.klia.lat, byId.klia.lng], o, cart?'#0ea5e9':'#0284c7', 0.12);
        drawSeg(o, [byId.kbri.lat, byId.kbri.lng], cart?'#14b8a6':'#0d9488', 0.16);
        drawSeg([byId.kbri.lat, byId.kbri.lng], [byId.usim.lat, byId.usim.lng], cart?'#14b8a6':'#0d9488', -0.14);
        drawSeg(o, [byId.muzium.lat, byId.muzium.lng], cart?'#f59e0b':'#d97706', -0.14);
        drawSeg([byId.muzium.lat, byId.muzium.lng], [byId.putrajaya.lat, byId.putrajaya.lng], cart?'#f59e0b':'#d97706', 0.15);
        ['pcim-bharu','pcim-pandan','pcim-kepong'].forEach((k,i) => drawSeg(o, [byId[k].lat, byId[k].lng], cart?'#6366f1':'#4338ca', i%2===0?0.16:-0.16));
      }
    }

    function renderDetail() {
      const sel = LODGINGS.find(x => x.id === selectedId) || LODGINGS[0];
      document.getElementById('lodging-picker').innerHTML = LODGINGS.map(l => '<button onclick="selectLodging(\\''+l.id+'\\')" class="px-2.5 py-1 text-xs rounded-lg border '+(l.id===selectedId?'bg-slate-900 text-white border-slate-900':'bg-white border-slate-200 text-slate-700')+'">'+l.shortName+'</button>').join('');
      document.getElementById('lodging-detail').innerHTML = '<div class="text-xs font-bold" style="color:'+COLORS[sel.status]+'">'+sel.statusLabel+'</div><h2 class="text-lg font-bold">'+sel.name+'</h2><div class="font-mono text-sm font-bold">'+sel.priceText+'</div><p class="text-xs text-slate-600">'+sel.aroundSummary+'</p><div class="text-xs space-y-1 pt-2 border-t border-slate-100"><div><strong>PCIM Kg Bharu:</strong> '+sel.pcimProximity.kampungBharu.label+'</div><div><strong>PCIM Kg Pandan:</strong> '+sel.pcimProximity.kampungPandan.label+'</div><div><strong>PCIM Kepong:</strong> '+sel.pcimProximity.kepong.label+'</div></div>';
      document.getElementById('timeline-cards').innerHTML = TIMELINE.map(t => '<div class="bg-white border border-slate-200 rounded-xl p-4"><div class="text-xs font-bold" style="color:'+t.color+'">Hari '+t.day+' · '+t.dateLabel+'</div><h3 class="text-sm font-bold mt-1 mb-2">'+t.title+'</h3><p class="text-xs text-slate-600">'+sel.routeEval['day'+t.day]+'</p></div>').join('');
    }

    function renderStaticTabs() {
      document.getElementById('review-cards').innerHTML = LODGINGS.filter(l => !l.isOptional).map(l => {
        const sc = (l.scores.price*0.5 + l.scores.location*0.3 + l.scores.comfort*0.2).toFixed(1);
        return '<div class="bg-white border border-slate-200 rounded-xl p-5 space-y-2"><div class="flex justify-between text-xs"><span class="font-semibold" style="color:'+COLORS[l.status]+'">'+l.statusLabel+'</span><span class="font-mono font-bold">'+sc+'</span></div><h3 class="font-bold text-base">'+l.name+'</h3><div class="font-mono text-sm">'+l.priceText+'</div><p class="text-xs text-slate-600"><strong>Plus:</strong> '+l.pros[0]+'</p><p class="text-xs text-slate-600"><strong>Minus:</strong> '+l.cons[0]+'</p></div>';
      }).join('');
      document.getElementById('compare-table').innerHTML = '<thead class="bg-slate-50 border-b border-slate-200"><tr><th class="p-3">Nama</th><th class="p-3">Harga</th><th class="p-3">Lokasi</th><th class="p-3">Kamar & KM</th><th class="p-3">Fasilitas</th><th class="p-3">Plus</th><th class="p-3">Minus</th></tr></thead><tbody class="divide-y divide-slate-100">'+LODGINGS.map(l => '<tr><td class="p-3 font-bold">'+l.name+'</td><td class="p-3 font-mono">'+l.priceText+'</td><td class="p-3">'+l.address+'</td><td class="p-3">'+l.roomsAndBaths.join('; ')+'</td><td class="p-3">'+l.facilities.join(', ')+'</td><td class="p-3">'+l.pros.join(' ')+'</td><td class="p-3">'+l.cons.join(' ')+'</td></tr>').join('')+'</tbody>';
      document.getElementById('room-plans').innerHTML = ROOM_PLANS.map(p => '<div class="bg-white border border-slate-200 rounded-xl p-5 space-y-3"><div class="flex justify-between text-xs font-bold"><span class="text-emerald-700 font-mono">'+p.priceLabel+'</span><span>Pemisahan: '+p.genderSeparationQuality+'</span></div><h3 class="text-lg font-bold">'+p.title+'</h3><p class="text-xs text-slate-600">'+p.summaryNote+'</p><div class="grid grid-cols-2 gap-2">'+p.rooms.map(r => '<div class="p-2.5 rounded-lg border text-xs '+(r.gender==='male'?'bg-sky-50 border-sky-200':'bg-rose-50 border-rose-200')+'"><strong>'+r.label+'</strong> ('+r.capacity+' org)<br/>'+r.occupants.join(' + ')+'</div>').join('')+'</div></div>').join('');
    }

    function selectLodging(id) { selectedId = id; renderAll(); }
    function renderAll() { renderMap(); renderDetail(); }

    document.getElementById('style-detail').onclick = () => {
      mapStyle = 'detail';
      document.getElementById('style-detail').className = 'px-3 py-1.5 text-xs font-semibold rounded-md bg-white text-slate-900 shadow-sm';
      document.getElementById('style-cartoon').className = 'px-3 py-1.5 text-xs font-semibold rounded-md text-slate-600';
      applyBase(); renderMap();
    };
    document.getElementById('style-cartoon').onclick = () => {
      mapStyle = 'cartoon';
      document.getElementById('style-cartoon').className = 'px-3 py-1.5 text-xs font-semibold rounded-md bg-indigo-600 text-white shadow-sm';
      document.getElementById('style-detail').className = 'px-3 py-1.5 text-xs font-semibold rounded-md text-slate-600';
      applyBase(); renderMap();
    };
    document.getElementById('focus-kl').onclick = () => map.flyTo([3.162, 101.708], 12);
    document.getElementById('focus-all').onclick = () => map.fitBounds(L.latLngBounds([...LODGINGS, ...DESTINATIONS].map(x => [x.lat, x.lng])).pad(0.1));
    document.getElementById('toggle-lodgings').onclick = (e) => { showL = !showL; e.target.classList.toggle('opacity-50'); renderMap(); };
    document.getElementById('toggle-dest').onclick = (e) => { showD = !showD; e.target.classList.toggle('opacity-50'); renderMap(); };
    document.getElementById('toggle-pcim').onclick = (e) => { showP = !showP; e.target.classList.toggle('opacity-50'); renderMap(); };
    document.getElementById('toggle-routes').onclick = (e) => { showR = !showR; e.target.classList.toggle('opacity-50'); renderMap(); };

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('.tab-btn').forEach(b => { b.classList.remove('text-slate-900','border-b-2','border-emerald-700'); b.classList.add('text-slate-500'); });
        btn.classList.add('text-slate-900','border-b-2','border-emerald-700'); btn.classList.remove('text-slate-500');
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
        document.getElementById('panel-' + btn.dataset.tab).classList.remove('hidden');
        if (btn.dataset.tab === 'map') setTimeout(() => map.invalidateSize(), 100);
      };
    });

    renderAll(); renderStaticTabs();
  </script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Analisis_Penginapan_KKN_Internasional_Malaysia_40.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
