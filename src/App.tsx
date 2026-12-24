/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { MapRouteTab } from './components/MapRouteTab';
import { ComparisonTab } from './components/ComparisonTab';
import { RoomSimulationTab } from './components/RoomSimulationTab';
import { TRIP_CONTEXT } from './data/klData';
import { downloadStandaloneHtml } from './utils/exportStandaloneHtml';

type ActiveTab = 'map' | 'compare' | 'rooms';

const TABS: { id: ActiveTab; label: string }[] = [
  { id: 'map', label: 'Peta & Rute' },
  { id: 'compare', label: 'Perbandingan' },
  { id: 'rooms', label: 'Simulasi Kamar' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('map');
  const [selectedLodgingId, setSelectedLodgingId] = useState<string>('revopackers');

  const handleJumpToMap = (lodgingId: string) => {
    setSelectedLodgingId(lodgingId);
    setActiveTab('map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones, single row, clean typography */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 no-print">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('map');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            KL 2027
          </a>

          <nav className="flex items-center gap-5 md:gap-8 overflow-x-auto" aria-label="Navigasi utama">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative py-5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-slate-900 font-semibold'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-700 rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={downloadStandaloneHtml}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Unduh versi satu file HTML (Tailwind + Leaflet + OpenStreetMap CDN)"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Unduh HTML</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1 max-w-[1400px] w-full mx-auto px-4 md:px-8 py-8 space-y-8">
        {/* Presentation Header */}
        <section className="space-y-5 pb-6 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
            <span className="font-semibold text-emerald-700">Presentasi Tim &amp; Dosen</span>
            <span aria-hidden="true">·</span>
            <span>{TRIP_CONTEXT.checkIn} s.d. {TRIP_CONTEXT.checkOut} ({TRIP_CONTEXT.nights} malam)</span>
            <span aria-hidden="true">·</span>
            <span>Basis Data: Perbandingan Penginapan.xlsx</span>
          </div>

          <h1
            className="font-display font-extrabold tracking-tight text-slate-900 max-w-4xl leading-[1.12]"
            style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)', textWrap: 'balance' }}
          >
            Analisis Penginapan &amp; Rute KKN INTERNASIONAL MALAYSIA 40 — 20 Orang
          </h1>

          {/* Full-width 4-column summary strip (single hairline divider style, no pill clutter) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-4 pt-2">
            <div className="pt-3 border-t border-slate-200">
              <p className="text-xs text-slate-500">Peserta Rombongan</p>
              <p className="font-mono tabular-nums text-xl font-bold text-slate-900 mt-0.5">20 org</p>
              <p className="text-xs text-slate-600 mt-0.5">4 pria (1 dosen, 3 mhs) · 16 wanita (1 dosen, 15 mhsi)</p>
            </div>
            <div className="pt-3 border-t border-slate-200">
              <p className="text-xs text-slate-500">Termurah</p>
              <p className="font-mono tabular-nums text-xl font-bold text-emerald-700 mt-0.5">Rp6,1 Jt</p>
              <p className="text-xs text-slate-600 mt-0.5">Setapak TerataiMewah · Rp305 rb/org</p>
            </div>
            <div className="pt-3 border-t border-slate-200">
              <p className="text-xs text-slate-500">Paling Strategis</p>
              <p className="font-mono tabular-nums text-xl font-bold text-emerald-700 mt-0.5">Rp8,19 Jt</p>
              <p className="text-xs text-slate-600 mt-0.5">Revopackers 12 Unit · Dekat KBRI &amp; 2 PCIM</p>
            </div>
            <div className="pt-3 border-t border-slate-200">
              <p className="text-xs text-slate-500">Pembanding Premium</p>
              <p className="font-mono tabular-nums text-xl font-bold text-red-700 mt-0.5">Rp25,5 Jt</p>
              <p className="text-xs text-slate-600 mt-0.5">SOHO Suites KLCC · Di atas anggaran awal</p>
            </div>
          </div>
        </section>

        {/* Active Tab Viewport */}
        {activeTab === 'map' && (
          <MapRouteTab
            selectedLodgingId={selectedLodgingId}
            onSelectLodging={setSelectedLodgingId}
          />
        )}
        {activeTab === 'compare' && <ComparisonTab onJumpToMap={handleJumpToMap} />}
        {activeTab === 'rooms' && <RoomSimulationTab onJumpToMap={handleJumpToMap} />}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            KKN Internasional Malaysia 40 · Peta Detail (OpenStreetMap) &amp; Peta Kartun Lokal (tanpa API key).
          </p>
          <div className="flex items-center gap-4 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="hover:text-slate-900 font-medium cursor-pointer"
            >
              Cetak / Simpan PDF
            </button>
            <button
              type="button"
              onClick={downloadStandaloneHtml}
              className="hover:text-emerald-700 font-medium cursor-pointer"
            >
              Unduh Single-File HTML
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
