import React, { useState } from 'react';
import {
  Users,
  BedDouble,
  Bath,
  ShieldCheck,
  CheckSquare,
  Square,
  MapPin,
  Award,
  Wallet,
} from 'lucide-react';
import { ROOM_ALLOCATION_PLANS, TRIP_CONTEXT, type RoomBlock } from '../data/klData';

interface RoomSimulationTabProps {
  onJumpToMap: (lodgingId: string) => void;
}

const GENDER_STYLE: Record<RoomBlock['gender'], { bg: string; border: string; label: string; labelClass: string }> = {
  male: {
    bg: 'bg-sky-50/70',
    border: 'border-sky-200',
    label: 'Pria',
    labelClass: 'text-sky-800',
  },
  female: {
    bg: 'bg-rose-50/60',
    border: 'border-rose-200',
    label: 'Wanita',
    labelClass: 'text-rose-800',
  },
  mixed: {
    bg: 'bg-amber-50/60',
    border: 'border-amber-200',
    label: 'Koordinasi',
    labelClass: 'text-amber-800',
  },
};

export const RoomSimulationTab: React.FC<RoomSimulationTabProps> = ({ onJumpToMap }) => {
  const [selectedPlanId, setSelectedPlanId] = useState<string>('revopackers');
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [viewMode, setViewMode] = useState<'single' | 'compare'>('single');

  const activePlan =
    ROOM_ALLOCATION_PLANS.find((p) => p.lodgingId === selectedPlanId) || ROOM_ALLOCATION_PLANS[2];

  const toggleChecklist = (key: string) => {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Group rooms by unit/floor
  const groupRoomsByUnit = (rooms: RoomBlock[]) => {
    const map = new Map<string, RoomBlock[]>();
    rooms.forEach((room) => {
      const unitKey = room.unit || 'Alokasi Kamar';
      if (!map.has(unitKey)) map.set(unitKey, []);
      map.get(unitKey)!.push(room);
    });
    return Array.from(map.entries());
  };

  return (
    <div className="space-y-8">
      {/* 20-Participant Composition Strip */}
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Komposisi Rombongan: {TRIP_CONTEXT.totalParticipants} Orang ({TRIP_CONTEXT.nights} Malam)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {TRIP_CONTEXT.checkIn} s.d. {TRIP_CONTEXT.checkOut} · Pemisahan gender wajib jelas &amp; memprioritaskan privasi dosen wanita.
            </p>
          </div>
          <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg self-start md:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('single')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'single' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Fokus 1 Opsi
            </button>
            <button
              type="button"
              onClick={() => setViewMode('compare')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'compare' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bandingkan 4 Opsi
            </button>
          </div>
        </div>

        {/* Visual proportional gender bar */}
        <div className="w-full h-3 rounded-full overflow-hidden flex mb-3">
          <div
            className="bg-sky-700 h-full"
            style={{ width: `${(1 / 20) * 100}%` }}
            title="1 Dosen Pria"
          />
          <div
            className="bg-sky-400 h-full"
            style={{ width: `${(3 / 20) * 100}%` }}
            title="3 Mahasiswa"
          />
          <div
            className="bg-rose-700 h-full border-l-2 border-white"
            style={{ width: `${(1 / 20) * 100}%` }}
            title="1 Dosen Wanita"
          />
          <div
            className="bg-rose-400 h-full"
            style={{ width: `${(15 / 20) * 100}%` }}
            title="15 Mahasiswi"
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-700">
            <span className="w-3 h-3 rounded-sm bg-sky-700 shrink-0" />
            <span>
              <strong className="font-mono tabular-nums">1</strong> Dosen Pria
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <span className="w-3 h-3 rounded-sm bg-sky-400 shrink-0" />
            <span>
              <strong className="font-mono tabular-nums">3</strong> Mahasiswa
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <span className="w-3 h-3 rounded-sm bg-rose-700 shrink-0" />
            <span>
              <strong className="font-mono tabular-nums">1</strong> Dosen Wanita
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <span className="w-3 h-3 rounded-sm bg-rose-400 shrink-0" />
            <span>
              <strong className="font-mono tabular-nums">15</strong> Mahasiswi
            </span>
          </div>
        </div>
      </section>

      {viewMode === 'single' ? (
        <>
          {/* Option Selector Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {ROOM_ALLOCATION_PLANS.map((plan) => {
              const isSelected = plan.lodgingId === selectedPlanId;
              return (
                <button
                  key={plan.lodgingId}
                  type="button"
                  onClick={() => setSelectedPlanId(plan.lodgingId)}
                  className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-200 text-slate-900 hover:border-slate-400'
                  }`}
                >
                  <div className={`text-xs font-mono tabular-nums mb-1 ${isSelected ? 'text-emerald-300' : 'text-emerald-700 font-semibold'}`}>
                    {plan.priceLabel}
                  </div>
                  <div className="text-sm font-bold leading-snug">{plan.title}</div>
                  <div className={`text-xs mt-1.5 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                    Pemisahan: {plan.genderSeparationQuality}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Plan Room Visualizer */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-slate-200">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                  <span className="font-semibold text-emerald-700">Pemisahan Gender: {activePlan.genderSeparationQuality}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activePlan.pricePerPerson}</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900">{activePlan.title}</h3>
                <p className="text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed">{activePlan.summaryNote}</p>
              </div>
              <button
                type="button"
                onClick={() => onJumpToMap(activePlan.lodgingId)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5" />
                Tampilkan di Peta
              </button>
            </div>

            {/* Key stats row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pb-5 border-b border-slate-100">
              <div className="flex items-start gap-3">
                <BedDouble className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-500">Total Unit / Kamar</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">{activePlan.totalUnits}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Bath className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-500">Kamar Mandi</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">{activePlan.bathroomsTotal}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-500">Privasi Dosen Wanita</p>
                  <p className="text-xs text-slate-700 mt-0.5 leading-relaxed">{activePlan.dosenPrivacy}</p>
                </div>
              </div>
            </div>

            {/* Visual Room Blocks grouped by unit/floor */}
            <div className="space-y-6">
              {groupRoomsByUnit(activePlan.rooms).map(([unitName, rooms]) => {
                const unitTotal = rooms.reduce((sum, r) => sum + r.capacity, 0);
                return (
                  <div key={unitName}>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h4 className="text-sm font-bold text-slate-900">{unitName}</h4>
                      <span className="text-xs font-mono tabular-nums text-slate-500">
                        Total {unitTotal} orang
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {rooms.map((room) => {
                        const gs = GENDER_STYLE[room.gender];
                        return (
                          <div
                            key={room.id}
                            className={`rounded-lg border ${gs.border} ${gs.bg} p-4 flex flex-col justify-between`}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                                <span className={`font-bold ${gs.labelClass}`}>{gs.label}</span>
                                <span className="font-mono tabular-nums font-semibold text-slate-700">
                                  {room.capacity} org
                                </span>
                              </div>
                              <h5 className="text-sm font-bold text-slate-900">{room.label}</h5>
                              <p className="text-xs text-slate-600 mt-1">{room.bedsDetail}</p>

                              {/* Visual occupant dots */}
                              <div className="flex flex-wrap items-center gap-1.5 my-3" aria-label={`${room.capacity} penghuni`}>
                                {Array.from({ length: room.capacity }).map((_, i) => (
                                  <span
                                    key={i}
                                    className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-[10px] font-mono font-bold text-white ${
                                      room.gender === 'male'
                                        ? i === 0 && room.occupants.some((o) => o.includes('Dosen'))
                                          ? 'bg-sky-800'
                                          : 'bg-sky-500'
                                        : i === 0 && room.occupants.some((o) => o.includes('Dosen'))
                                        ? 'bg-rose-800'
                                        : 'bg-rose-500'
                                    }`}
                                    title={
                                      i === 0 && room.occupants.some((o) => o.includes('Dosen'))
                                        ? 'Dosen'
                                        : 'Mahasiswa/i'
                                    }
                                  >
                                    {i === 0 && room.occupants.some((o) => o.includes('Dosen')) ? 'D' : 'M'}
                                  </span>
                                ))}
                              </div>

                              <p className="text-xs font-medium text-slate-800">
                                {room.occupants.join(' + ')}
                              </p>
                            </div>
                            <div className="mt-3 pt-2.5 border-t border-slate-200/80 text-[11px] text-slate-600 space-y-0.5">
                              <p>{room.bathroomNote}</p>
                              {room.highlight && (
                                <p className="font-semibold text-slate-900">{room.highlight}</p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Interactive Pre-booking Confirmation Checklist */}
            <div className="pt-5 border-t border-slate-200">
              <h4 className="text-sm font-bold text-slate-900 mb-3">
                Checklist Konfirmasi Sebelum Booking ({activePlan.title})
              </h4>
              <div className="space-y-2">
                {activePlan.confirmationChecklist.map((item, idx) => {
                  const key = `${activePlan.lodgingId}-${idx}`;
                  const checked = !!checkedItems[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleChecklist(key)}
                      className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-lg border transition-colors cursor-pointer ${
                        checked
                          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900 line-through'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <span className="text-xs leading-relaxed">{item}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-400 mt-2">
                Keterangan simbol kotak penghuni: <strong>D</strong> = Dosen · <strong>M</strong> = Mahasiswa/i
              </p>
            </div>
          </section>
        </>
      ) : (
        /* Side-by-side 4 Options Comparison */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {ROOM_ALLOCATION_PLANS.map((plan) => (
            <section key={plan.lodgingId} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs mb-1">
                  <span className="font-mono tabular-nums font-bold text-emerald-700">{plan.priceLabel}</span>
                  <span className="text-slate-500">Pemisahan: {plan.genderSeparationQuality}</span>
                </div>
                <h3 className="text-base font-bold text-slate-900">{plan.title}</h3>
                <p className="text-xs text-slate-600 mt-1">{plan.bathroomsTotal}</p>

                <div className="grid grid-cols-2 gap-2.5 mt-4">
                  {plan.rooms.map((room) => {
                    const gs = GENDER_STYLE[room.gender];
                    return (
                      <div key={room.id} className={`rounded-lg border ${gs.border} ${gs.bg} p-2.5 text-xs`}>
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <span className="font-bold text-slate-900 truncate">{room.label}</span>
                          <span className={`font-mono tabular-nums font-bold shrink-0 ${gs.labelClass}`}>
                            {room.capacity}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-700">{room.occupants.join(' + ')}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 truncate">{plan.totalUnits}</span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPlanId(plan.lodgingId);
                    setViewMode('single');
                  }}
                  className="font-semibold text-emerald-700 hover:underline shrink-0 cursor-pointer"
                >
                  Detail lengkap
                </button>
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Final Decision & Recommendation Section */}
      <section className="bg-slate-900 text-white rounded-xl p-6 md:p-8">
        <div className="flex items-center gap-2 text-emerald-300 text-xs font-semibold mb-2">
          <Award className="w-4 h-4" />
          <span>Kesimpulan &amp; Rekomendasi Akhir untuk Tim &amp; Dosen</span>
        </div>
        <h2 className="text-2xl font-bold tracking-tight mb-6 max-w-2xl" style={{ textWrap: 'balance' }}>
          Dua jalur keputusan terbaik sesuai prioritas anggaran dan rute Kuala Lumpur
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Path 1: Budget first */}
          <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold mb-2">
                <Wallet className="w-4 h-4" />
                <span>Jalur 1 · Jika Mutlak Mengutamakan Harga</span>
              </div>
              <h3 className="text-lg font-bold text-white mb-2">
                Setapak TerataiMewahApart (<span className="font-mono tabular-nums">Rp6,1 Jt</span>) atau Rumah HAMKA (<span className="font-mono tabular-nums">Rp7 Jt</span>)
              </h3>
              <ul className="space-y-2 text-sm text-slate-300 leading-relaxed">
                <li>
                  <strong className="text-white">Setapak (Rp305 rb/org):</strong> Harga paling rendah dengan 2 unit apartemen &amp; 4 kamar mandi; cocok jika anggaran transportasi tambahan ke KBRI/USIM sudah disiapkan.
                </li>
                <li>
                  <strong className="text-white">Rumah HAMKA (Rp350 rb/org):</strong> 1 rumah utuh dengan 4 kamar mandi dan paling dekat ke PCIM Kepong, namun jauh dari pusat KL, Kg Pandan, dan Putrajaya.
                </li>
              </ul>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-700 flex items-center gap-4 text-xs">
              <button
                type="button"
                onClick={() => onJumpToMap('setapak')}
                className="text-emerald-300 hover:text-emerald-200 font-semibold underline cursor-pointer"
              >
                Cek Setapak di Peta
              </button>
              <button
                type="button"
                onClick={() => onJumpToMap('hamka')}
                className="text-emerald-300 hover:text-emerald-200 font-semibold underline cursor-pointer"
              >
                Cek HAMKA di Peta
              </button>
            </div>
          </div>

          {/* Path 2: Route + PCIM + Gender + Dosen Privacy */}
          <div className="bg-emerald-950/70 border border-emerald-700/70 rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-emerald-300 text-xs font-semibold mb-2">
                <Users className="w-4 h-4" />
                <span>Jalur 2 · Jika Mengutamakan Rute KL, PCIM SB &amp; Privasi</span>
              </div>
              <h3 className="text-lg font-bold text-white mb-2">
                Revopackers 12 Unit (<span className="font-mono tabular-nums">Rp8,19 Jt</span>) atau Comfy Ampang (<span className="font-mono tabular-nums">Rp12 Jt</span>)
              </h3>
              <ul className="space-y-2 text-sm text-slate-200 leading-relaxed">
                <li>
                  <strong className="text-white">Revopackers 12 Unit (Rp409 rb/org):</strong> Pilihan paling seimbang secara biaya &amp; lokasi. Dekat Imbi/Hang Tuah, KBRI, Muzium Negara, Kg Pandan &amp; Kg Bharu; alokasi pas 20 orang &amp; privasi dosen wanita baik di Kamar Keluarga — dengan syarat konfirmasi tertulis 1 kamar penuh dorm wanita.
                </li>
                <li>
                  <strong className="text-white">Comfy Ampang (Rp600 rb/org):</strong> Pilihan paling nyaman untuk kebersamaan 1 rumah 2 lantai utuh (pisahan lantai pria &amp; wanita otomatis), akses KBRI &amp; Kg Pandan dekat, tanpa risiko tamu asing.
                </li>
              </ul>
            </div>
            <div className="mt-5 pt-4 border-t border-emerald-800/80 flex items-center gap-4 text-xs">
              <button
                type="button"
                onClick={() => onJumpToMap('revopackers')}
                className="text-emerald-300 hover:text-emerald-200 font-semibold underline cursor-pointer"
              >
                Cek Revopackers di Peta
              </button>
              <button
                type="button"
                onClick={() => onJumpToMap('ampang')}
                className="text-emerald-300 hover:text-emerald-200 font-semibold underline cursor-pointer"
              >
                Cek Comfy Ampang di Peta
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
