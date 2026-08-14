/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, FormEvent, ChangeEvent } from 'react';
import { 
  MessageSquareText, Send, Paperclip, CheckCircle2, 
  FileText, User, Mail, Phone, MapPin, 
  Image as ImageIcon, X, PhoneCall
} from 'lucide-react';
import { PengaduanItem, ServiceContactItem } from '../types';
import { DEFAULT_SERVICE_CONTACTS } from '../data';
import { getSupabase } from '../lib/supabaseClient';
import { uploadAttachment } from '../lib/storage';

interface PengaduanPageProps {
  serviceContacts?: ServiceContactItem[];
}

export default function PengaduanPage({ serviceContacts }: PengaduanPageProps = {}) {
  const contactsList = serviceContacts && serviceContacts.length > 0 ? serviceContacts : DEFAULT_SERVICE_CONTACTS;

  // Form fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Layanan Administrasi Kependudukan');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [attachmentPreview, setAttachmentPreview] = useState<string | null>(null);

  // States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<PengaduanItem | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAttachment(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachmentPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeAttachment = () => {
    setAttachment(null);
    setAttachmentPreview(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !phone || !address || !title || !description) {
      alert('Mohon lengkapi semua kolom bertanda bintang (*)!');
      return;
    }

    setIsSubmitting(true);

    try {
      let attachmentUrl: string | undefined;
      if (attachment) {
        attachmentUrl = await uploadAttachment(attachment);
      }

      const newComplaint: PengaduanItem = {
        id: `pgd-${Date.now()}`,
        fullName,
        email,
        phone,
        address,
        title,
        description,
        category,
        attachmentName: attachment ? attachment.name : undefined,
        attachmentUrl,
        status: 'Pending',
        createdAt: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })
      };

      const { error } = await getSupabase().from('complaints').insert({
        id: newComplaint.id,
        full_name: newComplaint.fullName,
        email: newComplaint.email,
        phone: newComplaint.phone,
        address: newComplaint.address,
        title: newComplaint.title,
        description: newComplaint.description,
        category: newComplaint.category,
        attachment_name: newComplaint.attachmentName,
        attachment_url: newComplaint.attachmentUrl,
        status: newComplaint.status,
      });

      if (error) throw error;

      setSubmittedTicket(newComplaint);

      // Reset form
      setFullName('');
      setEmail('');
      setPhone('');
      setAddress('');
      setTitle('');
      setDescription('');
      setAttachment(null);
      setAttachmentPreview(null);
    } catch (err: any) {
      alert(err?.message || 'Gagal mengirim pengaduan. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-gov-blue-900 via-gov-blue-800 to-sky-900 text-white py-12 px-4 sm:px-6 lg:px-8 shadow-md">
        <div className="max-w-7xl mx-auto">
          <div className="space-y-3 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-400 text-gov-blue-950 font-extrabold text-xs rounded-full uppercase tracking-wider">
              <MessageSquareText className="w-4 h-4" />
              Layanan Publik & Aspirasi Warga
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">Formulir Pengaduan Online</h1>
            <p className="text-slate-200 text-xs sm:text-sm leading-relaxed font-medium">
              Sampaikan keluhan, aspirasi, atau pengaduan masalah di lingkungan Anda secara langsung kepada Pemerintah Kelurahan Taroada. Laporan Anda terjamin kerahasiaannya dan diproses secara transparan.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Form Column */}
          <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-gov-blue-600" />
                Isi Formulir Pengaduan
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-1">
                Harap isi data diri dan penjelasan pengaduan dengan jujur dan jelas.
              </p>
            </div>

            {submittedTicket && (
              <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-2xl space-y-3 animate-in fade-in">
                <div className="flex items-center gap-2 text-emerald-800 font-extrabold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  Pengaduan Berhasil Terkirim!
                </div>
                <p className="text-xs text-emerald-700 leading-relaxed font-medium">
                  Terima kasih, pengaduan Anda mengenai <strong className="text-gov-blue-900 font-bold">"{submittedTicket.title}"</strong> telah berhasil terkirim dan dicatat oleh Pemerintah Kelurahan Taroada.
                </p>
                <div className="p-3 bg-white rounded-xl border border-emerald-200 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    Pelapor: <strong>{submittedTicket.fullName}</strong>
                  </span>
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-lg">
                    Status: Pending
                  </span>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Row 1: Nama Lengkap & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-gov-blue-600" />
                    Nama Lengkap <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Muhammad Rusli"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-gov-blue-500 focus:border-transparent outline-none transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-gov-blue-600" />
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Contoh: rusli@gmail.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-gov-blue-500 focus:border-transparent outline-none transition-all"
                  />
                </div>
              </div>

              {/* Row 2: No HP & Kategori */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-gov-blue-600" />
                    No. HP / WhatsApp <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Contoh: 081234567890"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-gov-blue-500 focus:border-transparent outline-none transition-all font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Kategori Pengaduan <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-gov-blue-500 focus:border-transparent outline-none transition-all bg-white font-medium text-slate-800"
                  >
                    <option value="Layanan Administrasi Kependudukan">Layanan Administrasi Kependudukan</option>
                    <option value="Keamanan & Ketertiban">Keamanan & Ketertiban Umum</option>
                    <option value="Bantuan Sosial & Ekonomi">Bantuan Sosial & Ekonomi</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
              </div>

              {/* Row 3: Alamat Lengkap */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-gov-blue-600" />
                  Alamat Lengkap Di Kelurahan Taroada <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Contoh: Lingkungan Solojirang I, RT 02 / RW 01"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-gov-blue-500 focus:border-transparent outline-none transition-all"
                />
              </div>

              {/* Row 4: Judul Pengaduan */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Judul Pengaduan <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Rangkuman singkat inti pengaduan Anda"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-gov-blue-500 focus:border-transparent outline-none transition-all font-semibold"
                />
              </div>

              {/* Row 5: Penjelasan Lengkap */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Penjelasan Lengkap Pengaduan <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Uraikan detail kejadian, lokasi persis, tanggal kejadian, dan kronologi pengaduan Anda secara berurutan..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-gov-blue-500 focus:border-transparent outline-none transition-all leading-relaxed"
                />
              </div>

              {/* Row 6: Lampiran Pengaduan (Unggah foto opsional) */}
              <div className="space-y-2 pt-2">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Paperclip className="w-3.5 h-3.5 text-gov-blue-600" />
                  Lampiran Pengaduan (Unggah foto opsional)
                </label>
                
                {!attachmentPreview ? (
                  <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-300 hover:border-gov-blue-500 rounded-2xl cursor-pointer bg-slate-50/50 hover:bg-gov-blue-50/30 transition-all group">
                    <div className="p-3 bg-white rounded-full border border-slate-200 shadow-2xs group-hover:scale-110 transition-transform">
                      <ImageIcon className="w-6 h-6 text-gov-blue-600" />
                    </div>
                    <span className="text-xs font-bold text-slate-700 mt-2">
                      Klik atau seret foto bukti pendukung ke sini
                    </span>
                    <span className="text-[10px] text-slate-400 mt-1 font-medium">
                      Format JPG, PNG, atau WEBP (Maksimal 5 MB)
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <div className="relative p-3 bg-slate-100 rounded-2xl border border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={attachmentPreview} alt="Preview lampiran" className="w-14 h-14 object-cover rounded-xl border border-slate-300" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
                      <div>
                        <p className="text-xs font-bold text-slate-900 line-clamp-1">{attachment?.name}</p>
                        <p className="text-[10px] text-slate-500 font-semibold">
                          {(attachment?.size ? (attachment.size / 1024 / 1024).toFixed(2) : '0')} MB • Foto bukti berhasil dipilih
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={removeAttachment}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-white rounded-xl transition-colors cursor-pointer"
                      title="Hapus lampiran"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-6 bg-gov-blue-700 hover:bg-gov-blue-800 text-white font-extrabold text-sm rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      Mengirimkan Pengaduan...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Kirim Pengaduan Sekarang
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Side Info Column */}
          <div className="lg:col-span-4 space-y-6">
            {/* Layanan Darurat Quick Links */}
            <div className="bg-amber-500/10 border border-amber-500/20 p-6 rounded-3xl space-y-3">
              <span className="text-[10px] font-extrabold text-amber-800 bg-amber-400/30 px-2.5 py-1 rounded-md uppercase tracking-wider inline-block">
                Perlu Bantuan Cepat?
              </span>
              <h5 className="font-extrabold text-gov-blue-950 text-base">Hubungi Kontak Darurat Langsung</h5>
              <p className="text-xs text-slate-700 font-medium leading-relaxed">
                Untuk kejadian darurat medis, bencana, atau gangguan keamanan yang memerlukan tindakan saat ini juga, silakan hubungi:
              </p>
              <div className="space-y-2 pt-2 font-mono text-xs font-bold text-slate-900 max-h-72 overflow-y-auto pr-1 custom-scrollbar">
                {contactsList.map((c) => (
                  <a
                    key={c.id}
                    href={`tel:${c.phone.replace(/[^0-9]/g, '')}`}
                    className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-amber-200 shadow-2xs hover:bg-amber-50/50 transition-colors"
                  >
                    <span className="font-sans text-xs font-bold text-slate-800 truncate pr-2 flex items-center gap-1.5">
                      <PhoneCall className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span className="truncate">{c.title}:</span>
                    </span>
                    <span className="text-gov-blue-900 font-extrabold shrink-0">{c.phone}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
