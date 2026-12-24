export type StatusTier = 'recommended' | 'budget' | 'medium' | 'premium' | 'reference';

export interface ProximityRating {
  label: 'Sangat dekat' | 'Dekat' | 'Menengah' | 'Jauh';
  level: 'close' | 'medium' | 'far';
  note: string;
}

export interface Lodging {
  id: string;
  name: string;
  shortName: string;
  status: StatusTier;
  statusLabel: string;
  link?: string;
  priceText: string;
  priceNumeric: number | null; // IDR total for 3 nights
  pricePerPerson: number | null;
  priceNote?: string;
  lat: number;
  lng: number;
  address: string;
  areaLabel: string;
  roomsAndBaths: string[];
  roomsSummary: string;
  bathroomsCount: string;
  facilities: string[];
  pros: string[];
  cons: string[];
  aroundSummary: string;
  transitHighlight: string;
  pcimProximity: {
    kampungBharu: ProximityRating;
    kampungPandan: ProximityRating;
    kepong: ProximityRating;
  };
  routeEval: {
    day1: string;
    day2: string;
    day3: string;
    day4: string;
  };
  scores: {
    price: number; // 0-100
    location: number; // 0-100 (Rute + PCIM SB)
    comfort: number; // 0-100 (Kenyamanan + Kapasitas + KM + Gender)
  };
  mapLabelPrice: string;
  specialNotes?: string[];
  isOptional?: boolean;
}

export interface Destination {
  id: string;
  name: string;
  shortName: string;
  category: 'main' | 'pcim';
  lat: number;
  lng: number;
  day: number;
  timeWindow: string;
  description: string;
  areaNote: string;
}

export interface TimelineDay {
  day: number;
  dateLabel: string;
  title: string;
  color: string;
  segments: {
    time: string;
    activity: string;
    destinationId?: string;
    isTransit?: boolean;
  }[];
  summary: string;
}

export interface RoomBlock {
  id: string;
  label: string;
  unit?: string;
  gender: 'male' | 'female' | 'mixed';
  bedsDetail: string;
  occupants: string[];
  capacity: number;
  bathroomNote: string;
  highlight?: string;
}

export interface RoomAllocationPlan {
  lodgingId: string;
  title: string;
  priceLabel: string;
  pricePerPerson: string;
  totalUnits: string;
  bathroomsTotal: string;
  genderSeparationQuality: 'Sangat Rapi' | 'Rapi' | 'Cukup' | 'Perlu Koordinasi';
  dosenPrivacy: string;
  summaryNote: string;
  confirmationChecklist: string[];
  rooms: RoomBlock[];
}

export const TRIP_CONTEXT = {
  totalParticipants: 20,
  composition: [
    { label: 'Dosen Pria', count: 1, gender: 'male' as const },
    { label: 'Mahasiswa', count: 3, gender: 'male' as const },
    { label: 'Dosen Wanita', count: 1, gender: 'female' as const },
    { label: 'Mahasiswi', count: 15, gender: 'female' as const },
  ],
  maleTotal: 4,
  femaleTotal: 16,
  checkIn: 'Kamis, 28 Jan 2027',
  checkOut: 'Minggu, 31 Jan 2027',
  nights: 3,
  city: 'Kuala Lumpur, Malaysia',
};

