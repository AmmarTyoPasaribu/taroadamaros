/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { MapPin, History, Flag, Landmark, ShieldCheck, Camera } from 'lucide-react';
import { DEFAULT_PROFILE_CONTENT } from '../data';
import { ProfileContentData } from '../types';

// @ts-ignore
import taroadaOfficeImg from '../assets/taroada/kantor_taroada_2.jpeg';
// @ts-ignore
import taroadaStrukturOrgImg from '../assets/taroada/strukturorg2.png';

interface Member {
  role: string;
  name: string;
  nip?: string;
}

interface OrgStackProps {
  members: Member[];
}

function OrgStack({ members }: OrgStackProps) {
  return (
    <div className="w-[260px] bg-white border-2 border-[#1061b3] shadow-sm flex flex-col text-center rounded-lg overflow-hidden transition-all duration-300 hover:shadow-md">
      {members.map((member, idx) => (
        <div key={idx} className={idx > 0 ? "border-t-2 border-[#1061b3]" : ""}>
          {/* Header */}
          <div className="bg-[#1061b3] text-white font-black text-xs sm:text-[13px] uppercase py-2 px-3 tracking-wider flex items-center justify-center min-h-[38px] leading-tight">
            {member.role}
          </div>
          {/* Body */}
          <div className="py-3 px-4 bg-white flex flex-col items-center justify-center min-h-[52px]">
            <span className="font-extrabold text-[#1061b3] text-xs sm:text-[14px] uppercase tracking-wide leading-tight text-center">
              {member.name}
            </span>
            {member.nip ? (
              <span className="text-[10px] sm:text-[11px] text-slate-700 font-bold font-mono mt-1 select-all text-center">
                NIP. {member.nip}
              </span>
            ) : (
              <div className="h-1" />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

interface ProfilDesaPageProps {
  subPage: string;
  profileContent?: ProfileContentData;
}

export default function ProfilDesaPage({ subPage, profileContent = DEFAULT_PROFILE_CONTENT }: ProfilDesaPageProps) {
  // Title map for headers
  const sectionTitles: { [key: string]: string } = {
    wilayah: 'Profil Wilayah & Geografis',
    sejarah: 'Sejarah Kelurahan Taroada',
    visimisi: 'Visi & Misi Kelurahan',
    struktur: 'Struktur Organisasi Kelurahan'
  };

  const activeTitle = sectionTitles[subPage] || 'Profil Kelurahan';
  const { wilayah, sejarah, visimisi } = profileContent;

  return (
    <div className="py-12 bg-slate-50 min-h-[500px]" id="profil-desa-page-root">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Header */}
        <div className="text-center mb-12" id="page-heading">
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs font-bold tracking-widest text-gov-blue-600 uppercase"
          >
            Profil Pemerintahan
          </motion.p>
          <motion.h2
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl font-extrabold text-gov-blue-900 tracking-tight mt-1"
          >
            {activeTitle}
          </motion.h2>
          <div className="w-16 h-1.5 bg-amber-400 mx-auto mt-4 rounded-full" />
        </div>

        {/* PROFIL WILAYAH SECTION */}
        {subPage === 'wilayah' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            id="wilayah-section"
          >
            {/* Left Narrative Description */}
            <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-2xl shadow-xs border border-gray-100 space-y-6">
              <div className="flex items-center gap-3 text-gov-blue-800">
                <div className="p-2.5 bg-gov-blue-50 rounded-lg">
                  <Landmark className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold">{wilayah.title || 'Kondisi Geografis Umum'}</h3>
              </div>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base whitespace-pre-line">
                {wilayah.paragraf1}
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base whitespace-pre-line">
                {wilayah.paragraf2}
              </p>

              {/* Borders Card */}
              <div className="bg-gov-blue-50/50 p-6 rounded-xl border border-gov-blue-100/50">
                <h4 className="font-bold text-gov-blue-900 mb-3 flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-gov-blue-600" />
                  Batas-Batas Wilayah Administratif:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-700">
                  <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-2xs">
                    <span className="font-semibold block text-gray-400 text-xs uppercase">Sebelah Utara</span>
                    <span className="font-medium text-gray-950">{wilayah.batasUtara}</span>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-2xs">
                    <span className="font-semibold block text-gray-400 text-xs uppercase">Sebelah Selatan</span>
                    <span className="font-medium text-gray-950">{wilayah.batasSelatan}</span>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-2xs">
                    <span className="font-semibold block text-gray-400 text-xs uppercase">Sebelah Barat</span>
                    <span className="font-medium text-gray-950">{wilayah.batasBarat}</span>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-2xs">
                    <span className="font-semibold block text-gray-400 text-xs uppercase">Sebelah Timur</span>
                    <span className="font-medium text-gray-950">{wilayah.batasTimur}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Summary / Mini-Table */}
            <div className="lg:col-span-5 space-y-6" id="wilayah-sidebar">
              {/* Map Illustration Frame */}
              <div className="bg-white p-4 rounded-2xl shadow-xs border border-gray-100">
                <div className="aspect-video w-full rounded-xl overflow-hidden relative border border-slate-200 shadow-inner group">
                  <iframe
                    title="Kantor Kelurahan Taroada Satellite Map"
                    src="https://maps.google.com/maps?q=Kantor%20Lurah%20Taroada,%20Maros&t=h&z=17&ie=UTF8&iwloc=&output=embed"
                    className="w-full h-full border-0 rounded-xl"
                    allowFullScreen
                    loading="lazy"
                  ></iframe>
                  {/* Floating badge for Satellite Layer */}
                  <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5 shadow-md select-none">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    SATELLITE VIEW ACTIVE
                  </div>
                </div>
                <div className="mt-3 flex items-start gap-2 text-left text-xs text-gray-500">
                  <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-extrabold text-slate-800 text-xs">Kantor Kelurahan Taroada</p>
                    <p className="text-[11px] leading-tight text-gray-400 font-medium mt-0.5">Kecamatan Turikale, Kabupaten Maros, Sulawesi Selatan</p>
                  </div>
                </div>
              </div>

              {/* Foto Kantor Kelurahan Card */}
              <div className="bg-white p-4 rounded-2xl shadow-xs border border-gray-100">
                <div className="flex items-center gap-2 text-gov-blue-900 font-bold text-base mb-3">
                  <Camera className="w-5 h-5 text-gov-blue-600" />
                  <h4>Foto Kantor Kelurahan</h4>
                </div>
                <div className="rounded-xl overflow-hidden shadow-xs border border-slate-100 relative group">
                  <img src={taroadaOfficeImg} alt="Kantor Kelurahan Taroada" className="w-full h-auto object-cover hover:scale-[1.03] transition-transform duration-500" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex flex-col justify-end p-4 text-left">
                    <p className="text-white text-xs font-extrabold tracking-wide uppercase">Gedung Pelayanan Utama</p>
                    <p className="text-slate-300 text-[10px] font-semibold mt-0.5">Kelurahan Taroada, Kec. Turikale, Maros</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* SEJARAH KELURAHAN SECTION */}
        {subPage === 'sejarah' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto bg-white p-6 sm:p-10 rounded-3xl shadow-xs border border-gray-100 space-y-8"
            id="sejarah-section"
          >
            <div className="flex items-center gap-3 text-gov-blue-800 pb-4 border-b border-gray-100">
              <div className="p-2.5 bg-gov-blue-50 rounded-lg">
                <History className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-2xl font-bold">{sejarah.title || 'Asal-Usul & Sejarah Taroada'}</h3>
                <p className="text-xs text-gray-500 mt-0.5">{sejarah.subtitle || 'Catatan Sejarah Lokal Kecamatan Turikale'}</p>
              </div>
            </div>

            <div className="space-y-6 text-gray-600 leading-relaxed text-sm sm:text-base">
              {/* Section Etimologi & Filosofi dengan Gambar Aksara Lontara di sebelah Kiri */}
              <div className="bg-gradient-to-br from-slate-50 to-blue-50/40 border border-slate-200/80 p-5 sm:p-7 rounded-2xl shadow-xs" id="etimologi-filosofi-section">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  
                  {/* Kolom Kiri: Aksara Lontara Taroada & Deskripsi Kata */}
                  <div className="md:col-span-5 flex flex-col bg-white p-5 rounded-xl border border-amber-200/70 shadow-xs relative overflow-hidden group">
                    <div className="absolute top-0 right-0 bg-amber-400 text-gov-blue-950 font-black text-[9px] uppercase tracking-widest px-2.5 py-0.5 rounded-bl-lg shadow-2xs">
                      Aksara Lontara
                    </div>
                    
                    {/* Aksara Lontara Header */}
                    <div className="w-full text-center space-y-1 pt-2 pb-3">
                      <span className="font-mono text-[9px] tracking-widest text-slate-400 uppercase block font-bold">
                        Transliterasi Bugis - Makassar
                      </span>
                      <span className="font-black text-3xl sm:text-4xl text-gov-blue-900 tracking-widest block font-serif py-1">
                        ᨈᨑᨚᨕᨉ
                      </span>
                      <span className="text-base font-extrabold text-amber-600 tracking-wide block">
                        "Taroada"
                      </span>
                    </div>

                    {/* Deskripsi "Taro" dan "Ada" di bawah Aksara Lontara */}
                    <div className="w-full pt-3 border-t border-slate-100 space-y-2">
                      <div className="bg-amber-50/70 p-2.5 rounded-lg border border-amber-100 flex items-start gap-2.5">
                        <span className="bg-amber-500 text-white text-[10px] font-black font-mono w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                          1
                        </span>
                        <div className="text-xs text-slate-700 leading-snug">
                          <strong className="text-gov-blue-900 block font-bold">"Taro" (ᨈᨑᨚ)</strong>
                          <span className="text-slate-600">{sejarah.taroMeaning}</span>
                        </div>
                      </div>

                      <div className="bg-amber-50/70 p-2.5 rounded-lg border border-amber-100 flex items-start gap-2.5">
                        <span className="bg-amber-500 text-white text-[10px] font-black font-mono w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                          2
                        </span>
                        <div className="text-xs text-slate-700 leading-snug">
                          <strong className="text-gov-blue-900 block font-bold">"Ada" (ᨕᨉ)</strong>
                          <span className="text-slate-600">{sejarah.adaMeaning}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Kolom Kanan: Penjelasan Section Etimologi & Filosofi */}
                  <div className="md:col-span-7 space-y-3.5 text-left">
                    <div className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-md border border-amber-300/60">
                      <span>ETIMOLOGI & FILOSOFI</span>
                    </div>

                    <h4 className="text-lg sm:text-xl font-black text-[#004e7c] tracking-tight leading-snug">
                      {sejarah.filosofiHeading}
                    </h4>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                      {sejarah.filosofiIntro}
                    </p>

                    <div className="p-3.5 bg-white rounded-xl border border-slate-200/80 shadow-2xs space-y-1.5">
                      <span className="text-xs font-black text-gov-blue-900 uppercase tracking-wide flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500 inline-block"></span>
                        Integritas & Keteguhan Janji
                      </span>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                        {sejarah.filosofiHighlight}
                      </p>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                      {sejarah.filosofiClosing}
                    </p>
                  </div>

                </div>
              </div>

              <p className="whitespace-pre-line">
                {sejarah.paragrafSosiologis}
              </p>
              <p className="whitespace-pre-line">
                {sejarah.paragrafPemekaran}
              </p>
            </div>

            {/* Timeline Milestones */}
            <div className="pt-6 border-t border-gray-150">
              <h4 className="font-bold text-gov-blue-950 text-base mb-6 flex items-center gap-2">
                <Landmark className="w-5 h-5 text-gov-blue-600" />
                Lini Masa Sejarah Utama Kelurahan
              </h4>
              <div className="relative border-l-2 border-gov-blue-100 pl-6 ml-3 space-y-8">
                {sejarah.milestones && sejarah.milestones.map((m, idx) => (
                  <div key={idx} className="relative">
                    <div className={`absolute -left-[31px] top-1.5 w-4 h-4 rounded-full border-4 border-white ${idx % 2 === 1 ? 'bg-amber-400' : 'bg-gov-blue-600'}`} />
                    <span className="font-extrabold text-gov-blue-900 text-sm">{m.year}</span>
                    <p className="text-sm text-gray-600 mt-1 font-medium leading-relaxed">{m.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* VISI & MISI SECTION */}
        {subPage === 'visimisi' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-8 max-w-5xl mx-auto"
            id="visi-misi-section"
          >
            {/* Visi Panel */}
            <div className="md:col-span-5 bg-linear-to-b from-gov-blue-800 to-gov-blue-900 text-white p-8 rounded-3xl shadow-lg flex flex-col justify-between relative overflow-hidden">
              <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-12 translate-y-12">
                <Flag className="w-64 h-64" />
              </div>
              <div className="space-y-6 z-10">
                <span className="inline-flex items-center gap-1.5 bg-amber-400 text-gov-blue-950 text-[10px] font-extrabold tracking-widest px-3 py-1 rounded-full uppercase">
                  <Flag className="w-3 h-3" />
                  Visi Utama
                </span>
                <p className="text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight whitespace-pre-line">
                  {visimisi.visiText}
                </p>
              </div>
              <p className="text-xs text-gov-blue-200 mt-12 font-medium z-10">
                {visimisi.visiSub}
              </p>
            </div>

            {/* Misi Panel */}
            <div className="md:col-span-7 bg-white p-8 rounded-3xl shadow-xs border border-gray-100 space-y-6">
              <div className="flex items-center gap-2 text-gov-blue-900 font-bold text-lg">
                <div className="p-2 bg-amber-50 rounded-lg text-amber-500">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3>{visimisi.misiTitle || 'Misi Kelurahan Taroada:'}</h3>
              </div>

              <div className="space-y-4">
                {visimisi.misiList && visimisi.misiList.map((misi, idx) => (
                  <div key={idx} className="flex gap-4 p-3.5 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                    <span className="text-xl font-extrabold text-gov-blue-600 bg-gov-blue-50 w-10 h-10 rounded-xl flex items-center justify-center shrink-0">
                      {misi.num || `0${idx + 1}`}
                    </span>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm sm:text-base">{misi.title}</h4>
                      <p className="text-gray-500 text-xs sm:text-sm mt-0.5 leading-relaxed">{misi.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* STRUKTUR ORGANISASI SECTION */}
        {subPage === 'struktur' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-12"
            id="struktur-section"
          >
            {/* Header */}
            <div className="text-center max-w-3xl mx-auto mb-4">
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                Bagan Struktur Organisasi Kelurahan Taroada
              </h3>
              <p className="text-slate-500 text-xs sm:text-sm mt-1 font-medium">
                Bagan tata hubungan kerja dan hierarki jabatan resmi Aparatur Kelurahan Taroada, Kecamatan Turikale, Kabupaten Maros.
              </p>
            </div>

            {/* Gambar Bagan Struktur Organisasi */}
            <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200/90 shadow-md max-w-5xl mx-auto overflow-hidden">
              <img src={taroadaStrukturOrgImg} alt="Bagan Struktur Organisasi Kelurahan Taroada" className="w-full h-auto object-contain rounded-2xl mx-auto" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
            </div>


          </motion.div>
        )}

      </div>
    </div>
  );
}

