import L from 'leaflet';

/**
 * 100% local, zero-API-key cartoon/friendly basemap for Klang Valley / Kuala Lumpur.
 * Uses Leaflet HTML5 Canvas GridLayer for seamless cartoon sea waves +
 * real-coordinate vector polygons for Peninsular Malaysia coastline, sandy beach,
 * islands, rivers/lakes, pastel highways, and cute SVG hills/trees/clouds.
 */

// Mainland West Coastline of Peninsular Malaysia (Selat Melaka on West, green mainland on East)
// Coordinates traced roughly north -> south around Selangor, Klang, Sepang/KLIA, Port Dickson, then looping far east/north.
export const PENINSULAR_MAINLAND_COORDS: [number, number][] = [
  [5.0, 99.8],
  [4.3, 100.6],
  [3.85, 100.82],
  [3.65, 100.98], // Sabak Bernam
  [3.42, 101.14], // Tanjung Karang
  [3.33, 101.24], // Kuala Selangor
  [3.22, 101.31], // Jeram / Kapar
  [3.12, 101.35],
  [3.04, 101.36], // Port Klang coast
  [2.97, 101.38],
  [2.90, 101.42], // Banting / Telok Panglima
  [2.82, 101.42],
  [2.75, 101.46], // Morib
  [2.68, 101.55], // Tanjung Sepat
  [2.62, 101.66], // Sepang coast (near KLIA)
  [2.56, 101.76], // Lukut
  [2.52, 101.81], // Port Dickson
  [2.42, 101.88],
  [2.20, 102.22], // Melaka
  [1.20, 103.50], // Johor south
  [1.20, 105.50], // Far east boundary
  [5.20, 105.50], // Far northeast boundary
  [5.20, 99.80],
];

// Cute coastal islands in Strait of Malacca (Pulau Ketam, Pulau Klang, Pulau Indah, Pulau Carey)
export const CARTOON_ISLANDS: [number, number][][] = [
  // Pulau Ketam
  [
    [3.07, 101.23],
    [3.04, 101.29],
    [2.99, 101.28],
    [3.01, 101.22],
  ],
  // Pulau Klang / Indah cluster
  [
    [3.02, 101.30],
    [2.98, 101.35],
    [2.91, 101.33],
    [2.93, 101.28],
  ],
  // Pulau Carey
  [
    [2.93, 101.35],
    [2.91, 101.41],
    [2.84, 101.40],
    [2.85, 101.34],
  ],
  // Cute decorative tiny island in the sea
  [
    [2.78, 101.22],
    [2.76, 101.26],
    [2.73, 101.24],
    [2.75, 101.20],
  ],
];

// Green forest/hill zones (Titiwangsa Range east, FRIM/Bukit Lagong northwest, Hulu Langat)
export const FOREST_ZONES: [number, number][][] = [
  // Titiwangsa Range east of KL/Ampang
  [
    [3.38, 101.76],
    [3.30, 101.84],
    [3.16, 101.87],
    [3.02, 101.88],
    [2.96, 101.82],
    [3.08, 101.79],
    [3.20, 101.78],
  ],
  // FRIM / Kepong north green belt
  [
    [3.28, 101.56],
    [3.26, 101.65],
    [3.21, 101.62],
    [3.20, 101.55],
  ],
  // South-east Sepang/Nilai green hills
  [
    [2.95, 101.84],
    [2.90, 101.96],
    [2.72, 101.92],
    [2.74, 101.80],
    [2.85, 101.82],
  ],
];

// Soft warm pastel urban core (Kuala Lumpur, Petaling Jaya, Putrajaya)
export const URBAN_GLOW_ZONES: { center: [number, number]; radiusM: number; fill: string }[] = [
  { center: [3.15, 101.71], radiusM: 8800, fill: '#fff3bf' }, // KL Core sunny patch
  { center: [3.10, 101.61], radiusM: 6000, fill: '#ffe8cc' }, // PJ / Subang warm patch
  { center: [2.93, 101.68], radiusM: 4800, fill: '#e7f5ff' }, // Putrajaya lakeside patch
];