export const LODGINGS: Lodging[] = [
  {
    id: 'revopackers',
    name: 'Revopackers Beds and Bunks (Skenario 12 Unit)',
    shortName: 'Revopackers (12 Unit)',
    status: 'recommended',
    statusLabel: 'Rekomendasi Rute & Gender',
    link: 'https://www.booking.com/hotel/my/revopackers.id.html',
    priceText: 'Rp8.188.933 / RM1.853,40',
    priceNumeric: 8188933,
    pricePerPerson: 409447,
    priceNote: 'Pada CSV tercatat pembulatan ~Rp8,2 juta / RM1.854; angka presisi skenario 12 unit adalah Rp8.188.933 / RM1.853,40.',
    lat: 3.1405,
    lng: 101.7135,
    address: 'Jalan Changkat Thambi Dollah, Pudu / Bukit Bintang, Kuala Lumpur',
    areaLabel: 'Pudu / Bukit Bintang',
    roomsAndBaths: [
      '6 × Kamar Asrama Wanita 6-Tempat Tidur (6 bed)',
      '4 × Kamar Asrama Pria 4-Tempat Tidur (4 bed)',
      '2 × Kamar Keluarga (kuota 5 orang/kamar = 10 org)',
      'Check-in 14.00 · Check-out 12.00–12.30',
    ],
    roomsSummary: '12 unit/bed: 4 bed dorm pria, 6 bed dorm wanita, 2 kamar keluarga',
    bathroomsCount: 'Kamar mandi shared (dorm) & kamar mandi keluarga',
    facilities: ['WiFi gratis', 'AC', 'Dapur bersama & ruang makan', 'Laundry (berbayar)'],
    pros: [
      'Lokasi paling strategis untuk rute harian (KBRI, Muzium Negara, Putrajaya, Kampung Pandan, Kampung Bharu) via Hang Tuah/Imbi.',
      'Alokasi pas 20 orang tanpa sisa bed: pemisahan gender sangat rapi dan 1 dosen wanita bisa mendapat privasi di Kamar Keluarga.',
      'Harga masih terjangkau (~Rp409 ribu/orang untuk 3 malam) di pusat kota Kuala Lumpur.',
      'Check-out lebih fleksibel (12.00–12.30) dibanding Arte Cheras (11.00).',
    ],
    cons: [
      'Masih berkonsep hostel budget: ada risiko kebersihan kurang maksimal, fasilitas tua, AC bermasalah, dan kebisingan kota.',
      'Kamar mandi shared untuk penghuni asrama (6 mahasiswi di dorm wanita & 4 pria di dorm pria).',
      '6 bed asrama wanita wajib dikonfirmasi menempati 1 kamar 6-bed penuh agar tidak tercampur tamu asing.',
      'Bukan unit rumah/apartemen privat utuh sehingga koordinasi apel dan barang bawaan kurang praktis.',
    ],
    aroundSummary: 'Berada di koridor Pudu / Bukit Bintang. Hanya 5–7 menit jalan kaki ke Stasiun Monorel Imbi serta simpul transit LRT/Monorel Hang Tuah. Sangat dekat ke kawasan kuliner, Berjaya Times Square, dan akses cepat menuju pusat kota.',
    transitHighlight: '5–7 mnt jalan kaki ke Monorel Imbi & LRT/Monorel Hang Tuah',
    pcimProximity: {
      kampungBharu: {
        label: 'Sangat dekat',
        level: 'close',
        note: 'Terhubung cepat via jalur LRT/Monorel dari Hang Tuah menuju Kampung Baru.',
      },
      kampungPandan: {
        label: 'Sangat dekat',
        level: 'close',
        note: 'Berada dekat kawasan Pudu/TRX/Maluri, sangat efisien dijangkau.',
      },
      kepong: {
        label: 'Menengah',
        level: 'medium',
        note: 'Perlu kendaraan (Grab/van) atau kombinasi transit MRT menuju barat laut.',
      },
    },
    routeEval: {
      day1: 'Akses mudah dari KLIA via KL Sentral lalu Monorel ke Imbi/Hang Tuah atau langsung van.',
      day2: 'Sangat unggul ke KBRI (Jalan Tun Razak) dan akses keluar tol selatan ke USIM.',
      day3: 'Sangat dekat ke Muzium Negara (via Monorel/LRT ke KL Sentral) dan akses lurus ke Putrajaya.',
      day4: 'Sangat unggul untuk kluster Kg Bharu + Kg Pandan; ke Kepong jarak menengah.',
    },
    scores: {
      price: 82,
      location: 92,
      comfort: 66,
    },
    mapLabelPrice: 'Rp8,19 Jt',
    specialNotes: [
      'Wajib konfirmasi tertulis ke pihak hostel agar 6 bed dorm wanita berada dalam 1 ruangan penuh (privat untuk rombongan).',
      'Konfirmasi ketersediaan 2 Kamar Keluarga bersebelahan dan kondisi AC sebelum pembayaran.',
      'Perhatikan kebijakan pembatalan & koordinasi titik kumpul karena bukan 1 rumah utuh.',
    ],
  },
  {
    id: 'setapak',
    name: 'Setapak TerataiMewahApart to15min KLCC 171',
    shortName: 'Setapak TerataiMewah',
    status: 'budget',
    statusLabel: 'Termurah · Hemat Anggaran',
    link: 'https://www.booking.com/hotel/my/setapak-47-wangsamaju-to-klcc-amp-pwtc-10-pax.id.html',
    priceText: 'Rp6,1 Juta / RM1.328',
    priceNumeric: 6100000,
    pricePerPerson: 305000,
    lat: 3.196,
    lng: 101.718,
    address: 'Jalan Langkawi, Teratai Mewah Apartment, Taman Setapak, 53300 Kuala Lumpur',
    areaLabel: 'Taman Setapak',
    roomsAndBaths: [
      'Unit A (10 pax): K1 (2 single + 1 large double), K2 (2 single + 1 large double), K3 (1 large double), Ruang tamu (1 sofa bed) — Total 8 bed, 2 KM',
      'Unit B (10 pax): K1 (1 single + 1 large double), K2 (1 single + 1 large double), K3 (1 single), Ruang tamu (1 sofa bed) — Total 6 bed, 2 KM',
    ],
    roomsSummary: '2 unit apartemen (total 6 kamar tidur + 4 kamar mandi)',
    bathroomsCount: '4 kamar mandi (2 per unit)',
    facilities: [
      'Dapur pribadi / kitchenette',
      'Kulkas & kompor',
      'Area makan & balkon',
      'Mesin cuci',
      'AC & Free WiFi',
      'Bathtub',
      'Akses lift',
    ],
    pros: [
      'Harga paling murah di antara semua kandidat (Rp6,1 juta atau hanya Rp305 ribu/orang untuk 3 malam).',
      'Akses cepat ke tol DUKE dan MRR2 untuk perjalanan lintas area utara Kuala Lumpur.',
      'Dapat 2 unit apartemen terpisah dengan total 4 kamar mandi, dapur, kulkas, dan mesin cuci.',
      'Sangat cocok untuk skema pembagian 2 unit yang memudahkan pemisahan area atau rombongan.',
    ],
    cons: [
      'Kapasitas 10 org/unit sehingga 20 org wajib sewa 2 unit (4 pria tidak pas 1 unit penuh jika dipisah ketat tanpa kompromi ruang).',
      'Ke KBRI (Jalan Tun Razak) tetap membutuhkan kendaraan; tidak berada di samping stasiun LRT/MRT utama.',
      'Jarak ke USIM (Nilai) dan Putrajaya sangat jauh karena posisi di utara KL.',
      'Review kebersihan dan kualitas WiFi tergolong rendah pada analisis sebelumnya.',
    ],
    aroundSummary: 'Terletak di Jalan Langkawi, Taman Setapak, dekat akses tol DUKE dan MRR2. Lingkungan pemukiman lokal dengan minimarket dan rumah makan. Relatif baik untuk menjangkau utara KL (Kepong), namun kurang strategis untuk perjalanan ke selatan.',
    transitHighlight: 'Dekat akses tol DUKE / MRR2 · Perlu kendaraan ke stasiun LRT/MRT',
    pcimProximity: {
      kampungBharu: {
        label: 'Menengah',
        level: 'medium',
        note: 'Perjalanan dari Setapak ke pusat KL utara memerlukan kendaraan darat.',
      },
      kampungPandan: {
        label: 'Jauh',
        level: 'far',
        note: 'Menyeberangi pusat kota/MRR2 ke sisi tenggara KL.',
      },
      kepong: {
        label: 'Dekat',
        level: 'close',
        note: 'Akses langsung koridor utara via MRR2 / DUKE ke arah Kepong.',
      },
    },
    routeEval: {
      day1: 'Perjalanan dari KLIA paling panjang karena berada di sisi utara KL.',
      day2: 'Menuju KBRI butuh kendaraan; rute menuju USIM (Nilai) sangat jauh.',
      day3: 'Perlu kendaraan ke Muzium Negara dan perjalanan cukup panjang ke Masjid Putra Jaya.',
      day4: 'Sangat baik ke PCIM Kepong, menengah ke Kg Bharu, namun jauh ke Kg Pandan.',
    },
    scores: {
      price: 98,
      location: 62,
      comfort: 68,
    },
    mapLabelPrice: 'Rp6,1 Jt',
  },
  {
    id: 'hamka',
    name: 'Rumah HAMKA Malaysia',
    shortName: 'Rumah HAMKA',
    status: 'budget',
    statusLabel: 'Hemat · Rumah Utuh',
    priceText: 'Rp7 Juta',
    priceNumeric: 7000000,
    pricePerPerson: 350000,
    lat: 3.233,
    lng: 101.6965,
    address: 'Jalan Berjaya 4, Taman Berjaya, 68100 Batu Caves, Selangor, Malaysia',
    areaLabel: 'Batu Caves, Selangor',
    roomsAndBaths: [
      '4 kamar tidur',
      '4 kamar mandi (1 kamar mandi dalam, 3 kamar mandi luar)',
    ],
    roomsSummary: '1 rumah utuh · 4 kamar tidur & 4 kamar mandi',
    bathroomsCount: '4 kamar mandi (1 dalam, 3 luar)',
    facilities: ['AC', 'Free WiFi', 'Kipas angin', 'Bathroom amenities (sabun, handuk)'],
    pros: [
      'Harga sangat ramah anggaran (Rp7 juta atau Rp350 ribu/orang untuk 3 malam).',
      'Mendapat 1 rumah utuh dengan 4 kamar mandi sehingga antrean pagi sangat minim.',
      'Paling dekat dengan PCIM SB Kepong dibanding semua kandidat lain.',
      'Lingkungan pemukiman tenang & nuansa kebersamaan kuat (satu atap untuk koordinasi).',
    ],
    cons: [
      'Berlokasi di Batu Caves (Selangor), bukan di pusat Kuala Lumpur.',
      'Ke KBRI/Muzium Negara harus naik KTM/MRT ±30–45 menit; akses ke Putrajaya dan USIM jauh.',
      'Tidak cocok untuk mobilitas rute harian yang padat di pusat KL.',
      'Jumlah kamar hanya 4 untuk 20 orang (rata-rata 5 org/kamar); rincian bed dan link pemesanan resmi perlu dikonfirmasi.',
    ],
    aroundSummary: 'Berada di Taman Berjaya, Batu Caves, dekat jalur KTM Batu Caves dan kawasan wisata Batu Caves. Paling unggul menuju barat laut (PCIM Kepong), namun jauh dari pusat bisnis KL, Kampung Pandan, dan Putrajaya.',
    transitHighlight: 'Dekat KTM Batu Caves · ±30–45 mnt ke pusat KL',
    pcimProximity: {
      kampungBharu: {
        label: 'Jauh',
        level: 'far',
        note: 'Jarak cukup jauh dari Batu Caves turun ke pusat KL utara.',
      },
      kampungPandan: {
        label: 'Jauh',
        level: 'far',
        note: 'Harus melintasi hampir seluruh koridor utara-selatan KL.',
      },
      kepong: {
        label: 'Dekat',
        level: 'close',
        note: 'Paling dekat ke PCIM Kepong melalui jalan penghubung utara/MRR2.',
      },
    },
    routeEval: {
      day1: 'Jarak tempuh paling jauh dari Bandara KLIA (±65–75 menit berkendara).',
      day2: 'Perjalanan padat ke KBRI (±30–45 mnt) dan sangat jauh menuju USIM (Nilai).',
      day3: 'Harus menempuh KTM/MRT ke Muzium Negara dan jarak sangat panjang ke Putrajaya.',
      day4: 'Sangat dekat ke PCIM Kepong, namun jauh ke Kg Bharu dan Kg Pandan.',
    },
    scores: {
      price: 91,
      location: 48,
      comfort: 74,
    },
    mapLabelPrice: 'Rp7 Jt',
  },
  {
    id: 'ampang',
    name: 'Comfy Big Group Stay Ampang',
    shortName: 'Comfy Ampang',
    status: 'medium',
    statusLabel: 'Menengah · Paling Nyaman',
    link: 'https://www.airbnb.com/rooms/1662757598420714995?adults=1&s=67&unique_share_id=3e6f06c1-8879-4fa1-8e67-d1a5d9f71a63',
    priceText: 'Rp12 Juta / RM2.645',
    priceNumeric: 12000000,
    pricePerPerson: 600000,
    lat: 3.1415,
    lng: 101.7565,
    address: 'Jalan Dagang 5, Taman Dagang Jaya, 68000 Ampang Jaya, Selangor, Malaysia',
    areaLabel: 'Ampang Jaya',
    roomsAndBaths: [
      'Rumah 2 lantai (privat utuh untuk 20 orang)',
      'Lantai 1: 1 kamar tidur + 1 kamar mandi',
      'Lantai 2: 4 kamar tidur + 2 kamar mandi',
    ],
    roomsSummary: 'Rumah 2 lantai utuh · 5 kamar tidur + 3 kamar mandi',
    bathroomsCount: '3 kamar mandi (1 Lt 1, 2 Lt 2)',
    facilities: [
      'Equipped Kitchen & Air Fryer',
      'WiFi gratis',
      'AC',
      'Washing Machine',
      'Hot Showers',
      'Water Dispenser',
    ],
    pros: [
      'Rumah 2 lantai privat utuh (5 kamar tidur + 3 kamar mandi) khusus rombongan 20 orang — sangat nyaman & mudah koordinasi apel.',
      'Pemisahan lantai ideal: Lantai 1 (1 KT + 1 KM) untuk 4 pria; Lantai 2 (4 KT + 2 KM) untuk 16 wanita — privasi sangat baik.',
      'Fasilitas rumah tangga lengkap: dapur dengan air fryer, mesin cuci, hot shower, water dispenser.',
      'Lokasi Ampang relatif dekat ke KLCC (±15 menit berkendara) dan KBRI via AKLEH/MRR2.',
    ],
    cons: [
      'Harga menengah ke atas (Rp12 juta / Rp600 ribu per orang) — hampir 2× lipat harga Setapak.',
      'Ke Muzium Negara ±12 km (±24 menit transit / 11 menit berkendara di luar macet).',
      'Ke Putrajaya bisa memakan waktu 40+ menit.',
      'Bukan pilihan termurah, tetapi lebih seimbang dari Batu Caves/Setapak untuk rute KL dan koordinasi satu atap.',
    ],
    aroundSummary: 'Terletak di kawasan perumahan Taman Dagang Jaya, Ampang Jaya dengan akses cepat ke tol AKLEH dan MRR2 serta Jalan Ampang. Dekat ke KBRI dan sangat mendukung untuk kluster Kg Pandan + Kg Bharu.',
    transitHighlight: 'Dekat akses AKLEH / MRR2 · ±15 mnt berkendara ke KLCC',
    pcimProximity: {
      kampungBharu: {
        label: 'Menengah',
        level: 'medium',
        note: 'Terhubung langsung melalui AKLEH / Jalan Ampang menuju Kampung Baru.',
      },
      kampungPandan: {
        label: 'Sangat dekat',
        level: 'close',
        note: 'Berada di sisi timur KL yang berdekatan langsung dengan Kampung Pandan.',
      },
      kepong: {
        label: 'Menengah',
        level: 'medium',
        note: 'Dapat diakses melalui jalan lingkar MRR2 menuju barat laut.',
      },
    },
    routeEval: {
      day1: 'Akses cukup lancar dari KLIA melalui jaringan tol MRR2/SUKE.',
      day2: 'Sangat dekat ke KBRI (Jalan Tun Razak) via AKLEH; perjalanan ke USIM cukup panjang.',
      day3: '±12 km ke Muzium Negara; ke Masjid Putra Jaya bisa 40+ menit.',
      day4: 'Sangat seimbang untuk Kg Pandan + Kg Bharu; ke Kepong harus lewat MRR2.',
    },
    scores: {
      price: 60,
      location: 78,
      comfort: 88,
    },
    mapLabelPrice: 'Rp12 Jt',
  },
  {
    id: 'cheras',
    name: 'Arte Cheras By Awesomestay',
    shortName: 'Arte Cheras',
    status: 'medium',
    statusLabel: 'Menengah · Risiko Antrean Mandi',
    link: 'https://www.booking.com/hotel/my/arte-cheras-by-awesome-stay.id.html',
    priceText: 'Rp8,2 Juta / RM1.767',
    priceNumeric: 8200000,
    pricePerPerson: 410000,
    lat: 3.105,
    lng: 101.7325,
    address: 'Jalan Midah 2, Taman Midah, Cheras, Kuala Lumpur',
    areaLabel: 'Taman Midah, Cheras',
    roomsAndBaths: [
      '2 Unit Apartemen (total 4 kamar tidur + 4 kamar mandi)',
      'Per unit: K1 (2 double bed), K2 (1 double bed), Ruang tamu (1 sofa bed), 2 kamar mandi (catatan: hanya 1 shower/unit)',
    ],
    roomsSummary: '2 unit apartemen · 4 kamar tidur (hanya 1 shower/unit)',
    bathroomsCount: '2 KM/unit, tapi hanya 1 shower/unit',
    facilities: [
      'AC & kipas angin',
      'Dapur',
      'Mesin cuci',
      'WiFi gratis',
      'Kamar bebas rokok',
      'Setrika & hair dryer',
      'Kolam renang & gym (fasilitas gedung)',
    ],
    pros: [
      'Hanya ±400 m ke MRT Taman Midah dengan akses langsung ke KL Sentral / Muzium Negara (±14 menit MRT).',
      'Fasilitas gedung modern lengkap termasuk kolam renang dan gym.',
      'Lokasi Cheras relatif strategis menuju Putrajaya melalui tol MEX dan dekat ke PCIM Kampung Pandan.',
    ],
    cons: [
      'Hanya 1 shower per unit meski tertulis 2 kamar mandi — risiko antrean mandi parah untuk 10 org/unit saat jadwal pagi ketat.',
      'Ulasan menyebut staf kurang responsif dan parkir berbayar.',
      'Check-out lebih awal (jam 11.00).',
      'Harga menengah ke atas (Rp8,2 juta) dan jauh dari PCIM Kepong / Batu Caves.',
    ],
    aroundSummary: 'Berjarak ±400 m dari Stasiun MRT Taman Midah dan dekat Tesco Extra (Lotus’s) Cheras. Unggul untuk akses selatan (Putrajaya/USIM) dan PCIM Kampung Pandan, tetapi sangat jauh ke Kepong.',
    transitHighlight: '±400 m ke MRT Taman Midah · 14 mnt ke Muzium Negara',
    pcimProximity: {
      kampungBharu: {
        label: 'Jauh',
        level: 'far',
        note: 'Berada di sisi tenggara/selatan kota, perlu lintas pusat KL ke utara.',
      },
      kampungPandan: {
        label: 'Sangat dekat',
        level: 'close',
        note: 'Berada di koridor Cheras–Maluri–Kampung Pandan yang sangat dekat.',
      },
      kepong: {
        label: 'Jauh',
        level: 'far',
        note: 'Berlawanan arah dari tenggara ke barat laut KL.',
      },
    },
    routeEval: {
      day1: 'Akses cukup dekat dari KLIA dibanding penginapan utara KL.',
      day2: 'Perjalanan ke KBRI menengah; paling efisien keluar menuju USIM (Nilai).',
      day3: 'Sangat baik ke Muzium Negara (±14 mnt MRT) dan cepat ke Putrajaya via MEX.',
      day4: 'Sangat dekat ke Kg Pandan, namun jauh ke Kg Bharu dan Kepong.',
    },
    scores: {
      price: 82,
      location: 66,
      comfort: 48,
    },
    mapLabelPrice: 'Rp8,2 Jt',
  },
  {
    id: 'soho',
    name: 'SOHO Suites KLCC',
    shortName: 'SOHO Suites',
    status: 'premium',
    statusLabel: 'Premium — Melebihi Target Anggaran',
    link: 'https://sohobynoon.com.my/',
    priceText: 'Rp25,5 Juta',
    priceNumeric: 25500000,
    pricePerPerson: 1275000,
    priceNote: 'Pembanding awal tim untuk standar lokasi & kenyamanan, namun biaya Rp25,5 juta berada di atas target efisiensi anggaran.',
    lat: 3.1578,
    lng: 101.7138,
    address: 'Jalan Perak, Kuala Lumpur, 50450 Kuala Lumpur, Wilayah Persekutuan Kuala Lumpur',
    areaLabel: 'KLCC / Jalan Perak',
    roomsAndBaths: [
      '1 unit (2-bedroom: 1 king bed, 1 queen bed & 1 sofa bed)',
      '2 unit (3-bedroom)',
      'Extra single bed tersedia RM75/bed untuk 3 malam',
    ],
    roomsSummary: '3 unit apartemen premium (total 8 kamar tidur)',
    bathroomsCount: 'Kamar mandi lengkap di tiap unit',
    facilities: [
      'Fully furnished kitchen',
      'AC & high-speed WiFi',
      'Smart TV with Netflix',
      'Housekeeping services',
      '24/7 guest support',
      'Free airport pickup',
    ],
    pros: [
      'Lokasi paling strategis di jantung KLCC (Jalan Perak), dekat MRT Bukit Bintang (±5 menit ke Muzium Negara).',
      'Fasilitas sangat premium: Smart TV Netflix, housekeeping, 24/7 support, dan free airport pickup.',
      'Sangat dekat ke KBRI, PCIM Kampung Bharu, dan PCIM Kampung Pandan.',
    ],
    cons: [
      'Di Atas Target Anggaran: Harga Rp25,5 juta (Rp1.275.000/orang) melampaui target efisiensi biaya rombongan.',
      'Lebih mahal 3,1× dibanding Revopackers dan 4,2× dibanding Setapak.',
      'Terpecah menjadi 3 unit apartemen berbeda meski fasilitasnya sangat lengkap.',
    ],
    aroundSummary: 'Jantung kawasan segitiga emas KLCC, dekat MRT Bukit Bintang, Menara Kembar Petronas, dan koridor Jalan Tun Razak. Akses luar biasa untuk hampir semua agenda pusat kota.',
    transitHighlight: 'Jantung KLCC · Dekat MRT Bukit Bintang (5 mnt ke Muzium Negara)',
    pcimProximity: {
      kampungBharu: {
        label: 'Sangat dekat',
        level: 'close',
        note: 'Bersebelahan lintas Sungai Klang / Saloma Link menuju Kampung Baru.',
      },
      kampungPandan: {
        label: 'Menengah',
        level: 'medium',
        note: 'Berada cukup dekat di sisi tenggara pusat KL.',
      },
      kepong: {
        label: 'Menengah',
        level: 'medium',
        note: 'Membutuhkan kendaraan menuju barat laut.',
      },
    },
    routeEval: {
      day1: 'Termasuk fasilitas free airport pickup dari KLIA.',
      day2: 'Sangat dekat ke KBRI (Jalan Tun Razak); menuju USIM tetap ke selatan.',
      day3: '±5 mnt transit ke Muzium Negara; akses ke Putrajaya menengah.',
      day4: 'Sangat unggul untuk Kg Bharu & Kg Pandan; menengah ke Kepong.',
    },
    scores: {
      price: 15,
      location: 96,
      comfort: 95,
    },
    mapLabelPrice: 'Rp25,5 Jt',
  },
  {
    id: 'seedspv12',
    name: 'Seeds PV12 (Pembanding Opsional)',
    shortName: 'Seeds PV12',
    status: 'reference',
    statusLabel: 'Opsional · Harga Perlu Dicek',
    priceText: 'Perlu dicek (Hotel ekonomi)',
    priceNumeric: null,
    pricePerPerson: null,
    priceNote: 'Ditambahkan sebagai titik pembanding di area Danau Kota / Setapak; tarif total 20 orang belum terverifikasi.',
    lat: 3.1995,
    lng: 101.7235,
    address: 'Jalan PV12, Danau Kota, Setapak, Kuala Lumpur',
    areaLabel: 'Danau Kota, Setapak',
    roomsAndBaths: ['Hotel ekonomi berbasis kamar individu — perlu konfirmasi jumlah kamar & tarif grup untuk 20 orang.'],
    roomsSummary: 'Tipe hotel ekonomi (kapasitas kamar perlu dicek)',
    bathroomsCount: 'Kamar mandi dalam per kamar hotel',
    facilities: ['Fasilitas standar hotel ekonomi (WiFi, AC — perlu verifikasi ulang)'],
    pros: [
      'Dekat kawasan Setapak/Danau Kota dengan banyak pilihan makan terjangkau.',
      'Potensi privasi kamar mandi dalam per kamar karena berformat hotel.',
    ],
    cons: [
      'Belum ada harga terkonfirmasi untuk 20 orang selama 3 malam.',
      'Karakteristik lokasi mirip Setapak (cukup jauh ke USIM, Putrajaya, dan Kampung Pandan).',
    ],
    aroundSummary: 'Terletak di Jalan PV12 Danau Kota, berdekatan dengan Setapak TerataiMewahApart. Cocok sebagai pembanding alternatif jika Setapak penuh.',
    transitHighlight: 'Kawasan Danau Kota · Pola akses mirip Setapak',
    pcimProximity: {
      kampungBharu: {
        label: 'Menengah',
        level: 'medium',
        note: 'Hampir sama dengan Setapak, butuh kendaraan ke pusat kota.',
      },
      kampungPandan: {
        label: 'Jauh',
        level: 'far',
        note: 'Jauh di sisi tenggara pusat KL.',
      },
      kepong: {
        label: 'Dekat',
        level: 'close',
        note: 'Cukup dekat lewat akses utara/DUKE/MRR2.',
      },
    },
    routeEval: {
      day1: 'Jarak panjang dari KLIA ke utara KL.',
      day2: 'Perlu kendaraan ke KBRI; sangat jauh ke USIM.',
      day3: 'Jarak jauh ke Putrajaya dan perlu kendaraan ke Muzium Negara.',
      day4: 'Baik ke Kepong, menengah ke Kg Bharu, jauh ke Kg Pandan.',
    },
    scores: {
      price: 50,
      location: 60,
      comfort: 65,
    },
    mapLabelPrice: 'Cek Harga',
    isOptional: true,
  },
];

