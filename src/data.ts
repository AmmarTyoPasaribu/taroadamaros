/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { NewsItem, GalleryItem, UMKMItem, BudgetProject } from './types';
import imgKantorTaroada from './assets/taroada/kantor_taroada - Copy.jpg';
import imgMappadendang1 from './assets/taroada/mappadendang_1.jpg';
import imgMappadendang2 from './assets/taroada/mappadendang_2.jpg';
import imgMappadendang3 from './assets/taroada/mappadendang_3.jpg';
import imgSawah from './assets/taroada/sawah.png';

// Initial News Data (Empty by default)
export const INITIAL_NEWS: NewsItem[] = [];

// Initial Gallery Data
export const INITIAL_GALLERY: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Musyawarah Perencanaan Pembangunan (Musrenbang)',
    date: '2026-02-12',
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&auto=format&fit=crop&q=80',
    description: 'Rapat koordinasi warga dan tokoh masyarakat Taroada dalam merancang anggaran tahun anggaran berjalan.',
    category: 'Kegiatan'
  },
  {
    id: 'gal-2',
    title: 'Kantor Kelurahan Taroada Modern',
    date: '2025-11-05',
    image: 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80',
    description: 'Gedung pelayanan administrasi kelurahan terpadu satu pintu untuk kenyamanan warga.',
    category: 'Fasilitas'
  },
  {
    id: 'gal-3',
    title: 'Kerajinan Tangan Serat Daun Lontar',
    date: '2026-05-20',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800&auto=format&fit=crop&q=80',
    description: 'Produk kerajinan anyaman anyar khas Taroada yang dikembangkan oleh kelompok ibu-ibu PKK.',
    category: 'UMKM'
  },
  {
    id: 'gal-4',
    title: 'Festival Budaya Taroada Maros',
    date: '2026-04-18',
    image: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=800&auto=format&fit=crop&q=80',
    description: 'Penampilan tari adat dan pameran pusaka daerah oleh sanggar seni Kelurahan Taroada.',
    category: 'Budaya'
  },
  {
    id: 'gal-5',
    title: 'Pemeriksaan Kesehatan Posyandu Balita & Lansia',
    date: '2026-06-10',
    image: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=800&auto=format&fit=crop&q=80',
    description: 'Kegiatan bulanan imunisasi gratis dan pengecekan kesehatan preventif di Posyandu Melati.',
    category: 'Kegiatan'
  },
  {
    id: 'gal-6',
    title: 'Sentra Pembuatan Songkolo Bagadang',
    date: '2026-06-25',
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&auto=format&fit=crop&q=80',
    description: 'Proses produksi masakan tradisional ketan hitam oleh pengusaha kuliner lokal.',
    category: 'UMKM'
  }
];