// Cute Putrajaya lake & Klang river ribbons
export const CARTOON_RIVERS: [number, number][][] = [
  // Klang River winding through KL toward Port Klang
  [
    [3.22, 101.76],
    [3.17, 101.72],
    [3.14, 101.69],
    [3.09, 101.62],
    [3.04, 101.50],
    [3.00, 101.38],
  ],
  // Putrajaya Lake / Langat river feel
  [
    [2.98, 101.71],
    [2.94, 101.68],
    [2.91, 101.67],
    [2.88, 101.64],
  ],
];

// Friendly pastel road network connecting KL, Setapak, Batu Caves, Ampang, Cheras, Putrajaya, USIM, KLIA
export const CARTOON_ROADS: [number, number][][] = [
  // MRR2 ring (Kepong -> Batu Caves -> Setapak -> Ampang -> Cheras)
  [
    [3.215, 101.635],
    [3.236, 101.685],
    [3.220, 101.735],
    [3.175, 101.760],
    [3.128, 101.758],
    [3.085, 101.732],
  ],
  // North-South / PLUS Highway (KL -> Putrajaya -> Nilai/USIM -> KLIA)
  [
    [3.135, 101.688],
    [3.060, 101.700],
    [2.965, 101.698],
    [2.890, 101.725],
    [2.835, 101.780],
  ],
  // MEX / KLIA Express corridor (KL -> Putrajaya -> KLIA)
  [
    [3.142, 101.712],
    [3.035, 101.678],
    [2.936, 101.672],
    [2.835, 101.685],
    [2.748, 101.707],
  ],
  // Federal Highway (KL -> PJ -> Klang)
  [
    [3.138, 101.685],
    [3.108, 101.632],
    [3.068, 101.525],
    [3.040, 101.440],
  ],
  // AKLEH / Jalan Ampang
  [
    [3.158, 101.712],
    [3.156, 101.745],
    [3.142, 101.760],
  ],
];

const HILL_SVG = `<svg width="46" height="28" viewBox="0 0 46 28" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 26C7 10 15 6 22 26H2Z" fill="#69db7c" stroke="#2f9e44" stroke-width="2" stroke-linejoin="round"/><path d="M16 26C23 4 34 4 44 26H16Z" fill="#51cf66" stroke="#2b8a3e" stroke-width="2" stroke-linejoin="round"/><path d="M24 13L29 8L33 13L30 11L28 13L26 11L24 13Z" fill="#ebfbee" opacity="0.85"/></svg>`;

const TREE_SVG = `<svg width="26" height="30" viewBox="0 0 26 30" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="11" y="19" width="4" height="9" rx="1.5" fill="#9c6644" stroke="#6c4328" stroke-width="1.2"/><circle cx="13" cy="12" r="8.5" fill="#51cf66" stroke="#2b8a3e" stroke-width="1.8"/><circle cx="10" cy="9" r="2.2" fill="#b2f2bb" opacity="0.7"/></svg>`;

const CLOUD_SVG = `<svg width="64" height="32" viewBox="0 0 64 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 26H48C54 26 58 22 58 17C58 12.5 54.5 9 50 8.5C48.5 3.8 44 1 39 1C33.5 1 28.8 4.4 27 9.2C25.5 8.5 23.8 8 22 8C16.5 8 12 12 12 17C8 17.5 6 20 6 22.5C6 24.8 8.5 26 16 26Z" fill="#ffffff" fill-opacity="0.88" stroke="#a5d8ff" stroke-width="2" stroke-linejoin="round"/></svg>`;