export const DESTINATIONS: Destination[] = [
  {
    id: 'klia',
    name: 'Bandara KLIA',
    shortName: 'KLIA',
    category: 'main',
    lat: 2.7456,
    lng: 101.7072,
    day: 1,
    timeWindow: 'Hari 1 · 15.00–16.30 MYT',
    description: 'Titik kedatangan rombongan dari Indonesia menuju penginapan di Kuala Lumpur.',
    areaNote: 'Sepang, Selangor (±50–60 km selatan KL)',
  },
  {
    id: 'kbri',
    name: 'KBRI Kuala Lumpur',
    shortName: 'KBRI KL',
    category: 'main',
    lat: 3.1665,
    lng: 101.725,
    day: 2,
    timeWindow: 'Hari 2 · 09.40–14.00 MYT',
    description: 'Kunjungan resmi kelembagaan di Jalan Tun Razak, pusat kota Kuala Lumpur.',
    areaNote: 'Jalan Tun Razak, KL',
  },
  {
    id: 'usim',
    name: 'USIM (Universiti Sains Islam Malaysia)',
    shortName: 'USIM Nilai',
    category: 'main',
    lat: 2.837,
    lng: 101.785,
    day: 2,
    timeWindow: 'Hari 2 · 14.00–16.30 MYT',
    description: 'Kunjungan akademik di Nilai, Negeri Sembilan (sebelah selatan KL).',
    areaNote: 'Nilai, Negeri Sembilan',
  },
  {
    id: 'muzium',
    name: 'Muzium Negara',
    shortName: 'Muzium Negara',
    category: 'main',
    lat: 3.1376,
    lng: 101.6867,
    day: 3,
    timeWindow: 'Hari 3 · 09.00–10.30 MYT',
    description: 'Kunjungan sejarah & budaya, bersebelahan dengan simpul transit KL Sentral.',
    areaNote: 'KL Sentral / Jalan Damansara',
  },
  {
    id: 'putrajaya',
    name: 'Masjid Putra Jaya',
    shortName: 'Masjid Putra',
    category: 'main',
    lat: 2.9361,
    lng: 101.6717,
    day: 3,
    timeWindow: 'Hari 3 · 11.00–16.00 MYT',
    description: 'Kunjungan religi & kawasan pemerintahan Putrajaya.',
    areaNote: 'Presint 1, Putrajaya',
  },
  {
    id: 'pcim-pandan',
    name: 'PCIM SB Kampung Pandan',
    shortName: 'PCIM Kg Pandan',
    category: 'pcim',
    lat: 3.1465,
    lng: 101.7305,
    day: 4,
    timeWindow: 'Hari 4 · 12.00–18.00 MYT',
    description: 'Kluster kunjungan PCIM SB sisi timur/tenggara Kuala Lumpur.',
    areaNote: 'Kampung Pandan / Maluri / TRX',
  },
  {
    id: 'pcim-bharu',
    name: 'PCIM SB Kampung Bharu',
    shortName: 'PCIM Kg Bharu',
    category: 'pcim',
    lat: 3.164,
    lng: 101.7065,
    day: 4,
    timeWindow: 'Hari 4 · 12.00–18.00 MYT',
    description: 'Kluster kunjungan PCIM SB pusat KL utara, dekat LRT Kg Baru & Saloma Link.',
    areaNote: 'Kampung Baru, KL',
  },
  {
    id: 'pcim-kepong',
    name: 'PCIM SB Kepong',
    shortName: 'PCIM Kepong',
    category: 'pcim',
    lat: 3.213,
    lng: 101.632,
    day: 4,
    timeWindow: 'Hari 4 · 12.00–18.00 MYT',
    description: 'Kluster kunjungan PCIM SB barat laut KL, dekat Kepong Sentral / Metro Prima / FRIM.',
    areaNote: 'Kepong, KL Barat Laut',
  },
];