// Initial UMKM Data
export const INITIAL_UMKM: UMKMItem[] = [
  {
    id: 'umkm-1',
    name: 'Songkolo Bagadang Tante Taroada',
    owner: 'Hj. Syamsiah',
    category: 'Kuliner',
    description: 'Kuliner ketan hitam (songkolo) khas Bugis-Makassar yang disajikan hangat dengan taburan serundeng kelapa manis-gurih dan sambal tumis pedas serta telur asin berkualitas.',
    contact: '6281234567890',
    image: 'https://images.unsplash.com/photo-1612182062633-9ff3b3598e96?w=800&auto=format&fit=crop&q=80',
    address: 'Jl. Poros Maros-Makassar KM 3, Lingkungan Solojirang I, Taroada'
  },
  {
    id: 'umkm-2',
    name: 'Anyaman Lontar Lestari',
    owner: 'Bapak Ruslan',
    category: 'Kerajinan',
    description: 'Pusat pembuatan tas keranjang, wadah hias, topi, dan tikar eksklusif berbahan anyaman daun lontar alami. Ramah lingkungan dan memiliki nilai estetika tinggi.',
    contact: '6285222223333',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800&auto=format&fit=crop&q=80',
    address: 'Lingkungan Solojirang II RT 02, Taroada'
  },
  {
    id: 'umkm-3',
    name: 'Kue Basah & Tradisional Ibu Nunu',
    owner: 'Nurfadilah',
    category: 'Kuliner',
    description: 'Menyediakan aneka jajanan pasar khas Sulawesi Selatan seperti Barongko, Jalangkote, Cucur Bayao, dan Sanggara Baluba untuk kebutuhan acara adat, rapat, dan konsumsi harian.',
    contact: '6282111110000',
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&auto=format&fit=crop&q=80',
    address: 'Perumahan Turikale Regency Blok C4, Taroada'
  },
  {
    id: 'umkm-4',
    name: 'Jasa Desain & Cetak Digital Taroada',
    owner: 'Andi Arfan',
    category: 'Jasa',
    description: 'Melayani jasa cetak banner, pembuatan undangan digital, cetak kartu nama, stiker produk UMKM, dan pembuatan website profil bisnis bagi masyarakat Taroada dan sekitarnya.',
    contact: '6289888887777',
    image: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=800&auto=format&fit=crop&q=80',
    address: 'Jl. Cemara No. 12, Lingkungan Maccini, Taroada'
  },
  {
    id: 'umkm-5',
    name: 'Madu Hutan Asli Taroada',
    owner: 'Bapak Syarifuddin',
    category: 'Perdagangan',
    description: 'Distributor madu liar asli dari pegunungan Maros yang disaring higienis tanpa campuran bahan kimia. Kaya akan khasiat kesehatan dan teruji keasliannya.',
    contact: '6287666554433',
    image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=800&auto=format&fit=crop&q=80',
    address: 'Lingkungan Kassi RT 01, Taroada'
  }
];

// Budget Projects Data (2026)
export const INITIAL_BUDGET: BudgetProject[] = [
  {
    id: 'bgt-1',
    name: 'Pembangunan Saluran Drainase dan Gorong-Gorong RW 04 & 05',
    category: 'Pembangunan Fisik',
    budget: 120000000,
    realization: 120000000,
    year: 2026,
    status: 'Selesai'
  },
  {
    id: 'bgt-2',
    name: 'Pelatihan Kewirausahaan dan Sertifikasi Halal UMKM Kelurahan',
    category: 'Pemberdayaan Masyarakat',
    budget: 45000000,
    realization: 42500000,
    year: 2026,
    status: 'Selesai'
  },
  {
    id: 'bgt-3',
    name: 'Pengadaan Sarana & Prasarana Digital Kantor Pelayanan Kelurahan',
    category: 'Penyelenggaraan Pemerintahan',
    budget: 65000000,
    realization: 62000000,
    year: 2026,
    status: 'Selesai'
  },
  {
    id: 'bgt-4',
    name: 'Pemasangan Lampu Penerangan Jalan Umum (PJU) Tenaga Surya (15 Titik)',
    category: 'Pembangunan Fisik',
    budget: 95000000,
    realization: 75000000,
    year: 2026,
    status: 'Dalam Proses'
  },
  {
    id: 'bgt-5',
    name: 'Pembinaan Karang Taruna & Dukungan Festival Budaya Kecamatan',
    category: 'Pembinaan Kemasyarakatan',
    budget: 35000000,
    realization: 15000000,
    year: 2026,
    status: 'Dalam Proses'
  },
  {
    id: 'bgt-6',
    name: 'Renovasi Pos Kamling Terpadu di 3 Rukun Warga',
    category: 'Pembangunan Fisik',
    budget: 40000000,
    realization: 0,
    year: 2026,
    status: 'Direncanakan'
  }
];

// Demographic Statistics Data
export const AGE_DISTRIBUTION = [
  { name: '00-04', value: 754 },
  { name: '05-09', value: 1032 },
  { name: '10-14', value: 990 },
  { name: '15-19', value: 876 },
  { name: '20-24', value: 983 },
  { name: '25-29', value: 857 },
  { name: '30-34', value: 779 },
  { name: '35-39', value: 718 },
  { name: '40-44', value: 729 },
  { name: '45-49', value: 685 },
  { name: '50-54', value: 612 },
  { name: '55-59', value: 575 },
  { name: '60-64', value: 380 },
  { name: '65-69', value: 265 },
  { name: '70-74', value: 164 },
  { name: '75+', value: 200 }
];

