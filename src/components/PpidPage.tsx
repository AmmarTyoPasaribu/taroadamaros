/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, FormEvent } from 'react';
import { 
  FileText, Download, Clock, Folder, AlertTriangle, CheckCircle2, 
  Search, Shield, Info, X, ExternalLink, Send, Scale, BookOpen, Layers
} from 'lucide-react';
import pdfMonografi from '../assets/taroada/publikasi/Monografi Kel. Taroada_OK.pdf';
import { PpidDocumentItem } from '../types';

interface PpidPageProps {
  ppidList?: PpidDocumentItem[];
}

export default function PpidPage({ ppidList }: PpidPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | 'BERKALA' | 'SERTA_MERTA' | 'SETIAP_SAAT'>('ALL');
  const [showLawModal, setShowLawModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);

  // Request Form States
  const [reqName, setReqName] = useState('');
  const [reqNik, setReqNik] = useState('');
  const [reqEmail, setReqEmail] = useState('');
  const [reqPhone, setReqPhone] = useState('');
  const [reqInfoDetail, setReqInfoDetail] = useState('');
  const [reqPurpose, setReqPurpose] = useState('');
  const [reqMethod, setReqMethod] = useState('Email');
  const [reqSubmittedCode, setReqSubmittedCode] = useState<string | null>(null);

  // Default fallback PPID document
  const defaultDocs: PpidDocumentItem[] = [
    {
      id: 'doc-monografi-2026',
      title: 'Monografi & Profil Kelurahan Taroada 2026',
      category: 'BERKALA',
      categoryLabel: 'Profil Wilayah & Statistik Kependudukan',
      description: 'Publikasi Resmi Monografi Kelurahan Taroada mencakup data demografi, geografis, serta fasilitas umum.',
      date: 'Senin, 15 Januari 2026',
      downloads: 124,
      fileSize: '4.2 MB',
      fileType: 'PDF Document',
      pdfUrl: pdfMonografi,
      filename: 'Monografi Kel. Taroada_OK.pdf'
    }
  ];

  const documents = (ppidList && ppidList.length > 0) ? ppidList : defaultDocs;
  const [downloadCounts, setDownloadCounts] = useState<{ [id: string]: number }>({});

  const handleDownload = (docId: string) => {
    setDownloadCounts(prev => ({ ...prev, [docId]: (prev[docId] || 0) + 1 }));
    const target = documents.find(d => d.id === docId);
    if (target) {
      if (target.pdfUrl) {
        const link = document.createElement('a');
        link.href = target.pdfUrl;
        link.download = target.filename || `${target.title}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        alert(`Mengunduh berkas: ${target.title} (${target.fileSize})...`);
      }
    }
  };

  const handleRequestSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!reqName || !reqNik || !reqEmail || !reqPhone || !reqInfoDetail) {
      alert('Mohon isi semua data permohonan!');
      return;
    }
    const randomCode = `PPID-REQ-${Math.floor(10000 + Math.random() * 90000)}`;
    setReqSubmittedCode(randomCode);
  };

  const filteredDocs = selectedCategory === 'ALL' 
    ? documents 
    : documents.filter(d => d.category === selectedCategory);

  return (
    <div className="bg-slate-50/60 min-h-screen py-10 px-4 sm:px-6 lg:px-12 font-sans">
      <div className="max-w-6xl mx-auto space-y-12">
        
        {/* ==================== TOP HERO & PPID DESCRIPTION ==================== */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-2xs space-y-4">
          <h1 className="text-3xl sm:text-4xl font-black text-gov-blue-900 tracking-tight">
            PPID Kelurahan Taroada
          </h1>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pt-2">
            <p className="text-slate-700 text-sm leading-relaxed font-semibold flex-1">
              Pejabat Pengelola Informasi dan Dokumentasi (PPID) adalah pejabat yang bertanggung jawab di bidang penyimpanan, pendokumentasian, penyediaan, dan/atau pelayanan informasi di badan publik.
            </p>
            <button
              onClick={() => setShowLawModal(true)}
              className="px-5 py-2.5 rounded-xl border border-gov-blue-800 text-gov-blue-800 bg-white hover:bg-gov-blue-50 font-bold text-xs sm:text-sm transition-all shadow-2xs cursor-pointer flex items-center gap-2 shrink-0"
            >
              <Scale className="w-4 h-4" />
              <span>Dasar Hukum PPID</span>
            </button>
          </div>
        </div>

        {/* ==================== INFORMASI PUBLIK TERBARU SECTION ==================== */}
        <div className="space-y-4">
          <div className="space-y-0.5">
            <h2 className="text-2xl sm:text-3xl font-black text-gov-blue-900 tracking-tight">
              INFORMASI PUBLIK TERBARU
            </h2>
            <p className="text-xs text-slate-500 font-semibold">
              Dokumen Resmi dan Transparansi Informasi Publik
            </p>
          </div>

          {/* Document Cards List */}
          <div className="space-y-4 pt-2">
            {documents.map((doc) => (
              <div 
                key={doc.id}
                className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-xs transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                {/* Left Document Metadata */}
                <div className="space-y-2 flex-1">
                  <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                    {doc.title}
                  </h3>
                  
                  {doc.description && (
                    <p className="text-xs text-slate-600 font-medium leading-relaxed">
                      {doc.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 font-medium pt-1">
                    <div className="flex items-center gap-1.5 text-slate-600 font-semibold">
                      <FileText className="w-4 h-4 text-gov-blue-800 shrink-0" />
                      <span>{doc.categoryLabel || 'Dokumen Informasi Publik'}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-slate-500">
                      <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{doc.date}</span>
                    </div>

                    <span className="bg-slate-100 text-slate-600 text-[11px] font-bold px-2.5 py-0.5 rounded-md">
                      {doc.fileSize || 'PDF'}
                    </span>
                  </div>
                </div>

                {/* Right Action Button (Unduh ONLY) */}
                <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                  <button
                    onClick={() => handleDownload(doc.id)}
                    className="px-6 py-2.5 rounded-xl border border-gov-blue-800 text-gov-blue-800 hover:bg-gov-blue-900 hover:text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer flex items-center justify-center gap-2 bg-white shadow-2xs"
                  >
                    <Download className="w-4 h-4" />
                    Unduh
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* ==================== MODAL: DASAR HUKUM ==================== */}
      {showLawModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white max-w-2xl w-full rounded-3xl shadow-2xl border border-slate-200 overflow-hidden space-y-5 p-6 sm:p-8 relative">
            <button
              onClick={() => setShowLawModal(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700 bg-slate-100 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="p-3 bg-gov-blue-50 text-gov-blue-800 rounded-2xl">
                <Scale className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900">Dasar Hukum PPID</h3>
                <p className="text-xs text-slate-500 font-medium">Landasan Regulasi Keterbukaan Informasi Publik</p>
              </div>
            </div>

            <div className="space-y-3.5 text-xs text-slate-700 leading-relaxed font-medium max-h-[60vh] overflow-y-auto pr-2">
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1">
                <p className="font-extrabold text-gov-blue-900 text-sm">1. Undang-Undang Nomor 14 Tahun 2008</p>
                <p>Tentang Keterbukaan Informasi Publik (KIP) yang menjamin hak warga negara untuk mengetahui rencana pembuatan kebijakan publik, program keputusan publik, dan proses pengambilan keputusan publik.</p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1">
                <p className="font-extrabold text-gov-blue-900 text-sm">2. Peraturan Menteri Dalam Negeri Nomor 3 Tahun 2017</p>
                <p>Tentang Pedoman Pengelolaan Pelayanan Informasi dan Dokumentasi di Lingkungan Kementerian Dalam Negeri dan Pemerintah Daerah.</p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1">
                <p className="font-extrabold text-gov-blue-900 text-sm">3. Peraturan Komisi Informasi Nomor 1 Tahun 2018</p>
                <p>Tentang Standar Layanan Informasi Publik Desa / Kelurahan untuk menjamin transparansi pemerintahan di tingkat terdepan.</p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1">
                <p className="font-extrabold text-gov-blue-900 text-sm">4. Peraturan Bupati Maros No. 24 Tahun 2020</p>
                <p>Tentang Tata Cara Pelayanan Informasi Publik dan Pengelolaan Dokumen Pemerintahan Daerah Kabupaten Maros.</p>
              </div>
            </div>

            <div className="pt-2 text-right border-t border-slate-100">
              <button
                onClick={() => setShowLawModal(false)}
                className="px-5 py-2.5 bg-gov-blue-900 text-white font-bold text-xs rounded-xl hover:bg-gov-blue-800 transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}


      {/* ==================== MODAL: AJUKAN PERMOHONAN INFORMASI ==================== */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white max-w-2xl w-full rounded-3xl shadow-2xl border border-slate-200 overflow-hidden space-y-6 p-6 sm:p-8 relative">
            <button
              onClick={() => setShowRequestModal(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700 bg-slate-100 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-lg font-black text-slate-900">Formulir Permohonan Informasi PPID</h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Isi rincian informasi publik yang ingin Anda dapatkan dari Pemerintah Kelurahan Taroada.
              </p>
            </div>

            {reqSubmittedCode ? (
              <div className="p-6 bg-gov-blue-50 rounded-2xl border border-gov-blue-200 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-gov-blue-800 mx-auto" />
                <h4 className="font-extrabold text-gov-blue-900 text-base">Permohonan Informasi Berhasil Diajukan!</h4>
                <p className="text-xs text-gov-blue-800 leading-relaxed font-medium">
                  Kode Registrasi Permohonan PPID Anda:
                </p>
                <div className="p-3 bg-white rounded-xl border border-gov-blue-300 font-mono font-black text-lg text-gov-blue-900">
                  {reqSubmittedCode}
                </div>
                <p className="text-[11px] text-gov-blue-700 font-medium">
                  Petugas PPID Kelurahan Taroada akan menindaklanjuti permohonan Anda dalam waktu maksimal 3-10 hari kerja.
                </p>
                <button
                  onClick={() => setShowRequestModal(false)}
                  className="px-5 py-2.5 bg-gov-blue-900 text-white font-bold text-xs rounded-xl hover:bg-gov-blue-800 transition-colors mt-2 cursor-pointer"
                >
                  Selesai
                </button>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} className="space-y-4 max-h-[65vh] overflow-y-auto pr-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Nama Lengkap *</label>
                    <input
                      type="text"
                      required
                      value={reqName}
                      onChange={(e) => setReqName(e.target.value)}
                      placeholder="Nama lengkap pemohon"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-gov-blue-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">NIK / Nomor KTP *</label>
                    <input
                      type="text"
                      required
                      value={reqNik}
                      onChange={(e) => setReqNik(e.target.value)}
                      placeholder="16 digit NIK"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono focus:ring-2 focus:ring-gov-blue-500 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Email *</label>
                    <input
                      type="email"
                      required
                      value={reqEmail}
                      onChange={(e) => setReqEmail(e.target.value)}
                      placeholder="email@domain.com"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-gov-blue-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">No. HP / WhatsApp *</label>
                    <input
                      type="tel"
                      required
                      value={reqPhone}
                      onChange={(e) => setReqPhone(e.target.value)}
                      placeholder="081234567890"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono focus:ring-2 focus:ring-gov-blue-500 outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Rincian Informasi Yang Dibutuhkan *</label>
                  <textarea
                    required
                    rows={3}
                    value={reqInfoDetail}
                    onChange={(e) => setReqInfoDetail(e.target.value)}
                    placeholder="Jelaskan secara spesifik dokumen/data informasi yang Anda minta..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-gov-blue-500 outline-none leading-relaxed"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Tujuan Penggunaan Informasi</label>
                  <input
                    type="text"
                    value={reqPurpose}
                    onChange={(e) => setReqPurpose(e.target.value)}
                    placeholder="Contoh: Penelitian Akademis / Bahan Tugas Akhir / Informasi Publik"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-gov-blue-500 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Cara Memperoleh / Mengirimkan Informasi</label>
                  <select
                    value={reqMethod}
                    onChange={(e) => setReqMethod(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-gov-blue-500 outline-none font-medium bg-white"
                  >
                    <option value="Email">Kirim File Digital via Email</option>
                    <option value="WhatsApp">Kirim File Digital via WhatsApp</option>
                    <option value="Langsung">Mengambil Salinan Fisik di Kantor Kelurahan</option>
                  </select>
                </div>

                <div className="pt-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowRequestModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-gov-blue-900 text-white font-extrabold text-xs rounded-xl hover:bg-gov-blue-800 transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Kirim Permohonan
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