export const TIMELINE_DAYS: TimelineDay[] = [
  {
    day: 1,
    dateLabel: 'Kam, 28 Jan 2027',
    title: 'Kedatangan & Check-in',
    color: '#0284c7',
    segments: [
      { time: '15.00–16.30', activity: 'Perjalanan KLIA menuju Penginapan', destinationId: 'klia', isTransit: true },
    ],
    summary: 'Fokus efisiensi waktu dari Bandara KLIA (selatan) ke penginapan setelah penerbangan.',
  },
  {
    day: 2,
    dateLabel: 'Jum, 29 Jan 2027',
    title: 'KBRI KL & USIM Nilai',
    color: '#0d9488',
    segments: [
      { time: '09.30–09.45', activity: 'Penginapan ke KBRI Kuala Lumpur', isTransit: true },
      { time: '09.40–14.00', activity: 'Visit KBRI Kuala Lumpur', destinationId: 'kbri' },
      { time: '14.00–15.00', activity: 'KBRI menuju USIM (Nilai)', isTransit: true },
      { time: '14.00–16.30', activity: 'Visit USIM Nilai', destinationId: 'usim' },
      { time: '16.00–17.30', activity: 'USIM kembali ke Penginapan', isTransit: true },
    ],
    summary: 'Hari terpadat lintas kota (pusat KL ke Negeri Sembilan lalu kembali ke penginapan).',
  },
  {
    day: 3,
    dateLabel: 'Sab, 30 Jan 2027',
    title: 'Muzium Negara & Putrajaya',
    color: '#d97706',
    segments: [
      { time: '08.30–09.00', activity: 'Penginapan ke Muzium Negara', isTransit: true },
      { time: '09.00–10.30', activity: 'Visit Muzium Negara', destinationId: 'muzium' },
      { time: '10.30–11.00', activity: 'Muzium Negara ke Masjid Putra Jaya', isTransit: true },
      { time: '11.00–16.00', activity: 'Visit Masjid Putra Jaya', destinationId: 'putrajaya' },
      { time: '16.00–17.00', activity: 'Masjid Putra Jaya ke Penginapan', isTransit: true },
    ],
    summary: 'Mengandalkan akses cepat ke KL Sentral/Muzium Negara di pagi hari lalu turun ke Putrajaya.',
  },
  {
    day: 4,
    dateLabel: 'Min, 31 Jan 2027',
    title: 'Kluster 3 PCIM SB (Rute Fleksibel)',
    color: '#4f46e5',
    segments: [
      { time: '12.00–18.00', activity: 'Kunjungan PCIM SB Kampung Pandan', destinationId: 'pcim-pandan' },
      { time: '12.00–18.00', activity: 'Kunjungan PCIM SB Kampung Bharu', destinationId: 'pcim-bharu' },
      { time: '12.00–18.00', activity: 'Kunjungan PCIM SB Kepong', destinationId: 'pcim-kepong' },
    ],
    summary: 'Tiga titik tersebar di barat laut (Kepong), utara-tengah (Kg Bharu), dan timur-tenggara (Kg Pandan). Tidak ada satu penginapan di tengah ketiganya.',
  },
];