// Create HTML5 Canvas GridLayer drawing cheerful sky-blue ocean & curved cartoon waves
export function createCartoonSeaGridLayer(): L.GridLayer {
  const SeaLayer = L.GridLayer.extend({
    createTile(coords: L.Coords) {
      const tile = document.createElement('canvas');
      const size = this.getTileSize();
      tile.width = size.x;
      tile.height = size.y;
      const ctx = tile.getContext('2d');
      if (!ctx) return tile;

      // Cheerful pastel ocean blue background
      ctx.fillStyle = '#8fd3fe';
      ctx.fillRect(0, 0, size.x, size.y);

      // Subtle repeating curved wave pattern aligned to tile grid so tiles stitch seamlessly
      const seed = (coords.x * 31 + coords.y * 17) & 7;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';

      const rows = [34, 88, 146, 204, 240];
      rows.forEach((y, rIdx) => {
        const offsetX = ((rIdx * 47 + seed * 19) % 72) - 10;
        for (let x = offsetX; x < size.x + 40; x += 84) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + 12, y - 7, x + 24, y);
          ctx.quadraticCurveTo(x + 36, y + 7, x + 48, y);
          ctx.stroke();
        }
      });

      // Second gentle light-cyan shimmer arc row
      ctx.strokeStyle = 'rgba(116, 192, 252, 0.55)';
      ctx.lineWidth = 1.8;
      [62, 120, 178].forEach((y, rIdx) => {
        const x = ((rIdx * 93 + seed * 29) % 190) + 16;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 10, y - 5, x + 20, y);
        ctx.stroke();
      });

      return tile;
    },
  });

  return new (SeaLayer as unknown as { new (opts?: L.GridLayerOptions): L.GridLayer })({
    attribution: 'Peta Ramah / Kartun (100% Lokal · Tanpa API Key)',
    maxZoom: 20,
    zIndex: 1,
  });
}

