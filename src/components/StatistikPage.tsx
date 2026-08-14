/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import html2canvas from 'html2canvas';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, ReferenceLine
} from 'recharts';

const POPULATION_PYRAMID_DATA = [
  { age: '75+', male: -92, female: 108 },
  { age: '70-74', male: -73, female: 91 },
  { age: '65-69', male: -134, female: 131 },
  { age: '60-64', male: -186, female: 194 },
  { age: '55-59', male: -290, female: 285 },
  { age: '50-54', male: -270, female: 342 },
  { age: '45-49', male: -346, female: 339 },
  { age: '40-44', male: -342, female: 387 },
  { age: '35-39', male: -359, female: 359 },
  { age: '30-34', male: -408, female: 371 },
  { age: '25-29', male: -417, female: 440 },
  { age: '20-24', male: -488, female: 495 },
  { age: '15-19', male: -445, female: 431 },
  { age: '10-14', male: -543, female: 447 },
  { age: '05-09', male: -548, female: 484 },
  { age: '00-04', male: -389, female: 365 }
];
import { 
  Users, UserCheck, TrendingUp, Download, FileText, ArrowUpRight, 
  Table, BookOpen, Map, HelpCircle, ShieldAlert, Layers,
  ChevronDown, ChevronUp, GraduationCap, Activity, Landmark, FileSpreadsheet,
  X, ExternalLink, Eye
} from 'lucide-react';
import { 
  AGE_DISTRIBUTION, GENDER_DISTRIBUTION, OCCUPATION_DISTRIBUTION, 
  EDUCATION_LEVEL, PUBLICATIONS_LIST, MONOGRAPH_DATA, INITIAL_BUDGET
} from '../data';

import imgKependudukan from '../assets/taroada/infografis/infografis kependudukan.jpg';
import imgPendidikan from '../assets/taroada/infografis/infografis pendidikan.jpg';
import imgSarpras from '../assets/taroada/infografis/infografis sarpras.jpg';

import pdfTaroadaDalamAngka from '../assets/taroada/publikasi/Kelurahan Taroada Dalam Angka 2026 (fix).pdf';
import pdfMonografi from '../assets/taroada/publikasi/Monografi Kel. Taroada_OK.pdf';
import pdfPotensi from '../assets/taroada/publikasi/Publikasi Potensi Kelurahan Taroada Fix.pdf';

import { InfografisItem, PublicationItem, StatisticDataset } from '../types';
import { PdfThumbnail, InlinePdfReader } from './PdfViewer';

export const DEFAULT_INFOGRAFIS_ITEMS: InfografisItem[] = [
  {
    id: 'info-1',
    title: 'Penduduk',
    image: imgKependudukan,
    filename: 'Infografis_Kependudukan_Taroada.jpg'
  },
  {
    id: 'info-2',
    title: 'Pendidikan & Ketenagakerjaan',
    image: imgPendidikan,
    filename: 'Infografis_Pendidikan_dan_Ketenagakerjaan_Taroada.jpg'
  },
  {
    id: 'info-3',
    title: 'Sarana & Prasarana',
    image: imgSarpras,
    filename: 'Infografis_Sarana_dan_Prasarana_Taroada.jpg'
  }
];

export const DEFAULT_PUBLICATIONS: PublicationItem[] = [
  {
    id: 'pub-taroada-angka-2026',
    title: 'Kelurahan Taroada Dalam Angka 2026',
    category: 'Dokumen BPS & Kelurahan',
    size: '2.5 MB',
    date: '2026-08-01',
    formattedDate: '1 Agustus 2026',
    downloads: 842,
    cover: '',
    pdfUrl: pdfTaroadaDalamAngka,
    filename: 'Kelurahan Taroada Dalam Angka 2026 (fix).pdf',
    description: 'Data yang disajikan dalam publikasi ini adalah kumpulan data sekunder dari berbagai instansi dan dinas yang ada di Kelurahan Taroada. Publikasi ini merupakan rujukan bagi instansi pemerintah, swasta, dan masyarakat untuk mendapatkan data dan informasi statistik Kelurahan Taroada.'
  },
  {
    id: 'pub-monografi-2026',
    title: 'Monografi Kelurahan Taroada 2026',
    category: 'Monografi & Data Administrasi',
    size: '1.8 MB',
    date: '2026-07-15',
    formattedDate: '15 Juli 2026',
    downloads: 310,
    cover: '',
    pdfUrl: pdfMonografi,
    filename: 'Monografi Kel. Taroada_OK.pdf',
    description: 'Dokumen monografi komprehensif memuat data administrasi umum, kondisi geografis, demografi kependudukan, serta sarana dan prasarana Wilayah Kelurahan Taroada Kecamatan Turikale Kabupaten Maros.'
  },
  {
    id: 'pub-potensi-2025',
    title: 'Potensi Kelurahan Taroada Tahun 2025',
    category: 'Potensi & Pembangunan',
    size: '3.1 MB',
    date: '2025-12-20',
    formattedDate: '20 Desember 2025',
    downloads: 425,
    cover: '',
    pdfUrl: pdfPotensi,
    filename: 'Publikasi Potensi Kelurahan Taroada Fix.pdf',
    description: 'Pemetaan potensi wilayah, sektor ekonomi unggulan, sarana prasarana, serta peluang investasi dan pengembangan kawasan Kelurahan Taroada.'
  }
];