export const ROOM_ALLOCATION_PLANS: RoomAllocationPlan[] = [
  {
    lodgingId: 'setapak',
    title: 'Setapak TerataiMewahApart',
    priceLabel: 'Rp6,1 Juta / RM1.328',
    pricePerPerson: 'Rp305.000 / org',
    totalUnits: '2 Unit Apartemen (Total 6 Kamar Tidur)',
    bathroomsTotal: '4 Kamar Mandi (2 per unit)',
    genderSeparationQuality: 'Rapi',
    dosenPrivacy: 'Dosen wanita bisa menempati 1 kamar terpisah di Unit A/B, namun 4 pria tetap harus berbagi di salah satu unit jika tidak dikelola batas kamarnya.',
    summaryNote: 'Unit A menampung 10 orang (8 bed), Unit B menampung 10 orang (6 bed). Total 14 bed untuk 20 orang berarti banyak bed besar (large double) dipakai berbagi 2 orang.',
    confirmationChecklist: [
      'Pastikan Unit A & Unit B berada di gedung/lantai yang sama agar koordinasi mudah.',
      'Konfirmasi ulang kelayakan WiFi, AC, dan kebersihan sebelum check-in.',
      'Sepakati aturan penggunaan ruang tamu (sofa bed) agar pemisahan pria-wanita tetap terjaga.',
    ],
    rooms: [
      {
        id: 'st-a1',
        unit: 'Unit A (10 Org · Wanita)',
        label: 'Kamar 1',
        gender: 'female',
        bedsDetail: '2 single + 1 large double',
        occupants: ['4 Mahasiswi'],
        capacity: 4,
        bathroomNote: 'Akses 2 KM Unit A',
      },
      {
        id: 'st-a2',
        unit: 'Unit A (10 Org · Wanita)',
        label: 'Kamar 2',
        gender: 'female',
        bedsDetail: '2 single + 1 large double',
        occupants: ['4 Mahasiswi'],
        capacity: 4,
        bathroomNote: 'Akses 2 KM Unit A',
      },
      {
        id: 'st-a3',
        unit: 'Unit A (10 Org · Wanita)',
        label: 'Kamar 3',
        gender: 'female',
        bedsDetail: '1 large double bed',
        occupants: ['1 Dosen Wanita (privat)'],
        capacity: 1,
        bathroomNote: 'Akses 2 KM Unit A',
        highlight: 'Privasi Dosen Wanita',
      },
      {
        id: 'st-a4',
        unit: 'Unit A (10 Org · Wanita)',
        label: 'Ruang Tamu',
        gender: 'female',
        bedsDetail: '1 sofa bed',
        occupants: ['1 Mahasiswi'],
        capacity: 1,
        bathroomNote: 'Area bersama Unit A',
      },
      {
        id: 'st-b1',
        unit: 'Unit B (10 Org · Pria + Wanita)',
        label: 'Kamar 1',
        gender: 'female',
        bedsDetail: '1 single + 1 large double',
        occupants: ['3 Mahasiswi'],
        capacity: 3,
        bathroomNote: 'Akses 2 KM Unit B',
      },
      {
        id: 'st-b2',
        unit: 'Unit B (10 Org · Pria + Wanita)',
        label: 'Kamar 2',
        gender: 'female',
        bedsDetail: '1 single + 1 large double',
        occupants: ['3 Mahasiswi'],
        capacity: 3,
        bathroomNote: 'Akses 2 KM Unit B',
      },
      {
        id: 'st-b3',
        unit: 'Unit B (10 Org · Pria + Wanita)',
        label: 'Kamar 3',
        gender: 'male',
        bedsDetail: '1 single bed (+ kasur lipat/matras)',
        occupants: ['1 Dosen Pria'],
        capacity: 1,
        bathroomNote: 'KM luar Unit B',
      },
      {
        id: 'st-b4',
        unit: 'Unit B (10 Org · Pria + Wanita)',
        label: 'Ruang Tamu (Terpisah)',
        gender: 'male',
        bedsDetail: '1 sofa bed (+ extra bed)',
        occupants: ['3 Mahasiswa'],
        capacity: 3,
        bathroomNote: 'Perlu tirai/sekat & kesepakatan jam istirahat',
        highlight: 'Catatan Pemisahan',
      },
    ],
  },
  {
    lodgingId: 'hamka',
    title: 'Rumah HAMKA Malaysia',
    priceLabel: 'Rp7 Juta',
    pricePerPerson: 'Rp350.000 / org',
    totalUnits: '1 Rumah Utuh (4 Kamar Tidur)',
    bathroomsTotal: '4 Kamar Mandi (1 dalam, 3 luar)',
    genderSeparationQuality: 'Cukup',
    dosenPrivacy: 'Karena hanya 4 kamar untuk 20 orang, dosen wanita perlu berbagi kamar dengan mahasiswi atau menggunakan kamar mandi dalam bersama kelompok kecil.',
    summaryNote: 'Distribusi sangat merata (4 kamar & 4 kamar mandi), namun rasio 1 kamar berisi 4–6 orang cukup padat. Sangat ideal dari sisi harga dan kebersamaan tim.',
    confirmationChecklist: [
      'Minta foto dan rincian jenis kasur di keempat kamar sebelum booking.',
      'Pastikan jumlah bantal, selimut, dan extra mattress mencukupi 20 orang.',
      'Siapkan rencana transportasi terpadu (van/KTM) untuk agenda pusat KL & Putrajaya.',
    ],
    rooms: [
      {
        id: 'hm-1',
        unit: 'Rumah Utuh Batu Caves',
        label: 'Kamar 1 (Utama)',
        gender: 'male',
        bedsDetail: 'Rincian bed perlu dicek',
        occupants: ['1 Dosen Pria', '3 Mahasiswa'],
        capacity: 4,
        bathroomNote: '1 KM dalam / eksklusif pria',
        highlight: 'Area Pria (4 Org)',
      },
      {
        id: 'hm-2',
        unit: 'Rumah Utuh Batu Caves',
        label: 'Kamar 2',
        gender: 'female',
        bedsDetail: 'Rincian bed perlu dicek',
        occupants: ['1 Dosen Wanita', '4 Mahasiswi'],
        capacity: 5,
        bathroomNote: 'KM luar (total 3 KM luar)',
      },
      {
        id: 'hm-3',
        unit: 'Rumah Utuh Batu Caves',
        label: 'Kamar 3',
        gender: 'female',
        bedsDetail: 'Rincian bed perlu dicek',
        occupants: ['5 Mahasiswi'],
        capacity: 5,
        bathroomNote: 'KM luar (total 3 KM luar)',
      },
      {
        id: 'hm-4',
        unit: 'Rumah Utuh Batu Caves',
        label: 'Kamar 4',
        gender: 'female',
        bedsDetail: 'Rincian bed perlu dicek',
        occupants: ['6 Mahasiswi'],
        capacity: 6,
        bathroomNote: 'KM luar (total 3 KM luar)',
      },
    ],
  },
  {
    lodgingId: 'revopackers',
    title: 'Revopackers Hostel (Skenario 12 Unit)',
    priceLabel: 'Rp8.188.933 / RM1.853,40',
    pricePerPerson: 'Rp409.447 / org',
    totalUnits: '4 Dorm Pria + 6 Dorm Wanita + 2 Kamar Keluarga',
    bathroomsTotal: 'KM Shared (Dorm) + KM Kamar Keluarga',
    genderSeparationQuality: 'Sangat Rapi',
    dosenPrivacy: 'Sangat baik: 1 Dosen Wanita menempati Kamar Keluarga bersama 4 mahasiswi (lebih privat & tenang dibanding dorm), atau bahkan dapat prioritas area kasur terpisah.',
    summaryNote: 'Alokasi tepat 20 orang tanpa sisa bed dan tanpa risiko campur gender. Kunci utama ada pada konfirmasi bahwa 6 bed dorm wanita berada dalam 1 kamar utuh.',
    confirmationChecklist: [
      'Konfirmasi tertulis: 6 bed Asrama Wanita menempati 1 ruangan 6-bed penuh (tanpa tamu asing).',
      'Konfirmasi tertulis: 4 bed Asrama Pria menempati 1 ruangan 4-bed penuh.',
      'Cek kondisi AC, kebersihan kasur, dan jam tenang malam hari untuk kedua Kamar Keluarga.',
    ],
    rooms: [
      {
        id: 'rv-1',
        unit: 'Blok Asrama Pria',
        label: 'Asrama Pria 4-Bed (Penuh)',
        gender: 'male',
        bedsDetail: '4 bunk/single bed (privat 1 kamar)',
        occupants: ['1 Dosen Pria', '3 Mahasiswa'],
        capacity: 4,
        bathroomNote: 'Kamar mandi shared hostel',
        highlight: 'Pas 4 Pria',
      },
      {
        id: 'rv-2',
        unit: 'Blok Kamar Keluarga',
        label: 'Kamar Keluarga 1',
        gender: 'female',
        bedsDetail: 'Kuota 5 orang (keluarga)',
        occupants: ['1 Dosen Wanita', '4 Mahasiswi'],
        capacity: 5,
        bathroomNote: 'Lebih privat & tenang',
        highlight: 'Prioritas Dosen Wanita',
      },
      {
        id: 'rv-3',
        unit: 'Blok Kamar Keluarga',
        label: 'Kamar Keluarga 2',
        gender: 'female',
        bedsDetail: 'Kuota 5 orang (keluarga)',
        occupants: ['5 Mahasiswi'],
        capacity: 5,
        bathroomNote: 'Lebih privat & tenang',
      },
      {
        id: 'rv-4',
        unit: 'Blok Asrama Wanita',
        label: 'Asrama Wanita 6-Bed (Penuh)',
        gender: 'female',
        bedsDetail: '6 bunk/single bed (wajib 1 kamar penuh)',
        occupants: ['6 Mahasiswi'],
        capacity: 6,
        bathroomNote: 'Kamar mandi shared wanita',
        highlight: 'Wajib Konfirmasi Full Room',
      },
    ],
  },
  {
    lodgingId: 'ampang',
    title: 'Comfy Big Group Stay Ampang',
    priceLabel: 'Rp12 Juta / RM2.645',
    pricePerPerson: 'Rp600.000 / org',
    totalUnits: '1 Rumah 2 Lantai Utuh (5 Kamar Tidur)',
    bathroomsTotal: '3 Kamar Mandi (1 Lt 1, 2 Lt 2)',
    genderSeparationQuality: 'Sangat Rapi',
    dosenPrivacy: 'Optimal: Pemisahan total antar lantai! Pria di Lantai 1 (dengan 1 KM khusus), wanita di Lantai 2 (dengan 4 kamar & 2 KM khusus), sehingga 1 dosen wanita sangat nyaman.',
    summaryNote: 'Opsi paling nyaman dan paling rapi untuk koordinasi rombongan 20 orang dalam satu atap tanpa tercampur tamu lain. Tantangan satu-satunya adalah harga Rp12 juta.',
    confirmationChecklist: [
      'Verifikasi kapasitas tidur aktual (extra bed/sofa) untuk 4 pria di 1 kamar Lt 1 & 16 wanita di 4 kamar Lt 2.',
      'Konfirmasi ketersediaan air panas (hot shower) di 3 kamar mandi untuk jam mandi pagi.',
      'Pastikan akses parkir van/kendaraan di Jalan Dagang 5 cukup luas.',
    ],
    rooms: [
      {
        id: 'am-1',
        unit: 'Lantai 1 (Area Pria)',
        label: 'Kamar Tidur Lt. 1',
        gender: 'male',
        bedsDetail: '1 kamar tidur luas (+ ruang bersama)',
        occupants: ['1 Dosen Pria', '3 Mahasiswa'],
        capacity: 4,
        bathroomNote: '1 KM eksklusif Lantai 1',
        highlight: 'Pisah Lantai Otomatis',
      },
      {
        id: 'am-2',
        unit: 'Lantai 2 (Area Wanita)',
        label: 'Kamar Tidur 1 Lt. 2',
        gender: 'female',
        bedsDetail: 'Kamar privat (dosen + pendamping)',
        occupants: ['1 Dosen Wanita', '2 Mahasiswi'],
        capacity: 3,
        bathroomNote: 'Akses 2 KM Lantai 2',
        highlight: 'Privasi Dosen Wanita',
      },
      {
        id: 'am-3',
        unit: 'Lantai 2 (Area Wanita)',
        label: 'Kamar Tidur 2 Lt. 2',
        gender: 'female',
        bedsDetail: 'Kamar grup mahasiswi',
        occupants: ['4 Mahasiswi'],
        capacity: 4,
        bathroomNote: 'Akses 2 KM Lantai 2',
      },
      {
        id: 'am-4',
        unit: 'Lantai 2 (Area Wanita)',
        label: 'Kamar Tidur 3 Lt. 2',
        gender: 'female',
        bedsDetail: 'Kamar grup mahasiswi',
        occupants: ['4 Mahasiswi'],
        capacity: 4,
        bathroomNote: 'Akses 2 KM Lantai 2',
      },
      {
        id: 'am-5',
        unit: 'Lantai 2 (Area Wanita)',
        label: 'Kamar Tidur 4 Lt. 2',
        gender: 'female',
        bedsDetail: 'Kamar grup mahasiswi',
        occupants: ['5 Mahasiswi'],
        capacity: 5,
        bathroomNote: 'Akses 2 KM Lantai 2',
      },
    ],
  },
];

// Utility: Haversine straight-line distance in kilometers
export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function computeWeightedScore(
  scores: Lodging['scores'],
  weights: { price: number; location: number; comfort: number }
): number {
  const totalW = weights.price + weights.location + weights.comfort || 1;
  return (
    (scores.price * weights.price +
      scores.location * weights.location +
      scores.comfort * weights.comfort) /
    totalW
  );
}

export function formatRupiah(amount: number | null): string {
  if (amount === null) return 'Perlu dicek';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}