export const GENDER_DISTRIBUTION = [
  { name: 'Laki-Laki', value: 5330, color: '#0284c7' },
  { name: 'Perempuan', value: 5269, color: '#f472b6' }
];

export const OCCUPATION_DISTRIBUTION = [
  { name: 'Belum/Tidak Bekerja', value: 1685 },
  { name: 'Ibu Rumah Tangga', value: 1632 },
  { name: 'Wiraswasta', value: 1326 },
  { name: 'Honorer', value: 562 },
  { name: 'PNS', value: 394 },
  { name: 'Buruh Harian', value: 360 },
  { name: 'Karyawan Swasta', value: 350 },
  { name: 'Petani', value: 167 },
  { name: 'Pensiunan', value: 98 },
  { name: 'Guru', value: 88 },
  { name: 'TNI/Polri', value: 84 },
  { name: 'Sopir', value: 41 },
  { name: 'Tenaga Kesehatan', value: 27 },
  { name: 'Dosen', value: 15 },
  { name: 'Lainnya', value: 11 }
];

export const EDUCATION_LEVEL = [
  { name: 'SD', value: 550 },
  { name: 'SMP', value: 920 },
  { name: 'SMA / SMK', value: 3200 },
  { name: 'Diploma (D1-D4)', value: 480 },
  { name: 'Sarjana (S1)', value: 1350 },
  { name: 'Pascasarjana (S2/S3)', value: 242 }
];

// Publications List
export const PUBLICATIONS_LIST = [
  {
    id: 'pub-taroada-angka',
    title: 'Kelurahan Taroada Dalam Angka 2026',
    category: 'Dokumen BPS & Kelurahan',
    size: '2.5 MB',
    date: '2026-08-01',
    downloads: 842
  },
  {
    id: 'pub-monografi-2026',
    title: 'Monografi Kelurahan Taroada 2026',
    category: 'Monografi & Data Administrasi',
    size: '1.8 MB',
    date: '2026-07-15',
    downloads: 310
  },
  {
    id: 'pub-potensi-2025',
    title: 'Potensi Kelurahan Taroada Tahun 2025',
    category: 'Potensi & Pembangunan',
    size: '3.1 MB',
    date: '2025-12-20',
    downloads: 425
  }
];

// Monograph Data Table
export const MONOGRAPH_DATA = {
  general: [
    { key: 'Nama Kelurahan', value: 'Taroada' },
    { key: 'Kecamatan', value: 'Taroada' },
    { key: 'Kabupaten', value: 'Maros' },
    { key: 'Provinsi', value: 'Sulawesi Selatan' },
    { key: 'Kode Pos', value: '90511' },
    { key: 'Tahun Pembentukan', value: '1995' }
  ],
  geography: [
    { key: 'Luas Wilayah', value: '706 km²' },
    { key: 'Batas Utara', value: 'Kelurahan Adatongeng' },
    { key: 'Batas Selatan', value: 'Kelurahan Bontoa' },
    { key: 'Batas Barat', value: 'Kelurahan Pallantikang' },
    { key: 'Batas Timur', value: 'Desa Bonto Matene' },
    { key: 'Topografi', value: 'Dataran Rendah (Ketinggian 15-20 m dpl)' }
  ],
  demographics: [
    { key: 'Total Penduduk', value: '10.599 Jiwa' },
    { key: 'Jumlah Laki-Laki', value: '5.330 Jiwa' },
    { key: 'Jumlah Perempuan', value: '5.269 Jiwa' },
    { key: 'Jumlah Kepala Keluarga (KK)', value: '2.890 KK' },
    { key: 'Kepadatan Penduduk', value: '2.760 jiwa/km²' }
  ]
};