const DEMOGRAPHIC_AGE_DATA = {
  id: "umur",
  title: "Penduduk Kelurahan Taroada Menurut Kelompok Umur dan Jenis Kelamin Tahun 2025",
  headers: ["Kelompok Umur", "Laki-Laki", "Perempuan", "Total"],
  rows: [
    ["00-04", 389, 365, 754],
    ["05-09", 548, 484, 1032],
    ["10-14", 543, 447, 990],
    ["15-19", 445, 431, 876],
    ["20-24", 488, 495, 983],
    ["25-29", 417, 440, 857],
    ["30-34", 408, 371, 779],
    ["35-39", 359, 359, 718],
    ["40-44", 342, 387, 729],
    ["45-49", 346, 339, 685],
    ["50-54", 270, 342, 612],
    ["55-59", 290, 285, 575],
    ["60-64", 186, 194, 380],
    ["65-69", 134, 131, 265],
    ["70-74", 73, 91, 164],
    ["75+", 92, 108, 200]
  ],
  totals: ["Jumlah", 5330, 5269, 10599],
  chartData: [
    { name: "00-04", "Laki-Laki": 389, "Perempuan": 365, Total: 754 },
    { name: "05-09", "Laki-Laki": 548, "Perempuan": 484, Total: 1032 },
    { name: "10-14", "Laki-Laki": 543, "Perempuan": 447, Total: 990 },
    { name: "15-19", "Laki-Laki": 445, "Perempuan": 431, Total: 876 },
    { name: "20-24", "Laki-Laki": 488, "Perempuan": 495, Total: 983 },
    { name: "25-29", "Laki-Laki": 417, "Perempuan": 440, Total: 857 },
    { name: "30-34", "Laki-Laki": 408, "Perempuan": 371, Total: 779 },
    { name: "35-39", "Laki-Laki": 359, "Perempuan": 359, Total: 718 },
    { name: "40-44", "Laki-Laki": 342, "Perempuan": 387, Total: 729 },
    { name: "45-49", "Laki-Laki": 346, "Perempuan": 339, Total: 685 },
    { name: "50-54", "Laki-Laki": 270, "Perempuan": 342, Total: 612 },
    { name: "55-59", "Laki-Laki": 290, "Perempuan": 285, Total: 575 },
    { name: "60-64", "Laki-Laki": 186, "Perempuan": 194, Total: 380 },
    { name: "65-69", "Laki-Laki": 134, "Perempuan": 131, Total: 265 },
    { name: "70-74", "Laki-Laki": 73, "Perempuan": 91, Total: 164 },
    { name: "75+", "Laki-Laki": 92, "Perempuan": 108, Total: 200 }
  ]
};

const DEMOGRAPHIC_EDUCATION_DATA = {
  id: "pendidikan",
  title: "Jumlah Guru dan Murid Berdasarkan Tingkat Pendidikan Kelurahan Taroada Tahun 2025",
  headers: ["TINGKAT PENDIDIKAN", "GURU", "MURID"],
  rows: [
    ["TK", 15, 155],
    ["SD/Sederajat", 79, 1493],
    ["SMP/Sederajat", 56, 551],
    ["SMA/SMK/Sederajat", 20, 174]
  ],
  totals: ["TOTAL", 170, 2373],
  chartData: [
    { name: "TK", Guru: 15, Murid: 155, Total: 170 },
    { name: "SD/Sederajat", Guru: 79, Murid: 1493, Total: 1572 },
    { name: "SMP/Sederajat", Guru: 56, Murid: 551, Total: 607 },
    { name: "SMA/SMK/Sederajat", Guru: 20, Murid: 174, Total: 194 }
  ]
};

const DEMOGRAPHIC_OCCUPATION_DATA: StatisticDataset = {
  id: "pekerjaan",
  title: "Jumlah Penduduk Kelurahan Taroada Berdasarkan Pekerjaan Tahun 2025",
  headers: ["Pekerjaan", "Jumlah"],
  rows: [
    ["Belum/Tidak Bekerja", 1685],
    ["Ibu Rumah Tangga", 1632],
    ["PNS", 394],
    ["TNI/Polri", 84],
    ["Wiraswasta", 1326],
    ["Honorer", 562],
    ["Buruh Harian", 360],
    ["Karyawan Swasta", 350],
    ["Petani", 167],
    ["Pensiunan", 98],
    ["Guru", 88],
    ["Sopir", 41],
    ["Dosen", 15],
    ["Tenaga Kesehatan", 27],
    ["Lainnya", 11]
  ],
  totals: ["Jumlah", 6840],
  chartData: [
    { name: "Belum/Tidak Bekerja", Jumlah: 1685 },
    { name: "Ibu Rumah Tangga", Jumlah: 1632 },
    { name: "PNS", Jumlah: 394 },
    { name: "TNI/Polri", Jumlah: 84 },
    { name: "Wiraswasta", Jumlah: 1326 },
    { name: "Honorer", Jumlah: 562 },
    { name: "Buruh Harian", Jumlah: 360 },
    { name: "Karyawan Swasta", Jumlah: 350 },
    { name: "Petani", Jumlah: 167 },
    { name: "Pensiunan", Jumlah: 98 },
    { name: "Guru", Jumlah: 88 },
    { name: "Sopir", Jumlah: 41 },
    { name: "Dosen", Jumlah: 15 },
    { name: "Tenaga Kesehatan", Jumlah: 27 },
    { name: "Lainnya", Jumlah: 11 }
  ]
};

const INFRASTRUCTURE_EDUCATION_DATA: StatisticDataset = {
  id: "infra_pendidikan",
  title: "Fasilitas Pendidikan di Kelurahan Taroada Tahun 2025",
  headers: ["Tingkat Sekolah", "Total Unit"],
  rows: [
    ["TK/Paud", 10],
    ["SD", 5],
    ["SMP", 3],
    ["SMA", 3],
    ["Perguruan Tinggi", 1]
  ],
  totals: ["Jumlah", 22],
  chartData: [
    { name: "TK/Paud", Total: 10 },
    { name: "SD", Total: 5 },
    { name: "SMP", Total: 3 },
    { name: "SMA", Total: 3 },
    { name: "Perguruan Tinggi", Total: 1 }
  ]
};

const INFRASTRUCTURE_HEALTH_DATA: StatisticDataset = {
  id: "infra_kesehatan",
  title: "Fasilitas Kesehatan di Kelurahan Taroada Tahun 2025",
  headers: ["Jenis Layanan Kesehatan", "Total Unit"],
  rows: [
    ["Rumah Sakit", 1],
    ["Puskesmas", 0],
    ["Klinik/Praktek Dokter", 5],
    ["Bidan Praktek", 3],
    ["Pustu", 1]
  ],
  totals: ["Jumlah", 10],
  chartData: [
    { name: "Rumah Sakit", Total: 1 },
    { name: "Puskesmas", Total: 0 },
    { name: "Klinik/Praktek Dokter", Total: 5 },
    { name: "Bidan Praktek", Total: 3 },
    { name: "Pustu", Total: 1 }
  ]
};

export const DEFAULT_STATS_DATASETS: Record<string, StatisticDataset> = {
  umur: DEMOGRAPHIC_AGE_DATA as StatisticDataset,
  pendidikan: DEMOGRAPHIC_EDUCATION_DATA as StatisticDataset,
  pekerjaan: DEMOGRAPHIC_OCCUPATION_DATA,
  infra_pendidikan: INFRASTRUCTURE_EDUCATION_DATA,
  infra_kesehatan: INFRASTRUCTURE_HEALTH_DATA,
};

interface StatistikPageProps {
  subPage: string;
  infografisList?: InfografisItem[];
  publicationList?: PublicationItem[];
  statsDatasets?: Record<string, StatisticDataset>;
}

