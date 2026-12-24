import React, { useMemo, useState } from 'react';
import {
  ExternalLink,
  MapPin,
  RotateCcw,
  Search,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  SlidersHorizontal,
} from 'lucide-react';
import { LODGINGS, computeWeightedScore, type Lodging, type StatusTier } from '../data/klData';

interface ComparisonTabProps {
  onJumpToMap: (lodgingId: string) => void;
}

const STATUS_META: Record<StatusTier, { labelColor: string; barColor: string; borderHover: string }> = {
  recommended: { labelColor: 'text-emerald-700', barColor: 'bg-emerald-600', borderHover: 'hover:border-emerald-300' },
  budget: { labelColor: 'text-green-700', barColor: 'bg-green-600', borderHover: 'hover:border-green-300' },
  medium: { labelColor: 'text-amber-700', barColor: 'bg-amber-500', borderHover: 'hover:border-amber-300' },
  premium: { labelColor: 'text-red-700', barColor: 'bg-red-500', borderHover: 'hover:border-red-300' },
  reference: { labelColor: 'text-slate-600', barColor: 'bg-slate-400', borderHover: 'hover:border-slate-300' },
};

export const ComparisonTab: React.FC<ComparisonTabProps> = ({ onJumpToMap }) => {
  const [weights, setWeights] = useState({ price: 50, location: 30, comfort: 20 });
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'hemat' | 'medium' | 'premium'>('all');

  const rankedLodgings = useMemo(() => {
    return LODGINGS.filter((l) => !l.isOptional)
      .map((l) => ({
        ...l,
        weightedScore: computeWeightedScore(l.scores, weights),
      }))
      .sort((a, b) => b.weightedScore - a.weightedScore);
  }, [weights]);

  const filteredTableRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LODGINGS.filter((l) => {
      if (statusFilter === 'hemat' && l.status !== 'recommended' && l.status !== 'budget') return false;
      if (statusFilter === 'medium' && l.status !== 'medium') return false;
      if (statusFilter === 'premium' && l.status !== 'premium') return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.address.toLowerCase().includes(q) ||
        l.priceText.toLowerCase().includes(q) ||
        l.pros.some((p) => p.toLowerCase().includes(q)) ||
        l.cons.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, statusFilter]);

  const totalWeight = weights.price + weights.location + weights.comfort;
  const revopackers = LODGINGS.find((l) => l.id === 'revopackers') as Lodging;

  return (
    <div className="space-y-8">
      {/* Status Banner: SOHO Suites Premium Benchmark + Interactive Weight Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Interactive Scoring Weight Simulator */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-2">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-slate-700" />
                <h2 className="text-base font-bold text-slate-900">Simulator Bobot Penilaian</h2>
              </div>
              <button
                type="button"
                onClick={() => setWeights({ price: 50, location: 30, comfort: 20 })}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset 50/30/20
              </button>
            </div>
            <p className="text-xs text-slate-600 mb-5">
              Prioritas tim saat ini menempatkan <strong>Harga (50%)</strong> tertinggi, diikuti <strong>Lokasi/Rute + PCIM SB (30%)</strong>, dan <strong>Kenyamanan/Kapasitas (20%)</strong>. Geser slider untuk uji sensitivitas saat diskusi dengan dosen.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-800">Harga</span>
                  <span className="font-mono tabular-nums font-bold text-emerald-700">
                    {totalWeight ? Math.round((weights.price / totalWeight) * 100) : 0}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={weights.price}
                  onChange={(e) => setWeights((w) => ({ ...w, price: Number(e.target.value) }))}
                  className="w-full accent-emerald-700 cursor-pointer"
                />
              </div>
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-800">Lokasi &amp; PCIM SB</span>
                  <span className="font-mono tabular-nums font-bold text-indigo-700">
                    {totalWeight ? Math.round((weights.location / totalWeight) * 100) : 0}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={weights.location}
                  onChange={(e) => setWeights((w) => ({ ...w, location: Number(e.target.value) }))}
                  className="w-full accent-indigo-700 cursor-pointer"
                />
              </div>
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-800">Kenyamanan</span>
                  <span className="font-mono tabular-nums font-bold text-amber-700">
                    {totalWeight ? Math.round((weights.comfort / totalWeight) * 100) : 0}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={weights.comfort}
                  onChange={(e) => setWeights((w) => ({ ...w, comfort: Number(e.target.value) }))}
                  className="w-full accent-amber-600 cursor-pointer"
                />
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>Peringkat 1 saat ini:</span>
            <span className="font-semibold text-slate-900">
              {rankedLodgings[0].shortName}{' '}
              <span className="font-mono tabular-nums text-emerald-700">
                ({rankedLodgings[0].weightedScore.toFixed(1)} / 100)
              </span>
            </span>
          </div>
        </div>

        {/* SOHO Premium Benchmark Notice */}
        <div className="lg:col-span-5 bg-red-50/70 border border-red-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-red-800 mb-2">
              <XCircle className="w-4 h-4 shrink-0" />
              <span className="text-xs font-bold">Pembanding Awal · Di Atas Anggaran</span>
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
              SOHO Suites KLCC — <span className="font-mono tabular-nums text-red-700">Rp25,5 Juta</span>
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              Unggul pada lokasi (Jalan Perak, KLCC) dan kelengkapan fasilitas (free airport pickup, Netflix, housekeeping), namun biaya <strong>Rp1.275.000/orang</strong> untuk 3 malam berada di atas target efisiensi anggaran. Kandidat ini dipertahankan sebagai tolok ukur lokasi dan kenyamanan.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-red-200/80 flex items-center justify-between text-xs text-red-900">
            <span className="font-mono tabular-nums">3,1× lebih tinggi dari Revopackers</span>
            <button
              type="button"
              onClick={() => onJumpToMap('soho')}
              className="font-semibold underline hover:text-red-700 cursor-pointer"
            >
              Lihat posisi
            </button>
          </div>
        </div>
      </div>

      {/* Special Spotlight: Revopackers 12 Unit */}
      <section className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-emerald-200/80">
          <div>
            <div className="flex items-center gap-2 text-xs text-emerald-800 font-semibold mb-1">
              <span>Sorotan Khusus Kandidat Strategis</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Skenario 12 Unit</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Revopackers Beds and Bunks —{' '}
              <span className="font-mono tabular-nums text-emerald-800">Rp8.188.933</span>{' '}
              <span className="text-sm font-normal text-slate-600 font-mono tabular-nums">
                (RM1.853,40 · ~Rp409.447/org)
              </span>
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Jalan Changkat Thambi Dollah, Pudu / Bukit Bintang · Check-in 14.00 · Check-out 12.00–12.30
            </p>
          </div>
          <button
            type="button"
            onClick={() => onJumpToMap('revopackers')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5" />
            Lihat Rute di Peta
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-5">
          <div>
            <h3 className="text-xs font-bold text-slate-900 mb-2">Alokasi Pas 20 Orang</h3>
            <ul className="space-y-1.5 text-sm text-slate-700">
              <li>
                <strong>4 Pria</strong> (1 dosen pria + 3 mahasiswa): 1 kamar asrama pria 4-bed penuh.
              </li>
              <li>
                <strong>16 Wanita</strong> (1 dosen wanita + 15 mahasiswi): 2 Kamar Keluarga (10 org) + 1 kamar asrama wanita 6-bed penuh.
              </li>
            </ul>
            <p className="text-[11.5px] text-slate-500 mt-2">
              {revopackers.priceNote}
            </p>
          </div>
          <div>
            <h3 className="text-xs font-bold text-emerald-800 mb-2">Kelebihan Utama</h3>
            <ul className="space-y-1.5 text-sm text-slate-700">
              {revopackers.pros.slice(0, 3).map((p, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-bold text-amber-800 mb-2">Syarat Konfirmasi &amp; Risiko</h3>
            <ul className="space-y-1.5 text-sm text-slate-700">
              {(revopackers.specialNotes || []).map((n, i) => (
                <li key={i} className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>{n}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Review Cards Grid (Ranked by Weighted Score) */}
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            Kartu Review &amp; Skor Berbobot
          </h2>
          <p className="text-xs text-slate-500 font-mono tabular-nums">
            Diurutkan otomatis berdasarkan skor (Harga{' '}
            {totalWeight ? Math.round((weights.price / totalWeight) * 100) : 0}% · Lokasi/PCIM{' '}
            {totalWeight ? Math.round((weights.location / totalWeight) * 100) : 0}% · Kenyamanan{' '}
            {totalWeight ? Math.round((weights.comfort / totalWeight) * 100) : 0}%)
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {rankedLodgings.map((l, index) => {
            const meta = STATUS_META[l.status];
            return (
              <article
                key={l.id}
                className={`bg-white border border-slate-200 ${meta.borderHover} rounded-xl p-5 flex flex-col justify-between transition-colors`}
              >
                <div>
                  {/* Quiet unboxed kicker */}
                  <div className="flex items-center justify-between gap-2 text-xs mb-2">
                    <span className="font-mono tabular-nums font-semibold text-slate-500">
                      #{index + 1} · {l.statusLabel}
                    </span>
                    <span className={`font-mono tabular-nums text-base font-bold ${meta.labelColor}`}>
                      {l.weightedScore.toFixed(1)}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 leading-snug">{l.name}</h3>
                  <div className="flex items-baseline gap-2 mt-1 mb-3">
                    <span className="font-mono tabular-nums text-sm font-semibold text-slate-900">
                      {l.priceText}
                    </span>
                    {l.pricePerPerson && (
                      <span className="text-xs text-slate-500 font-mono tabular-nums">
                        · Rp{l.pricePerPerson.toLocaleString('id-ID')}/org
                      </span>
                    )}
                  </div>

                  {/* Sub-score horizontal bars */}
                  <div className="space-y-2 py-3 border-y border-slate-100 mb-4 text-xs">
                    {[
                      { label: 'Harga', value: l.scores.price, color: 'bg-emerald-600' },
                      { label: 'Lokasi & PCIM', value: l.scores.location, color: 'bg-indigo-600' },
                      { label: 'Kenyamanan', value: l.scores.comfort, color: 'bg-amber-500' },
                    ].map((metric) => (
                      <div key={metric.label} className="grid grid-cols-12 items-center gap-2">
                        <span className="col-span-5 text-slate-600">{metric.label}</span>
                        <div className="col-span-5 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${metric.color} rounded-full transition-all duration-300`}
                            style={{ width: `${metric.value}%` }}
                          />
                        </div>
                        <span className="col-span-2 text-right font-mono tabular-nums font-semibold text-slate-800">
                          {metric.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3 text-xs leading-relaxed">
                    <div>
                      <p className="font-semibold text-emerald-800 mb-1">Plus</p>
                      <p className="text-slate-600">{l.pros[0]}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-red-800 mb-1">Minus</p>
                      <p className="text-slate-600">{l.cons[0]}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => onJumpToMap(l.id)}
                    className="inline-flex items-center gap-1 font-semibold text-slate-800 hover:text-emerald-700 cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    Lihat di Peta
                  </button>
                  {l.link ? (
                    <a
                      href={l.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900"
                    >
                      Tautan
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-slate-400">Tanpa link resmi</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Full Spreadsheet Comparison Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Tabel Perbandingan Lengkap (Basis Excel + Analisis Rute)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Seluruh 8 kolom utama dari file Perbandingan Penginapan.xlsx termasuk pembanding opsional Seeds PV12.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari penginapan atau lokasi..."
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 w-52"
              />
            </div>
            <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
              {(
                [
                  { id: 'all', label: 'Semua' },
                  { id: 'hemat', label: 'Hemat' },
                  { id: 'medium', label: 'Menengah' },
                  { id: 'premium', label: 'Premium' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    statusFilter === tab.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse min-w-[1160px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-700">
                <th className="py-3 px-4 w-44">Nama Penginapan</th>
                <th className="py-3 px-3 w-20">Link</th>
                <th className="py-3 px-4 w-36">Harga</th>
                <th className="py-3 px-4 w-44">Lokasi</th>
                <th className="py-3 px-4 w-56">Detail Kamar &amp; Kamar Mandi</th>
                <th className="py-3 px-4 w-44">Fasilitas</th>
                <th className="py-3 px-4 w-52">Plus</th>
                <th className="py-3 px-4 w-56">Minus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 align-top">
              {filteredTableRows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-500">
                    Tidak ada penginapan yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
                  </td>
                </tr>
              ) : (
                filteredTableRows.map((l) => (
                  <tr
                    key={l.id}
                    className={`transition-colors ${
                      l.status === 'premium'
                        ? 'bg-red-50/40 hover:bg-red-50/70'
                        : l.status === 'recommended'
                        ? 'bg-emerald-50/35 hover:bg-emerald-50/60'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900 leading-snug">{l.name}</p>
                      <p className={`text-[11px] font-medium mt-1 ${STATUS_META[l.status].labelColor}`}>
                        {l.statusLabel}
                      </p>
                    </td>
                    <td className="py-3.5 px-3">
                      {l.link ? (
                        <a
                          href={l.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-700 font-medium hover:underline whitespace-nowrap"
                        >
                          Buka
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums">
                      <div className="font-semibold text-slate-900">{l.priceText}</div>
                      {l.pricePerPerson && (
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Rp{l.pricePerPerson.toLocaleString('id-ID')}/org
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 leading-relaxed">{l.address}</td>
                    <td className="py-3.5 px-4 text-slate-700 leading-relaxed">
                      <ul className="space-y-1">
                        {l.roomsAndBaths.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 leading-relaxed">
                      {l.facilities.join(' · ')}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 leading-relaxed">
                      <ul className="space-y-1 list-disc pl-3.5 marker:text-emerald-600">
                        {l.pros.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 leading-relaxed">
                      <ul className="space-y-1 list-disc pl-3.5 marker:text-red-500">
                        {l.cons.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
