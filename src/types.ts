/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface NewsItem {
  id: string;
  title: string;
  content: string;
  date: string;
  category: 'Berita' | 'Kegiatan' | 'Pengumuman';
  image: string;
  views: number;
}

export interface PengaduanItem {
  id: string;
  trackingCode?: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  title: string;
  description: string;
  category: string;
  attachmentName?: string;
  attachmentUrl?: string;
  status: 'Pending' | 'Diproses' | 'Selesai';
  createdAt: string;
  adminNote?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  date: string;
  image: string;
  description: string;
  category: 'Fasilitas' | 'Kegiatan' | 'Budaya' | 'UMKM';
}

export interface UMKMItem {
  id: string;
  name: string;
  owner: string;
  category: 'Kuliner' | 'Kerajinan' | 'Jasa' | 'Perdagangan' | 'Pertanian';
  description: string;
  contact: string; // WhatsApp number
  image: string;
  address: string;
}

export interface LetterRequest {
  id: string;
  trackingCode: string;
  type: string;
  applicantName: string;
  applicantNik: string;
  applicantPhone: string;
  details: string;
  status: 'Pending' | 'Disetujui' | 'Ditolak';
  createdAt: string;
  adminNotes?: string;
  asalSuratPengantar?: string;
  nomorSuratPengantar?: string;
  tanggalSuratPengantar?: string;
  keperluan?: string;
  birthPlace?: string;
  birthDate?: string;
  gender?: string;
  job?: string;
  address?: string;
  rtRw?: string;
  kelDesa?: string;
  kecamatan?: string;
  kabupaten?: string;
  email?: string;
  religion?: string;
  businessName?: string;
  businessActivity?: string;
  businessAddress?: string;
  businessYear?: string;
  businessOwnerPhone?: string;
  domisiliKkNumber?: string;
  domisiliKepalaKeluarga?: string;
  domisiliAddress?: string;
  kkNumber?: string;
  nationality?: string;
  maritalStatus?: string;
  deathDay?: string;
  deathDate?: string;
  deathDayDate?: string;
  burialDayDate?: string;
  deathPlace?: string;
  deathCause?: string;
  burialPlace?: string;
  deathDistrict?: string;
  deathRegency?: string;
  deathProvince?: string;
  deathApplicantName?: string;
  deathApplicantNik?: string;
  deathApplicantRelation?: string;
  // Surat Pengantar Nikah (Orang Tua)
  fatherName?: string;
  fatherNik?: string;
  fatherBirthPlaceDate?: string;
  fatherNationality?: string;
  fatherReligion?: string;
  fatherJob?: string;
  fatherAddress?: string;
  motherName?: string;
  motherNik?: string;
  motherBirthPlaceDate?: string;
  motherNationality?: string;
  motherReligion?: string;
  motherJob?: string;
  motherAddress?: string;
}

export interface BudgetProject {
  id: string;
  name: string;
  category: 'Pembangunan Fisik' | 'Pemberdayaan Masyarakat' | 'Penyelenggaraan Pemerintahan' | 'Pembinaan Kemasyarakatan';
  budget: number;
  realization: number;
  year: number;
  status: 'Selesai' | 'Dalam Proses' | 'Direncanakan';
}

export interface GuestBookEntry {
  id: string;
  nama: string;
  asal: string;
  hp: string;
  keperluan: string;
  tanggal: string;
}

export interface InfografisItem {
  id: string;
  title: string;
  image: string;
  filename: string;
  updatedAt?: string;
}

export interface PublicationItem {
  id: string;
  title: string;
  category: string;
  size: string;
  date: string;
  formattedDate: string;
  downloads: number;
  cover?: string;
  pdfUrl: string;
  filename?: string;
  description: string;
}

export interface PpidDocumentItem {
  id: string;
  title: string;
  category: string;
  categoryLabel: string;
  description: string;
  date: string;
  downloads: number;
  fileSize: string;
  fileType: string;
  pdfUrl?: string;
  filename?: string;
}

export interface StatisticDataset {
  id: string;
  title: string;
  headers: string[];
  rows: (string | number)[][];
  totals: (string | number)[];
  chartData: Record<string, any>[];
}

export interface ServiceContactItem {
  id: string;
  title: string;
  phone: string;
  description?: string;
  category?: 'Kesehatan' | 'Keamanan' | 'Darurat' | 'Layanan Publik' | string;
}

export interface HistoryMilestone {
  year: string;
  desc: string;
}

export interface MisiItem {
  num: string;
  title: string;
  desc: string;
}

export interface ProfileContentData {
  wilayah: {
    title: string;
    paragraf1: string;
    paragraf2: string;
    luasWilayah: string;
    ketinggian: string;
    batasUtara: string;
    batasSelatan: string;
    batasBarat: string;
    batasTimur: string;
  };
  sejarah: {
    title: string;
    subtitle: string;
    filosofiHeading: string;
    filosofiIntro: string;
    taroMeaning: string;
    adaMeaning: string;
    filosofiHighlight: string;
    filosofiClosing: string;
    paragrafSosiologis: string;
    paragrafPemekaran: string;
    milestones: HistoryMilestone[];
  };
  visimisi: {
    visiText: string;
    visiSub: string;
    misiTitle: string;
    misiList: MisiItem[];
  };
}