export default function StatistikPage({ subPage, infografisList, publicationList }: StatistikPageProps) {
  const itemsToDisplay = infografisList && infografisList.length > 0 ? infografisList : DEFAULT_INFOGRAFIS_ITEMS;
  const pubListToDisplay = publicationList && publicationList.length > 0 ? publicationList : DEFAULT_PUBLICATIONS;
  const [activeCategory, setActiveCategory] = useState<'umur' | 'pendidikan' | 'pekerjaan' | 'infra_pendidikan' | 'infra_kesehatan'>('umur');
  const [demografiOpen, setDemografiOpen] = useState(true);
  const [infraOpen, setInfraOpen] = useState(true);
  const [activeMonografiTab, setActiveMonografiTab] = useState<'infografis' | 'monografi'>('infografis');
  const [selectedInfografis, setSelectedInfografis] = useState<{
    title: string;
    image: string;
    filename: string;
  } | null>(null);

  const handleDownloadInfografis = async (imgSrc: string, fileName: string) => {
    try {
      const response = await fetch(imgSrc);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed', error);
      // Fallback
      const a = document.createElement('a');
      a.href = imgSrc;
      a.download = fileName;
      a.target = '_blank';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };


  const handleExportData = (format: 'excel' | 'csv' | 'json', categoryName: string, headers: string[], rows: any[], totalRow?: any) => {
    let fileContent = '';
    let mimeType = 'text/plain';
    let fileExtension = 'txt';

    const sanitizedTitle = categoryName.toLowerCase().replace(/[^a-z0-9]/g, '_');

    if (format === 'json') {
      const exportObj = {
        title: categoryName,
        year: 2025,
        headers: headers,
        data: rows,
        totals: totalRow || null
      };
      fileContent = JSON.stringify(exportObj, null, 2);
      mimeType = 'application/json';
      fileExtension = 'json';
    } else if (format === 'csv') {
      const csvRows = [];
      csvRows.push(headers.join(','));
      rows.forEach(row => {
        csvRows.push(row.join(','));
      });
      if (totalRow) {
        csvRows.push(totalRow.join(','));
      }
      fileContent = '\uFEFF' + csvRows.join('\n'); // Add UTF-8 BOM
      mimeType = 'text/csv;charset=utf-8;';
      fileExtension = 'csv';
    } else if (format === 'excel') {
      const tsvRows = [];
      tsvRows.push(headers.join('\t'));
      rows.forEach(row => {
        tsvRows.push(row.join('\t'));
      });
      if (totalRow) {
        tsvRows.push(totalRow.join('\t'));
      }
      fileContent = '\uFEFF' + tsvRows.join('\n');
      mimeType = 'application/vnd.ms-excel;charset=utf-8;';
      fileExtension = 'xls';
    }

    const blob = new Blob([fileContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${sanitizedTitle}_2025.${fileExtension}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getActiveDataset = () => {
    switch (activeCategory) {
      case 'umur': return DEMOGRAPHIC_AGE_DATA;
      case 'pendidikan': return DEMOGRAPHIC_EDUCATION_DATA;
      case 'pekerjaan': return DEMOGRAPHIC_OCCUPATION_DATA;
      case 'infra_pendidikan': return INFRASTRUCTURE_EDUCATION_DATA;
      case 'infra_kesehatan': return INFRASTRUCTURE_HEALTH_DATA;
    }
  };

  const currentDataset = getActiveDataset();

  const [selectedPublication, setSelectedPublication] = useState<PublicationItem | null>(null);
  const [activePreviewPubId, setActivePreviewPubId] = useState<string | null>(null);
  const [activePreviewPage, setActivePreviewPage] = useState<number>(0);

  const [downloadCounts, setDownloadCounts] = useState<{ [key: string]: number }>(
    pubListToDisplay.reduce((acc, p) => ({ ...acc, [p.id]: p.downloads }), {})
  );

  const handleDownload = (id: string, title: string, pdfUrl?: string) => {
    setDownloadCounts(prev => ({
      ...prev,
      [id]: (prev[id] || 0) + 1
    }));
    if (pdfUrl) {
      const link = document.createElement('a');
      link.href = pdfUrl;
      link.download = `${title}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      alert(`Mengunduh dokumen: ${title}\nUnduhan tersimpan di folder lokal Anda.`);
    }
  };

  const handleDownloadChartPNG = async () => {
    const element = document.getElementById('visualisasi-komparatif-container');
    if (!element) return;
    try {
      const canvas = await html2canvas(element, {
        scale: 2, // Double quality for pristine rendering
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
      });
      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      const categoryName = currentDataset?.title ? currentDataset.title.replace(/[^a-zA-Z0-9]/g, '_') : activeCategory;
      a.download = `Analisis_Komparatif_Taroada_${categoryName}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (error) {
      console.error('Gagal mengunduh gambar grafik:', error);
      alert('Maaf, gagal mengunduh gambar grafik. Silakan coba beberapa saat lagi.');
    }
  };

  const chartColors = ['#0284c7', '#ca8a04', '#eab308', '#025a9c', '#f472b6', '#34d399', '#a78bfa'];

  return (
    <div className="py-12 bg-slate-50 min-h-[600px]" id="statistik-page-root">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Page Header */}
        <div className="text-center mb-12" id="page-header">
          <motion.h2
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl font-extrabold text-gov-blue-900 tracking-tight mt-1"
          >
            {subPage === 'publikasi' && 'Publikasi Kelurahan Taroada'}
            {subPage === 'monografi' && 'Infografis Kelurahan Taroada'}
            {subPage === 'data' && 'Data Statistik Kelurahan Taroada'}
          </motion.h2>
          <div className="w-16 h-1.5 bg-amber-400 mx-auto mt-4 rounded-full" />
        </div>

        {/* ==================== SUBPAGE: DATA STATISTIK ==================== */}
        {subPage === 'data' && (
          <div className="space-y-12" id="data-stats-view">
            {/* Demographic Fast-Stats Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Total Penduduk', value: '10.599', unit: 'Jiwa', desc: 'Sensus Mandiri Tahun 2025 (5.330 L & 5.269 P)', color: 'border-l-[#004e7c]' },
                { label: 'Jumlah Kepala Keluarga', value: '2.890', unit: 'KK', desc: 'Rata-rata 3.7 anggota per KK', color: 'border-l-amber-500' },
                { label: 'Penduduk Produktif', value: '7.194', unit: 'Jiwa', desc: 'Rentang usia produktif (15-64)', color: 'border-l-emerald-500' },
                { label: 'Kepadatan Penduduk', value: '2.760', unit: 'Jiwa/km²', desc: 'Luas wilayah 706 km²', color: 'border-l-indigo-500' }
              ].map((stat, idx) => (
                <div key={idx} className={`bg-white p-5 rounded-2xl shadow-2xs border border-gray-100 border-l-4 ${stat.color} hover:shadow-xs transition-shadow`}>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{stat.label}</p>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-3xl font-extrabold text-gray-900">{stat.value}</span>
                    <span className="text-sm font-semibold text-gray-500">{stat.unit}</span>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-2 font-medium">{stat.desc}</p>
                </div>
              ))}
            </div>

            {/* Sidebar Navigation and Dynamic Content Area Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              {/* Left Column: Sidebar Navigation */}
              <div className="md:col-span-4 lg:col-span-3 space-y-4">
                <div className="bg-white rounded-2xl border border-gray-150 p-4 shadow-2xs">
                  <h4 className="font-extrabold text-gray-900 text-xs uppercase tracking-wider text-slate-400 mb-4 px-2">Kategori Data</h4>
                  
                  <div className="space-y-3">
                    {/* Data Demografi Penduduk Accordion Group */}
                    <div className="space-y-1">
                      <button 
                        onClick={() => setDemografiOpen(!demografiOpen)}
                        className="w-full flex items-center justify-between p-2 hover:bg-slate-50 rounded-xl transition-all font-bold text-sm text-slate-800 text-left cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-[#004e7c]" />
                          Demografi Penduduk
                        </span>
                        {demografiOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                      </button>

                      {demografiOpen && (
                        <div className="pl-6 space-y-1.5 pt-1">
                          <button
                            onClick={() => setActiveCategory('umur')}
                            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                              activeCategory === 'umur'
                                ? 'bg-[#004e7c]/10 text-[#004e7c] border-l-2 border-[#004e7c]'
                                : 'text-gray-500 hover:bg-slate-50 hover:text-gray-900'
                            }`}
                          >
                            Kelompok Umur & Piramida
                          </button>
                          <button
                            onClick={() => setActiveCategory('pendidikan')}
                            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                              activeCategory === 'pendidikan'
                                ? 'bg-[#004e7c]/10 text-[#004e7c] border-l-2 border-[#004e7c]'
                                : 'text-gray-500 hover:bg-slate-50 hover:text-gray-900'
                            }`}
                          >
                            Guru & Murid per Tingkat Pendidikan
                          </button>
                          <button
                            onClick={() => setActiveCategory('pekerjaan')}
                            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                              activeCategory === 'pekerjaan'
                                ? 'bg-[#004e7c]/10 text-[#004e7c] border-l-2 border-[#004e7c]'
                                : 'text-gray-500 hover:bg-slate-50 hover:text-gray-900'
                            }`}
                          >
                            Penduduk Berdasarkan Pekerjaan
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Data Infrastruktur Accordion Group */}
                    <div className="space-y-1">
                      <button 
                        onClick={() => setInfraOpen(!infraOpen)}
                        className="w-full flex items-center justify-between p-2 hover:bg-slate-50 rounded-xl transition-all font-bold text-sm text-slate-800 text-left cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <Landmark className="w-4 h-4 text-[#004e7c]" />
                          Data Infrastruktur
                        </span>
                        {infraOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                      </button>

                      {infraOpen && (
                        <div className="pl-6 space-y-1.5 pt-1">
                          <button
                            onClick={() => setActiveCategory('infra_pendidikan')}
                            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                              activeCategory === 'infra_pendidikan'
                                ? 'bg-[#004e7c]/10 text-[#004e7c] border-l-2 border-[#004e7c]'
                                : 'text-gray-500 hover:bg-slate-50 hover:text-gray-900'
                            }`}
                          >
                            Infrastruktur Pendidikan
                          </button>
                          <button
                            onClick={() => setActiveCategory('infra_kesehatan')}
                            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                              activeCategory === 'infra_kesehatan'
                                ? 'bg-[#004e7c]/10 text-[#004e7c] border-l-2 border-[#004e7c]'
                                : 'text-gray-500 hover:bg-slate-50 hover:text-gray-900'
                            }`}
                          >
                            Infrastruktur Kesehatan
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Interactive Visuals, Tables, and Downloads */}
              <div className="md:col-span-8 lg:col-span-9 space-y-8">
                {/* Polished Data Table Section */}
                <div className="bg-white p-6 rounded-3xl shadow-2xs border border-gray-150 space-y-6">
                  {/* Table title matching image style */}
                  <h3 className="font-extrabold text-slate-800 text-center tracking-tight leading-snug text-base md:text-lg sm:px-6 animate-in fade-in duration-300">
                    {currentDataset.title}
                  </h3>

                  {/* Export and download row */}
                  <div className="flex flex-wrap justify-end items-center gap-4 border-b border-gray-100 pb-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleExportData('excel', currentDataset.title, currentDataset.headers, currentDataset.rows, currentDataset.totals)}
                        className="px-4 py-2 bg-[#16a34a] hover:bg-[#15803d] text-white font-extrabold text-xs rounded-lg shadow-2xs flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Unduh Excel
                      </button>
                      <button
                        onClick={() => handleExportData('csv', currentDataset.title, currentDataset.headers, currentDataset.rows, currentDataset.totals)}
                        className="px-4 py-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-extrabold text-xs rounded-lg shadow-2xs flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Unduh CSV
                      </button>
                      <button
                        onClick={() => handleExportData('json', currentDataset.title, currentDataset.headers, currentDataset.rows, currentDataset.totals)}
                        className="px-4 py-2 bg-[#eab308] hover:bg-[#ca8a04] text-slate-900 font-extrabold text-xs rounded-lg shadow-2xs flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Unduh JSON
                      </button>
                    </div>
                  </div>

                  {/* The Data Table */}
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs sm:text-sm text-slate-700 min-w-[500px]">
                      <thead className="bg-[#1e293b] text-white font-bold">
                        <tr>
                          {currentDataset.headers.map((hdr, idx) => (
                            <th 
                              key={idx} 
                              className={`py-3.5 px-4 uppercase tracking-wider text-[11px] ${
                                idx === 0 ? 'text-left' : 'text-right'
                              }`}
                            >
                              {hdr}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {currentDataset.rows.map((row, rowIdx) => (
                          <tr key={rowIdx} className="odd:bg-white even:bg-slate-50/50 hover:bg-slate-100/50 transition-colors">
                            {row.map((val, valIdx) => (
                              <td 
                                key={valIdx} 
                                className={`py-3 px-4 ${
                                  valIdx === 0 
                                    ? 'font-bold text-slate-800 text-left' 
                                    : 'font-mono font-bold text-slate-600 text-right'
                                }`}
                              >
                                {typeof val === 'number' ? val.toLocaleString('id-ID') : val}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                      {currentDataset.totals && (
                        <tfoot>
                          <tr className="bg-[#1e293b] text-white font-extrabold border-t border-slate-700">
                            {currentDataset.totals.map((totalVal, totalIdx) => (
                              <td 
                                key={totalIdx} 
                                className={`py-3.5 px-4 text-xs sm:text-sm ${
                                  totalIdx === 0 ? 'text-left' : 'text-right font-mono'
                                }`}
                              >
                                {typeof totalVal === 'number' ? totalVal.toLocaleString('id-ID') : totalVal}
                              </td>
                            ))}
                          </tr>
                        </tfoot>
                      )}
                    </table>
                  </div>
                </div>

                {/* Visual Chart Card */}
                <div 
                  id="visualisasi-komparatif-container"
                  className="bg-white p-6 rounded-3xl shadow-2xs border border-gray-100 space-y-6"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h4 className="font-extrabold text-gray-900 text-base mb-1">Visualisasi & Analisis Komparatif</h4>
                      <p className="text-xs text-gray-500 font-semibold">
                        {activeCategory === 'umur' 
                          ? 'Grafik Piramida Penduduk (atas), perbandingan rincian (kiri), dan proporsi kontribusi kelompok umur (kanan)'
                          : 'Diagram analisis perbandingan rincian parameter (kiri) dan proporsi kontribusi total (kanan)'}
                      </p>
                    </div>
                    <button
                      onClick={handleDownloadChartPNG}
                      className="flex items-center gap-2 px-4 py-2 bg-gov-blue-600 hover:bg-gov-blue-700 text-white font-extrabold text-xs rounded-xl shadow-xs cursor-pointer transition-all active:scale-95 shrink-0"
                    >
                      <Download className="w-4 h-4" />
                      Unduh PNG
                    </button>
                  </div>

                  {/* Dedicated Piramida Penduduk Block when activeCategory === 'umur' */}
                  {activeCategory === 'umur' && (
                    <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
                        <div>
                          <span className="text-[11px] font-extrabold text-[#004e7c] bg-[#004e7c]/10 px-2.5 py-1 rounded-md uppercase tracking-wider">
                            Piramida Penduduk Kelurahan Taroada (Tahun 2025)
                          </span>
                          <p className="text-xs text-slate-500 font-medium mt-1">
                            Visualisasi Komposisi Usia & Jenis Kelamin (Laki-Laki: Kiri / Perempuan: Kanan)
                          </p>
                        </div>
                        <div className="flex items-center gap-4 text-xs font-extrabold shrink-0 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs">
                          <span className="flex items-center gap-1.5 text-sky-700">
                            <span className="w-3 h-3 rounded-xs bg-[#0284c7] inline-block" /> Laki-Laki (5.330)
                          </span>
                          <span className="flex items-center gap-1.5 text-pink-700">
                            <span className="w-3 h-3 rounded-xs bg-[#f472b6] inline-block" /> Perempuan (5.269)
                          </span>
                        </div>
                      </div>

                      <div className="h-[460px] w-full pt-2">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            layout="vertical"
                            data={POPULATION_PYRAMID_DATA}
                            margin={{ top: 10, right: 25, left: 10, bottom: 10 }}
                            stackOffset="sign"
                          >
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                            <XAxis 
                              type="number" 
                              domain={[-600, 600]} 
                              tickFormatter={(val) => Math.abs(val).toString()} 
                              tick={{ fill: '#475569', fontSize: 11, fontWeight: 600 }}
                              axisLine={{ stroke: '#cbd5e1' }}
                            />
                            <YAxis 
                              type="category" 
                              dataKey="age" 
                              tick={{ fill: '#1e293b', fontSize: 11, fontWeight: 700 }} 
                              width={55}
                              axisLine={{ stroke: '#cbd5e1' }}
                            />
                            <ReferenceLine x={0} stroke="#475569" strokeWidth={1.5} />
                            <Tooltip 
                              formatter={(value: any, name: any) => [
                                `${Math.abs(Number(value))} Jiwa`, 
                                name === 'male' ? 'Laki-Laki' : 'Perempuan'
                              ]}
                              labelFormatter={(label) => `Kelompok Umur: ${label}`}
                            />
                            <Bar dataKey="male" name="male" fill="#0284c7" stackId="pyramid" radius={[3, 0, 0, 3]} barSize={18} />
                            <Bar dataKey="female" name="female" fill="#f472b6" stackId="pyramid" radius={[0, 3, 3, 0]} barSize={18} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Chart 1: Rincian Parameter (Bar Chart) */}
                    <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 flex flex-col justify-between">
                      <div className="mb-4">
                        <span className="text-[11px] font-extrabold text-[#004e7c] bg-[#004e7c]/10 px-2.5 py-1 rounded-md uppercase tracking-wider">
                          Grafik Perbandingan Rincian
                        </span>
                      </div>
                      <div className="h-72 w-full">
                        {activeCategory === 'umur' && (
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={currentDataset.chartData as any} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                              <Tooltip formatter={(value) => `${value} Jiwa`} />
                              <Legend verticalAlign="top" height={36} iconType="circle" />
                              <Bar dataKey="Laki-Laki" fill="#0284c7" radius={[4, 4, 0, 0]} maxBarSize={20} />
                              <Bar dataKey="Perempuan" fill="#f472b6" radius={[4, 4, 0, 0]} maxBarSize={20} />
                            </BarChart>
                          </ResponsiveContainer>
                        )}

                        {activeCategory === 'pendidikan' && (
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={currentDataset.chartData as any} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 9 }} axisLine={false} tickLine={false} />
                              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                              <Tooltip formatter={(value) => `${value} Orang`} />
                              <Legend verticalAlign="top" height={36} iconType="circle" />
                              <Bar dataKey="Guru" fill="#004e7c" radius={[4, 4, 0, 0]} maxBarSize={20} />
                              <Bar dataKey="Murid" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={20} />
                            </BarChart>
                          </ResponsiveContainer>
                        )}

                        {activeCategory === 'pekerjaan' && (
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart layout="vertical" data={currentDataset.chartData as any} margin={{ top: 10, right: 10, left: 30, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                              <XAxis type="number" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                              <YAxis dataKey="name" type="category" tick={{ fill: '#64748b', fontSize: 9 }} axisLine={false} tickLine={false} width={110} />
                              <Tooltip formatter={(value) => `${value} Jiwa`} />
                              <Legend verticalAlign="top" height={36} iconType="circle" />
                              <Bar dataKey="Jumlah" fill="#004e7c" radius={[0, 4, 4, 0]} maxBarSize={12} />
                            </BarChart>
                          </ResponsiveContainer>
                        )}

                        {activeCategory === 'infra_pendidikan' && (
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={currentDataset.chartData as any} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                              <Tooltip formatter={(value) => `${value} Unit`} />
                              <Legend verticalAlign="top" height={36} iconType="circle" />
                              <Bar dataKey="Total" name="Total Unit" fill="#004e7c" radius={[4, 4, 0, 0]} maxBarSize={24} />
                            </BarChart>
                          </ResponsiveContainer>
                        )}

                        {activeCategory === 'infra_kesehatan' && (
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={currentDataset.chartData as any} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                              <Tooltip formatter={(value) => `${value} Unit`} />
                              <Legend verticalAlign="top" height={36} iconType="circle" />
                              <Bar dataKey="Total" name="Total Unit" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={24} />
                            </BarChart>
                          </ResponsiveContainer>
                        )}
                      </div>
                    </div>

                    {/* Chart 2: Proporsi Kontribusi Total (Pie Chart) */}
                    <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 flex flex-col justify-between">
                      <div className="mb-4">
                        <span className="text-[11px] font-extrabold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md uppercase tracking-wider">
                          Grafik Proporsi & Komposisi Total
                        </span>
                      </div>
                      <div className="h-72 w-full flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={
                                activeCategory === 'umur' ? [
                                  { name: 'Anak-Anak (0-14 Thn)', value: 2776 },
                                  { name: 'Usia Produktif (15-64 Thn)', value: 7194 },
                                  { name: 'Lansia (65+ Thn)', value: 629 }
                                ] :
                                activeCategory === 'pendidikan' ? [
                                  { name: 'TK', value: 170 },
                                  { name: 'SD/Sederajat', value: 1572 },
                                  { name: 'SMP/Sederajat', value: 607 },
                                  { name: 'SMA/SMK/Sederajat', value: 194 }
                                ] :
                                activeCategory === 'pekerjaan' ? currentDataset.chartData.map((d: any) => ({ name: d.name, value: Number(d.Jumlah) || 0 })) :
                                currentDataset.chartData.map((d: any) => ({ name: d.name, value: Number(d.Total) || Number(d.Jumlah) || 0 }))
                              }
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={85}
                              paddingAngle={3}
                              dataKey="value"
                            >
                              {Array.from({ length: 10 }).map((_, idx) => (
                                <Cell key={`cell-${idx}`} fill={['#004e7c', '#0284c7', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#64748b', '#06b6d4', '#14b8a6', '#f43f5e'][idx]} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(value) => `${value}`} />
                            <Legend verticalAlign="bottom" height={48} iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ==================== SUBPAGE: PUBLIKASI DOKUMEN ==================== */}
        {subPage === 'publikasi' && (
          <div className="max-w-4xl mx-auto space-y-6" id="publications-view">
            {/* Publication Cards List */}
            <div className="space-y-6">
              {pubListToDisplay.map((pub) => {
                const isPreviewOpen = activePreviewPubId === pub.id;
                return (
                  <div key={pub.id} className="space-y-4">
                    <div 
                      onClick={() => {
                        setActivePreviewPubId(prev => prev === pub.id ? null : pub.id);
                      }}
                      className={`bg-white p-5 sm:p-6 rounded-3xl shadow-2xs border ${
                        isPreviewOpen ? 'border-[#004e7c] ring-2 ring-[#004e7c]/20' : 'border-gray-150 hover:border-gov-blue-300'
                      } flex flex-col sm:flex-row gap-6 transition-all duration-300 cursor-pointer group`}
                    >
                      {/* Left: Book Cover Image rendered directly from PDF page 1 */}
                      <PdfThumbnail 
                        pdfUrl={pub.pdfUrl} 
                        title={pub.title} 
                        fallbackCover={pub.cover}
                      />
     
                      {/* Right: Details */}
                      <div className="flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          {/* Calendar & Date */}
                          <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <rect width="18" height="18" x="3" y="4" rx="2" ry="2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              <line x1="16" x2="16" y1="2" y2="6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              <line x1="8" x2="8" y1="2" y2="6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              <line x1="3" x2="21" y1="10" y2="10" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            <span>{pub.formattedDate}</span>
                          </div>
     
                          {/* Title */}
                          <h5 className="font-extrabold text-[#014282] text-base sm:text-lg tracking-tight group-hover:text-gov-blue-800 transition-colors">
                            {pub.title}
                          </h5>
     
                          {/* Description */}
                          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-medium">
                            {pub.description}
                          </p>
                        </div>
     
                        {/* Metadata & Actions */}
                        <div className="pt-3 border-t border-gray-100 flex flex-wrap gap-4 items-center justify-between">
                          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-gray-500">
                            <span className="font-mono text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">{pub.size}</span>
                          </div>
     
                          <div className="flex gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setActivePreviewPubId(prev => prev === pub.id ? null : pub.id);
                              }}
                              className={`px-4 py-2 text-xs font-extrabold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                                isPreviewOpen 
                                  ? 'bg-[#004e7c] text-white' 
                                  : 'text-[#004e7c] bg-[#004e7c]/10 hover:bg-[#004e7c]/20'
                              }`}
                            >
                              <Eye className="w-3.5 h-3.5" />
                              {isPreviewOpen ? 'Sembunyikan Reader' : 'Pratinjau'}
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDownload(pub.id, pub.title, pub.pdfUrl);
                              }}
                              className="flex items-center gap-1.5 px-4 py-2 bg-[#004e7c] hover:bg-[#003d61] text-white font-extrabold text-xs rounded-lg shadow-xs cursor-pointer transition-all active:scale-95"
                            >
                              <Download className="w-3.5 h-3.5" />
                              Unduh PDF
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Inline PDF Reader when active */}
                    {isPreviewOpen && (
                      <InlinePdfReader 
                        pdfUrl={pub.pdfUrl} 
                        title={pub.title} 
                        size={pub.size} 
                        onClose={() => setActivePreviewPubId(null)}
                        onDownload={() => handleDownload(pub.id, pub.title, pub.pdfUrl)}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== SUBPAGE: INFOGRAFIS & MONOGRAFI ==================== */}
        {subPage === 'monografi' && (
          <div className="space-y-12" id="monograph-view">
            {/* Infografis Section */}
            <div className="space-y-8 animate-in fade-in duration-300">
              <div className="text-center max-w-4xl mx-auto space-y-3">
                <h2 className="text-3xl md:text-5xl font-extralight text-slate-800 tracking-tight leading-none">
                  Infografis Kelurahan Taroada
                </h2>
                <p className="text-sm md:text-base text-gray-500 leading-relaxed max-w-3xl mx-auto">
                  Infografis adalah sajian data visual yang menyampaikan informasi penting secara ringkas, menarik, dan mudah dipahami oleh masyarakat Kelurahan Taroada.
                </p>
              </div>

              {/* Grid of Infographic Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2 max-w-5xl mx-auto">
                {itemsToDisplay.map((item, idx) => (
                  <div 
                    key={item.id || idx}
                    onClick={() => setSelectedInfografis(item)}
                    className="bg-white rounded-3xl overflow-hidden border border-gray-150 shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group cursor-pointer h-full"
                  >
                    {/* Image Area */}
                    <div className="p-4 flex-1 flex items-center justify-center bg-slate-50/50 min-h-[220px]">
                      <img src={item.image} alt={item.title} className="w-full h-auto max-h-80 object-contain rounded-xl shadow-xs group-hover:scale-[1.02] transition-transform duration-300" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
                    </div>
                    
                    {/* Yellow Button Footer */}
                    <div className="bg-[#eab308] group-hover:bg-[#f59e0b] text-slate-900 font-extrabold text-center py-3.5 text-xs sm:text-sm tracking-wide transition-colors border-t border-amber-400">
                      {item.title}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Monografi Section - Placed directly below Infografis */}
            <div className="border-t border-gray-200 pt-12 space-y-10 animate-in fade-in duration-300">
              <div className="text-center max-w-4xl mx-auto space-y-2">
                <h3 className="text-2xl md:text-4xl font-extralight text-slate-800 tracking-tight">
                  Monografi Kelurahan Taroada
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 max-w-2xl mx-auto">
                  Data administrasi umum, kondisi geografis, dan rekapitulasi kependudukan Kelurahan Taroada.
                </p>
              </div>

              {/* 1. Dashboard Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {[
                  { title: 'Koordinat Geografis', value: '119.5312 BT / 5.0114 LS', desc: 'Peta Kecamatan Turikale, Maros', icon: Map, color: 'bg-white text-gray-900 border border-gray-150' },
                  { title: 'Status Pemerintahan', value: 'Kelurahan Definitif', desc: 'Tingkat Swasembada Mandiri', icon: Table, color: 'bg-white text-gray-900 border border-gray-150' },
                  { title: 'Jumlah Ketua RT / RW', value: '18 RT / 6 RW', desc: 'Sinergi Kelembagaan Warga', icon: Users, color: 'bg-white text-gray-900 border border-gray-150' }
                ].map((badge, idx) => {
                  const Icon = badge.icon;
                  return (
                    <div key={idx} className={`p-6 rounded-2xl shadow-2xs flex gap-4 items-center ${badge.color}`}>
                      <div className="p-3 bg-amber-400 text-gov-blue-950 rounded-xl shrink-0">
                        <Icon className="w-5 h-5 fill-gov-blue-950 text-gov-blue-950" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">{badge.title}</p>
                        <p className="font-extrabold text-sm sm:text-base mt-1">{badge.value}</p>
                        <p className="text-[10px] text-gray-400 mt-1 font-medium">{badge.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 2. Teritorial & Geografis */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Block: Peta Geografis & Batas Wilayah Info */}
                <div className="lg:col-span-12 bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-2xs flex flex-col justify-between">
                  <div>
                    <h4 className="font-extrabold text-gray-900 text-base mb-1">Informasi Teritorial & Geografis</h4>
                    <p className="text-xs text-gray-500 font-medium">Letak astronomis dan pembatasan wilayah Kelurahan Taroada</p>
                  </div>

                  <div className="space-y-4 my-6">
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                      <div className="flex justify-between items-center text-xs border-b border-gray-100 pb-2">
                        <span className="font-bold text-gray-500">Letak Astronomis</span>
                        <span className="font-mono font-bold text-slate-800">119.5312° BT / 5.0114° LS</span>
                      </div>
                      <div className="flex justify-between items-center text-xs border-b border-gray-100 pb-2">
                        <span className="font-bold text-gray-500">Ketinggian Wilayah</span>
                        <span className="font-bold text-slate-800">15 - 20 meter dpl</span>
                      </div>
                      <div className="flex justify-between items-center text-xs pb-1">
                        <span className="font-bold text-gray-500">Kepadatan Wilayah</span>
                        <span className="font-bold text-[#004e7c]">Padat (1.755 Jiwa/km²)</span>
                      </div>
                    </div>

                    <div className="text-xs space-y-2">
                      <p className="font-bold text-slate-600 uppercase tracking-wider text-[10px]">Batas Administrasi Wilayah:</p>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="p-2 bg-emerald-50 rounded-lg text-emerald-800 border border-emerald-100">
                          <span className="block text-[9px] font-bold text-emerald-600 uppercase">Utara</span>
                          <span className="font-bold text-xs">Kelurahan Adatongeng</span>
                        </div>
                        <div className="p-2 bg-blue-50 rounded-lg text-blue-800 border border-blue-100">
                          <span className="block text-[9px] font-bold text-blue-600 uppercase">Selatan</span>
                          <span className="font-bold text-xs">Kelurahan Bontoa</span>
                        </div>
                        <div className="p-2 bg-amber-50 rounded-lg text-amber-800 border border-amber-100">
                          <span className="block text-[9px] font-bold text-amber-600 uppercase">Barat</span>
                          <span className="font-bold text-xs">Kelurahan Pallantikang</span>
                        </div>
                        <div className="p-2 bg-purple-50 rounded-lg text-purple-800 border border-purple-100">
                          <span className="block text-[9px] font-bold text-purple-600 uppercase">Timur</span>
                          <span className="font-bold text-xs">Desa Bonto Matene</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. Detailed Monograph Tables */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
                {/* Table 1: General Monograph */}
                <div className="bg-white p-6 rounded-3xl shadow-2xs border border-gray-100">
                  <h4 className="font-extrabold text-gray-900 text-base mb-4 flex items-center gap-2">
                    <Table className="w-4 h-4 text-gov-blue-600" />
                    Data Administrasi Umum
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-700">
                      <thead>
                        <tr className="border-b border-gray-100 text-gray-400 font-bold text-xs uppercase">
                          <th className="py-2">Parameter Monografi</th>
                          <th className="py-2 text-right">Nilai / Deskripsi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {MONOGRAPH_DATA.general.map((row, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-2.5 font-medium text-gray-500">{row.key}</td>
                            <td className="py-2.5 text-right font-semibold text-gray-900">{row.value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Table 2: Geography Monograph */}
                <div className="bg-white p-6 rounded-3xl shadow-2xs border border-gray-100">
                  <h4 className="font-extrabold text-gray-900 text-base mb-4 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-gov-blue-600" />
                    Monografi Geografis Utama
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-700">
                      <thead>
                        <tr className="border-b border-gray-100 text-gray-400 font-bold text-xs uppercase">
                          <th className="py-2">Kondisi Geografis</th>
                          <th className="py-2 text-right">Nilai / Deskripsi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {MONOGRAPH_DATA.geography.map((row, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-2.5 font-medium text-gray-500">{row.key}</td>
                            <td className="py-2.5 text-right font-semibold text-gray-900">{row.value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Table 3: Demographics summary */}
                <div className="bg-white p-6 rounded-3xl shadow-2xs border border-gray-100">
                  <h4 className="font-extrabold text-gray-900 text-base mb-4 flex items-center gap-2">
                    <Users className="w-4 h-4 text-gov-blue-600" />
                    Rekapitulasi Kependudukan
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-700">
                      <thead>
                        <tr className="border-b border-gray-100 text-gray-400 font-bold text-xs uppercase">
                          <th className="py-2">Struktur Kependudukan</th>
                          <th className="py-2 text-right">Jumlah Jiwa / KK</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {MONOGRAPH_DATA.demographics.map((row, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-2.5 font-medium text-gray-500">{row.key}</td>
                            <td className="py-2.5 text-right font-semibold text-gray-900">{row.value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Pop Up for Infographics */}
            {selectedInfografis && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs transition-all duration-300">
                <div className="relative bg-white rounded-3xl overflow-hidden shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200">
                  {/* Modal Header */}
                  <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-slate-50">
                    <h3 className="font-extrabold text-slate-800 text-lg">
                      Infografis {selectedInfografis.title}
                    </h3>
                    <button
                      onClick={() => setSelectedInfografis(null)}
                      className="p-2 hover:bg-gray-200 rounded-full text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  {/* Modal Body with Scrollable content */}
                  <div className="p-6 overflow-y-auto flex justify-center items-center bg-slate-100 min-h-[300px]">
                    <img src={selectedInfografis.image} alt={selectedInfografis.title} className="max-h-[60vh] object-contain rounded-xl border border-gray-200 shadow-md" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
                  </div>

                  {/* Modal Footer */}
                  <div className="p-5 border-t border-gray-100 flex justify-between items-center bg-slate-50">
                    <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Format: PNG • Resolusi Tinggi</span>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setSelectedInfografis(null)}
                        className="px-5 py-2.5 text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all cursor-pointer"
                      >
                        Tutup
                      </button>
                      <button
                        onClick={() => handleDownloadInfografis(selectedInfografis.image, selectedInfografis.filename)}
                        className="px-6 py-2.5 text-sm font-bold text-white bg-[#004e7c] hover:bg-[#003d61] rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-xs"
                      >
                        <Download className="w-4 h-4" />
                        Unduh PNG
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Modal: Pratinjau Publikasi */}
        {selectedPublication && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-gray-100 flex flex-col overflow-hidden max-h-[90vh] animate-in zoom-in-95 duration-200">
              {/* Modal Header */}
              <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-[#004e7c]/10 text-[#004e7c] rounded-xl">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-950 text-sm sm:text-base">Pratinjau Publikasi</h4>
                    <p className="text-[11px] text-slate-500 font-semibold">{selectedPublication.title}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedPublication(null)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-slate-100 rounded-full transition-all cursor-pointer"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
 
              {/* Modal Body: Two-panel reader feel */}
              <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-12 bg-slate-100 min-h-[400px]">
                {/* Left Panel: Cover and Info */}
                <div className="md:col-span-4 p-6 bg-white border-r border-slate-200 flex flex-col items-center justify-between space-y-6">
                  <div className="flex flex-col items-center space-y-4 w-full">
                    <PdfThumbnail 
                      pdfUrl={selectedPublication.pdfUrl} 
                      title={selectedPublication.title} 
                      fallbackCover={selectedPublication.cover}
                      className="w-[140px] h-[195px]"
                    />
                    <div className="text-center">
                      <span className="bg-[#004e7c]/10 text-[#004e7c] text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                        {selectedPublication.category}
                      </span>
                    </div>
                    <div className="w-full space-y-2.5 pt-2">
                      <div className="flex justify-between text-xs border-b border-slate-100 pb-2">
                        <span className="text-gray-400 font-medium">Tanggal Rilis:</span>
                        <span className="text-slate-700 font-bold">{selectedPublication.formattedDate}</span>
                      </div>
                      <div className="flex justify-between text-xs border-b border-slate-100 pb-2">
                        <span className="text-gray-400 font-medium">Ukuran File:</span>
                        <span className="text-slate-700 font-mono font-bold">{selectedPublication.size}</span>
                      </div>
                      <div className="flex justify-between text-xs border-b border-slate-100 pb-2">
                        <span className="text-gray-400 font-medium">Total Unduhan:</span>
                        <span className="text-slate-700 font-bold">{downloadCounts[selectedPublication.id] || selectedPublication.downloads} kali</span>
                      </div>
                    </div>
                  </div>
 
                  {/* Info Notice */}
                  <div className="bg-[#004e7c]/5 p-3.5 rounded-xl border border-[#004e7c]/10 text-[#004e7c] w-full text-[11px] leading-relaxed">
                    Dokumen ini adalah arsip resmi kelurahan. Anda dapat mengunduh salinan lengkap dalam format PDF secara gratis.
                  </div>
                </div>
 
                {/* Right Panel: Interactive PDF Reader */}
                <div className="md:col-span-8 p-4 sm:p-6 flex flex-col justify-between space-y-4 bg-slate-100">
                  <InlinePdfReader 
                    pdfUrl={selectedPublication.pdfUrl} 
                    title={selectedPublication.title} 
                    size={selectedPublication.size} 
                    onDownload={() => handleDownload(selectedPublication.id, selectedPublication.title, selectedPublication.pdfUrl)}
                  />
                </div>
              </div>
 
              {/* Modal Footer */}
              <div className="p-5 border-t border-gray-100 flex justify-end gap-3 bg-slate-50">
                <button
                  onClick={() => setSelectedPublication(null)}
                  className="px-5 py-2.5 text-sm font-bold text-gray-600 bg-white hover:bg-gray-100 border border-gray-200 rounded-xl transition-all cursor-pointer"
                >
                  Tutup Pratinjau
                </button>
                <button
                  onClick={() => handleDownload(selectedPublication.id, selectedPublication.title, selectedPublication.pdfUrl)}
                  className="px-6 py-2.5 text-sm font-bold text-white bg-[#004e7c] hover:bg-[#003d61] rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-xs"
                >
                  <Download className="w-4 h-4" />
                  Unduh PDF Lengkap
                </button>
              </div>
            </div>
          </div>
        )}
 
      </div>
    </div>
  );
}