// Staff Organization structure
export const ORGANIZATIONAL_STRUCTURE = [
  // Top Center
  {
    id: 'lurah',
    name: 'HASRIYADI, S.SOS',
    role: 'LURAH',
    photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80',
    nip: '197712112007011',
    group: 'center-top'
  },
  // Top Left Stack
  {
    id: 'babinsa',
    name: 'SERDA AMIR',
    role: 'BABINSA',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    nip: '',
    group: 'left-top'
  },
  {
    id: 'bhabinkamtibmas',
    name: 'AIPDA ZULKIRMAN',
    role: 'BHABINKAMTIBMAS',
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    nip: '',
    group: 'left-top'
  },
  {
    id: 'bidan',
    name: 'RAHMAYANTI, AMd.Keb',
    role: 'BIDAN',
    photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&auto=format&fit=crop&q=80',
    nip: '',
    group: 'left-top'
  },
  // Top Right Stack
  {
    id: 'sekretaris',
    name: 'UMMU, SE',
    role: 'SEKRETARIS LURAH',
    photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
    nip: '1979040720070120215',
    group: 'right-top'
  },
  {
    id: 'kepegawaian',
    name: 'INDRA DEWI, S.M',
    role: 'PENGELOLA KEPEGAWAIAN',
    photo: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&auto=format&fit=crop&q=80',
    nip: '198309302015012002',
    group: 'right-top'
  },
  // Bottom Left Stack
  {
    id: 'kasi_pemerintahan',
    name: 'SITTI ALWA, S.M',
    role: 'KASI PEMERINTAHAN',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    nip: '199208312014062001',
    group: 'left-bottom',
    isHeader: true
  },
  {
    id: 'st_pem_1',
    name: 'ANDI MAEFA MARFA, S.M',
    role: 'Pengadministrasian Pemerintahan',
    photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80',
    nip: '198101272010012025',
    group: 'left-bottom'
  },
  {
    id: 'st_pem_2',
    name: 'SYAMSIR',
    role: 'Pengadministrasian Pemerintahan',
    photo: 'https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?w=400&auto=format&fit=crop&q=80',
    nip: '197804142015022001',
    group: 'left-bottom'
  },
  // Bottom Center
  {
    id: 'kasi_ekonomi_kesra',
    name: 'SUMARNI ARIF, SE',
    role: 'KASI EKONOMI DAN KESRA',
    photo: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=400&auto=format&fit=crop&q=80',
    nip: '197702182001122001',
    group: 'center-bottom'
  },
  // Bottom Right Stack
  {
    id: 'kasi_pemberdayaan',
    name: 'ATIKA SANDARI, S.STP',
    role: 'KASI PEMBERDAYAAN MASYARAKAT',
    photo: 'https://images.unsplash.com/photo-1548142813-c348350df52b?w=400&auto=format&fit=crop&q=80',
    nip: '1992083120140621001',
    group: 'right-bottom',
    isHeader: true
  },
  {
    id: 'st_emb_1',
    name: 'ATIKA SANDARI, S.STP',
    role: 'Pengelola Data Pemberdayaan dan Kelembagaan',
    photo: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&auto=format&fit=crop&q=80',
    nip: '1992083120140621001',
    group: 'right-bottom'
  },
  {
    id: 'st_emb_2',
    name: 'DESSY NATALIA, A.Md',
    role: 'Pengelola Data Pemberdayaan dan Kelembagaan',
    photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
    nip: '198512252014122004',
    group: 'right-bottom'
  }
];

// Carousel Slides
export const CAROUSEL_SLIDES = [
  {
    id: 1,
    image: imgKantorTaroada,
    overlayText: 'Gedung Kantor Kelurahan Taroada, Pusat Pelayanan Publik dan Administrasi Digital Warga.'
  },
  {
    id: 2,
    image: imgSawah,
    overlayText: 'Hamparan Sawah Hijau dan Potensi Pertanian Subur di Wilayah Kelurahan Taroada.'
  },
  {
    id: 3,
    image: imgMappadendang1,
    overlayText: 'Tradisi Budaya Mappadendang, Pesta Panen Adat Warga Kelurahan Taroada.'
  },
  {
    id: 4,
    image: imgMappadendang2,
    overlayText: 'Pesta Panen Mappadendang Melestarikan Kearifan Lokal Budaya Bugis-Makassar.'
  },
  {
    id: 5,
    image: imgMappadendang3,
    overlayText: 'Kebersamaan Serta Gotong Royong Warga Kelurahan Taroada dalam Pesta Rakyat.'
  }
];