// Create decorative mainland landmass + beach + islands + hills + trees + clouds + roads
export function buildCartoonLandLayerGroup(paneName: string): L.LayerGroup {
  const group = L.layerGroup();

  // 1. Soft turquoise shallow water coastal halo
  L.polygon(PENINSULAR_MAINLAND_COORDS, {
    pane: paneName,
    interactive: false,
    stroke: true,
    color: '#63e6be',
    opacity: 0.45,
    weight: 26,
    lineJoin: 'round',
    fill: false,
  }).addTo(group);

  // 2. Warm sandy beach border
  L.polygon(PENINSULAR_MAINLAND_COORDS, {
    pane: paneName,
    interactive: false,
    stroke: true,
    color: '#ffe8a3',
    opacity: 1,
    weight: 14,
    lineJoin: 'round',
    fillColor: '#ffe8a3',
    fillOpacity: 1,
  }).addTo(group);

  // 3. Cheerful pastel green mainland
  L.polygon(PENINSULAR_MAINLAND_COORDS, {
    pane: paneName,
    interactive: false,
    stroke: true,
    color: '#40c057',
    opacity: 1,
    weight: 4,
    lineJoin: 'round',
    fillColor: '#b2f2bb',
    fillOpacity: 1,
  }).addTo(group);

  // 4. Cute coastal islands in Strait of Malacca
  CARTOON_ISLANDS.forEach((coords) => {
    L.polygon(coords, {
      pane: paneName,
      interactive: false,
      color: '#ffe8a3',
      weight: 8,
      lineJoin: 'round',
      fillColor: '#b2f2bb',
      fillOpacity: 1,
    }).addTo(group);
    L.polygon(coords, {
      pane: paneName,
      interactive: false,
      color: '#40c057',
      weight: 2.5,
      lineJoin: 'round',
      fillColor: '#b2f2bb',
      fillOpacity: 1,
    }).addTo(group);
  });

  // 5. Lush forest/hill patches
  FOREST_ZONES.forEach((coords) => {
    L.polygon(coords, {
      pane: paneName,
      interactive: false,
      color: '#69db7c',
      weight: 2,
      lineJoin: 'round',
      fillColor: '#8ce99a',
      fillOpacity: 0.72,
    }).addTo(group);
  });

  // 6. Soft pastel city patches (KL, PJ, Putrajaya)
  URBAN_GLOW_ZONES.forEach((z) => {
    L.circle(z.center, {
      pane: paneName,
      interactive: false,
      radius: z.radiusM,
      stroke: false,
      fillColor: z.fill,
      fillOpacity: 0.52,
    }).addTo(group);
  });

  // 7. Cartoon rivers & Putrajaya lake
  CARTOON_RIVERS.forEach((pts) => {
    L.polyline(pts, {
      pane: paneName,
      interactive: false,
      color: '#74c0fc',
      weight: 6,
      opacity: 0.85,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(group);
  });

  // 8. Smooth pastel highways (white outline + soft warm center)
  CARTOON_ROADS.forEach((pts) => {
    L.polyline(pts, {
      pane: paneName,
      interactive: false,
      color: '#ffffff',
      weight: 7,
      opacity: 0.9,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(group);
    L.polyline(pts, {
      pane: paneName,
      interactive: false,
      color: '#ffd8a8',
      weight: 3.5,
      opacity: 0.95,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(group);
  });

  // 9. Cute SVG hills (placed along Titiwangsa Range & green belts, away from markers)
  const hillCoords: [number, number][] = [
    [3.27, 101.81],
    [3.16, 101.84],
    [3.04, 101.84],
    [3.255, 101.58],
    [2.89, 101.87],
  ];
  hillCoords.forEach((pt) => {
    L.marker(pt, {
      pane: paneName,
      interactive: false,
      icon: L.divIcon({
        className: 'custom-div-marker',
        html: HILL_SVG,
        iconSize: [46, 28],
        iconAnchor: [23, 20],
      }),
    }).addTo(group);
  });

  // 10. Cute mini trees scattered in green areas
  const treeCoords: [number, number][] = [
    [3.21, 101.79],
    [3.09, 101.80],
    [2.99, 101.80],
    [3.24, 101.62],
    [3.12, 101.57],
    [3.01, 101.58],
    [2.82, 101.62],
    [2.79, 101.84],
    [2.98, 101.76],
    [2.72, 101.64],
  ];
  treeCoords.forEach((pt) => {
    L.marker(pt, {
      pane: paneName,
      interactive: false,
      icon: L.divIcon({
        className: 'custom-div-marker',
        html: TREE_SVG,
        iconSize: [26, 30],
        iconAnchor: [13, 26],
      }),
    }).addTo(group);
  });

  // 11. Fluffy clouds floating over the sea (west) & coastal sky
  const cloudCoords: [number, number][] = [
    [3.18, 101.18],
    [2.92, 101.15],
    [2.72, 101.30],
    [3.32, 101.10],
    [2.60, 101.48],
  ];
  cloudCoords.forEach((pt) => {
    L.marker(pt, {
      pane: paneName,
      interactive: false,
      icon: L.divIcon({
        className: 'custom-div-marker',
        html: CLOUD_SVG,
        iconSize: [64, 32],
        iconAnchor: [32, 16],
      }),
    }).addTo(group);
  });

  // 12. Subtle playful sea & region labels
  const labels: { pt: [number, number]; text: string; style: string }[] = [
    {
      pt: [3.06, 101.14],
      text: 'Selat Melaka',
      style: 'color:#1971c2;font-style:italic;font-weight:700;font-size:13px;letter-spacing:0.06em;text-shadow:0 1px 0 rgba(255,255,255,0.7);',
    },
    {
      pt: [3.23, 101.86],
      text: 'Banjaran Titiwangsa',
      style: 'color:#2b8a3e;font-weight:700;font-size:11px;text-shadow:0 1px 0 rgba(255,255,255,0.7);',
    },
    {
      pt: [2.88, 101.52],
      text: 'Selangor',
      style: 'color:#2b8a3e;font-weight:700;font-size:12px;opacity:0.75;letter-spacing:0.08em;text-transform:uppercase;',
    },
  ];
  labels.forEach((l) => {
    L.marker(l.pt, {
      pane: paneName,
      interactive: false,
      icon: L.divIcon({
        className: 'custom-div-marker',
        html: `<div style="white-space:nowrap;pointer-events:none;font-family:'Plus Jakarta Sans',sans-serif;${l.style}">${l.text}</div>`,
        iconSize: [140, 20],
        iconAnchor: [70, 10],
      }),
    }).addTo(group);
  });

  return group;
}