import { ServiceContactItem } from './types';

// Service Schedule
export const SERVICE_SCHEDULES = [
  { day: 'Senin - Kamis', time: '08.00 - 16.00 WITA', note: 'Pelayanan Kantor Tatap Muka' },
  { day: 'Jumat', time: 'WFH (Tetap Melayani Tamu)', note: 'Pelayanan Kantor / Daring' },
  { day: 'Sabtu - Minggu', time: 'Tutup (Libur)', note: 'Layanan Mandiri Online Tetap Aktif 24 Jam' }
];

// Service Contacts (Nomor Pelayanan)
export const DEFAULT_SERVICE_CONTACTS: ServiceContactItem[] = [
  {
    id: 'sc-1',
    title: 'Bidan Kelurahan',
    phone: '0812-4100-8899',
    description: 'Layanan Kesehatan & Bidan Siaga Taroada',
    category: 'Kesehatan'
  },
  {
    id: 'sc-2',
    title: 'Puskesmas Turikale',
    phone: '0811-444-3711',
    description: 'Puskesmas Kecamatan Turikale',
    category: 'Kesehatan'
  },
  {
    id: 'sc-3',
    title: 'Ambulans',
    phone: '119 / 0811-4119-119',
    description: 'Layanan Ambulans Siaga 24 Jam',
    category: 'Darurat'
  },
  {
    id: 'sc-4',
    title: 'Bhabinkamtibmas / Babinsa Taroada',
    phone: '0813-5555-4321',
    description: 'Keamanan & Ketertiban Wilayah Kelurahan Taroada',
    category: 'Keamanan'
  },
  {
    id: 'sc-5',
    title: 'Pemadam Kebakaran',
    phone: '(0411) 371113',
    description: 'Posko Damkar Kab. Maros',
    category: 'Darurat'
  },
  {
    id: 'sc-6',
    title: 'Polsek Turikale',
    phone: '(0411) 371110',
    description: 'Kepolisian Sektor Turikale',
    category: 'Keamanan'
  }
];

import { ProfileContentData } from './types';

export const DEFAULT_PROFILE_CONTENT: ProfileContentData = {
  wilayah: {
    title: 'Kondisi Geografis Umum',
    paragraf1: 'Kelurahan Taroada merupakan salah satu dari wilayah administratif di bawah Kecamatan Turikale, Kabupaten Maros, Sulawesi Selatan. Terletak di pusat pertumbuhan strategis, kelurahan ini mengusung potensi dataran rendah yang subur dan bertransformasi menjadi wilayah pemukiman, sentra UMKM, dan pusat perkantoran modern di Kabupaten Maros.',
    paragraf2: 'Dengan luas wilayah mencapai 706 km², Taroada berada pada koordinat ketinggian sekitar 15-20 meter di atas permukaan laut. Keadaan topografi berupa dataran rendah membuat aksesibilitas wilayah ini sangat lancar dan menghubungkan rute utama antar wilayah trans-Sulawesi (Poros Maros-Makassar).',
    luasWilayah: '706 km²',
    ketinggian: '15-20 meter dpl',
    batasUtara: 'Kelurahan Adatongeng',
    batasSelatan: 'Kelurahan Bontoa',
    batasBarat: 'Kelurahan Pallantikang',
    batasTimur: 'Desa Bonto Matene'
  },
  sejarah: {
    title: 'Asal-Usul & Sejarah Taroada',
    subtitle: 'Catatan Sejarah Lokal Kecamatan Turikale',
    filosofiHeading: 'Makna Filosofis: "Satu Kata, Satu Perbuatan"',
    filosofiIntro: 'Nama Kelurahan Taroada berakar dari kearifan bahasa dan nilai-nilai luhur peradaban Bugis-Makassar. Secara harfiah dan kultural, Taroada merupakan pengejawantahan dari prinsip moral tertinggi:',
    taroMeaning: 'Menaruh, menempatkan, atau menegakkan komitmen secara kokoh.',
    adaMeaning: 'Ucapan, perkataan, atau janji/tutur kata yang suci.',
    filosofiHighlight: 'Secara filosofis, Taroada bermakna "Menepati Janji" atau "Satu Kata, Satu Perbuatan" — komitmen teguh di mana apa yang telah diikrarkan akan senantiasa diwujudkan dalam tindakan nyata dengan penuh rasa tanggung jawab.',
    filosofiClosing: 'Prinsip ini menjadi pedoman utama pelayanan publik dan kebersamaan warga dalam membangun kelurahan yang berintegritas, rukun, dan berkeadaban.',
    paragrafSosiologis: 'Nama ini mencerminkan karakter sosiologis para pendahulu masyarakat Taroada yang senantiasa memegang teguh komitmen, integritas moral, keguyuban, serta kemuliaan adat budaya "Siri’ na Pesse". Penduduk Taroada dikenal sebagai warga yang solid, pekerja keras, dan taat pada kesepakatan mufakat kedaulatan warga.',
    paragrafPemekaran: 'Secara administratif, Kelurahan Taroada terbentuk pada tahun 1995, sebagai pemekaran wilayah guna memperkuat efektivitas layanan kependudukan di Kecamatan Turikale yang berkembang pesat sebagai pusat ibukota Kabupaten Maros. Sejak saat itu, Taroada dipimpin oleh lurah-lurah berdedikasi tinggi yang fokus pada pembangunan inklusif.',
    milestones: [
      {
        year: 'Tahun 1995',
        desc: 'Pembentukan resmi Kelurahan Taroada hasil pemekaran wilayah guna efisiensi layanan publik kependudukan Kecamatan Turikale.'
      },
      {
        year: 'Tahun 2012',
        desc: 'Renovasi besar Gedung Kantor Kelurahan Terpadu, memperluas akses pelayanan kependudukan satu pintu yang efisien.'
      },
      {
        year: 'Tahun 2024 - Sekarang',
        desc: 'Transformasi digitalisasi kelurahan secara masif dengan penerapan inisiatif "Desa Cantik" (Desa Cinta Statistik) yang mengintegrasikan administrasi digital.'
      }
    ]
  },
  visimisi: {
    visiText: '"WUJUDKAN KELURAHAN TAROADA YANG MAJU, SEJAHTERA, DAN BERKELANJUTAN"',
    visiSub: '— Menjadi pilar tata kelola pemerintahan kelurahan digital terbaik di Kabupaten Maros.',
    misiTitle: 'Misi Kelurahan Taroada:',
    misiList: [
      {
        num: '01',
        title: 'Pemerintahan Berintegritas & Digital',
        desc: 'Menyelenggarakan tata kelola kelurahan yang transparan, bersih, bebas pungli, dan berorientasi penuh pada digitalisasi layanan kependudukan (Satu Atap Digital).'
      },
      {
        num: '02',
        title: 'Pemberdayaan Ekonomi Lokal & UMKM',
        desc: 'Mendorong daya saing ekonomi berbasis usaha mikro, kecil, dan menengah (UMKM) warga Taroada melalui penguatan akses pasar digital dan pelatihan kewirausahaan.'
      },
      {
        num: '03',
        title: 'Peningkatan Infrastruktur Berkelanjutan',
        desc: 'Menata pemukiman warga dengan infrastruktur jalan, sanitasi, dan sistem drainase yang prima guna mencegah potensi bencana musiman.'
      },
      {
        num: '04',
        title: 'Kesejahteraan Sosial & Budaya',
        desc: 'Meningkatkan kualitas hidup warga di bidang kesehatan terpadu (Posyandu), fasilitasi pendidikan dasar, dan pelestarian budaya lokal.'
      }
    ]
  }
};
