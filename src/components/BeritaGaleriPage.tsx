/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Calendar, Eye, Image as ImageIcon, FileText, ChevronRight, X, Clock, Grid, Layers } from 'lucide-react';
import { NewsItem, GalleryItem } from '../types';

interface BeritaGaleriPageProps {
  news: NewsItem[];
  gallery: GalleryItem[];
}

export default function BeritaGaleriPage({ news, gallery }: BeritaGaleriPageProps) {
  const [activeTab, setActiveTab] = useState<'berita' | 'galeri'>('berita');
  const [searchQuery, setSearchQuery] = useState('');
  const [newsCategory, setNewsCategory] = useState<string>('Semua');
  const [galleryCategory, setGalleryCategory] = useState<string>('Semua');

  // Selected state for modals
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [selectedGallery, setSelectedGallery] = useState<GalleryItem | null>(null);

  // Filter News
  const filteredNews = news.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = newsCategory === 'Semua' || item.category === newsCategory;
    return matchesSearch && matchesCategory;
  });

  // Filter Gallery
  const filteredGallery = gallery.filter((item) => {
    const matchesCategory = galleryCategory === 'Semua' || item.category === galleryCategory;
    return matchesCategory;
  });

  return (
    <div className="py-12 bg-slate-50 min-h-[600px]" id="berita-galeri-page-root">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Tab Toggle Navigation */}
        <div className="flex justify-center mb-10" id="tabs-toggle">
          <div className="bg-white p-1 rounded-xl shadow-xs border border-gray-150 inline-flex">
            <button
              onClick={() => { setActiveTab('berita'); setSearchQuery(''); }}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'berita'
                  ? 'bg-gov-blue-700 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gov-blue-600 hover:bg-slate-50'
              }`}
            >
              <FileText className="w-4 h-4" />
              Berita Terkini
            </button>
            <button
              onClick={() => { setActiveTab('galeri'); setSearchQuery(''); }}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'galeri'
                  ? 'bg-gov-blue-700 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gov-blue-600 hover:bg-slate-50'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              Galeri Foto
            </button>
          </div>
        </div>

        {/* ==================== BERITA TAB ==================== */}
        {activeTab === 'berita' && (
          <div className="space-y-8" id="news-tab-content">
            {/* Search Bar */}
            <div className="flex justify-center bg-white p-4 rounded-2xl border border-gray-100 shadow-2xs">
              <div className="relative w-full max-w-xl">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Cari berita atau pengumuman..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-hidden focus:border-gov-blue-500 transition-colors"
                />
              </div>
            </div>

            {/* News Grid */}
            {filteredNews.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredNews.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    onClick={() => setSelectedNews(item)}
                    className="bg-white rounded-2xl shadow-xs border border-gray-100 overflow-hidden cursor-pointer hover:shadow-md transition-shadow group flex flex-col justify-between"
                  >
                    <div>
                      {/* Image Frame */}
                      <div className="aspect-video w-full relative overflow-hidden bg-slate-100">
                        <img src={item.image} alt={item.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
                        <span className="absolute top-3 left-3 bg-gov-blue-900/90 backdrop-blur-xs text-white font-bold text-[10px] tracking-wide uppercase px-2.5 py-1 rounded-md">
                          {item.category}
                        </span>
                      </div>

                      {/* Content Card */}
                      <div className="p-5 space-y-3">
                        <div className="flex items-center gap-4 text-xs text-gray-400 font-medium">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {item.date}
                          </span>
                          <span className="flex items-center gap-1">
                            <Eye className="w-3.5 h-3.5" />
                            {item.views} views
                          </span>
                        </div>
                        <h4 className="font-extrabold text-gray-900 group-hover:text-gov-blue-700 transition-colors line-clamp-2 text-base sm:text-lg">
                          {item.title}
                        </h4>
                        <p className="text-gray-500 text-xs sm:text-sm line-clamp-3 leading-relaxed">
                          {item.content}
                        </p>
                      </div>
                    </div>

                    <div className="p-5 pt-0 border-t border-gray-50 flex items-center justify-between text-xs font-bold text-gov-blue-600 group-hover:text-gov-blue-800 transition-colors">
                      <span>Baca Selengkapnya</span>
                      <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-150 p-6">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h5 className="font-bold text-gray-900 text-base">Tidak Ada Berita Ditemukan</h5>
                <p className="text-gray-500 text-sm mt-1">Gunakan kata kunci pencarian atau kategori lain.</p>
              </div>
            )}
          </div>
        )}

        {/* ==================== GALERI TAB ==================== */}
        {activeTab === 'galeri' && (
          <div className="space-y-8" id="gallery-tab-content">
            {/* Gallery Image Grid */}
            {filteredGallery.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredGallery.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    onClick={() => setSelectedGallery(item)}
                    className="group bg-white rounded-2xl shadow-xs border border-gray-100 overflow-hidden cursor-pointer relative"
                  >
                    <div className="aspect-square relative overflow-hidden bg-slate-100">
                      <img src={item.image} alt={item.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
                      {/* Dark overlay showing on hover */}
                      <div className="absolute inset-0 bg-linear-to-t from-slate-950/90 via-slate-950/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5 text-white z-10" />

                      {/* Content details absolute overlay */}
                      <div className="absolute inset-x-0 bottom-0 p-5 transform translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300 z-20 text-white">
                        <span className="bg-amber-400 text-gov-blue-950 font-extrabold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-md">
                          {item.category}
                        </span>
                        <h4 className="font-extrabold text-sm sm:text-base mt-2 line-clamp-1">{item.title}</h4>
                        <p className="text-slate-300 text-[11px] line-clamp-2 mt-1">{item.description}</p>
                        <span className="text-[10px] text-slate-400 mt-2 block font-medium">{item.date}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-150 p-6">
                <ImageIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h5 className="font-bold text-gray-900 text-base">Tidak Ada Foto Ditemukan</h5>
                <p className="text-gray-500 text-sm mt-1">Belum ada unggahan foto di kategori ini.</p>
              </div>
            )}
          </div>
        )}

      </div>

      {/* ==================== MODAL READ BERITA ==================== */}
      <AnimatePresence>
        {selectedNews && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" id="news-modal-container">
            {/* Modal backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedNews(null)}
              className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs"
            />

            {/* Modal Frame */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl overflow-hidden shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col z-10 relative"
            >
              {/* Close Button overlay */}
              <button
                onClick={() => setSelectedNews(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors z-20 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Scrollable area */}
              <div className="overflow-y-auto no-scrollbar flex-1">
                {/* Image Banner */}
                <div className="aspect-video w-full bg-slate-100 relative">
                  <img src={selectedNews.image} alt={selectedNews.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
                  <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/10 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 text-white">
                    <span className="bg-amber-400 text-gov-blue-950 font-bold text-xs tracking-wider uppercase px-3 py-1 rounded-md">
                      {selectedNews.category}
                    </span>
                    <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold mt-3 leading-tight leading-snug">
                      {selectedNews.title}
                    </h3>
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-6 sm:p-8 space-y-6">
                  {/* Metadata banner */}
                  <div className="flex items-center gap-6 text-xs text-gray-400 font-bold border-b border-gray-100 pb-4">
                    <span className="flex items-center gap-1.5 text-gov-blue-700">
                      <Calendar className="w-4 h-4" />
                      Diterbitkan: {selectedNews.date}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Eye className="w-4 h-4" />
                      Dilihat: {selectedNews.views} kali
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4" />
                      Bacaan: 2 Menit
                    </span>
                  </div>

                  {/* Text Article */}
                  <div className="text-gray-700 text-sm sm:text-base leading-relaxed space-y-4 font-normal">
                    <p className="first-letter:text-5xl first-letter:font-extrabold first-letter:text-gov-blue-700 first-letter:float-left first-letter:mr-3">
                      {selectedNews.content}
                    </p>
                    <p>
                      Masyarakat diimbau untuk terus memantau halaman portal digital kelurahan untuk memperoleh informasi terbaru secara cepat, valid, dan resmi demi mencegah misinformasi di kalangan warga Taroada.
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer Modal Action */}
              <div className="bg-slate-50 p-4 border-t border-gray-100 text-right flex justify-end gap-2 shrink-0">
                <button
                  onClick={() => setSelectedNews(null)}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-150 transition-colors cursor-pointer"
                >
                  Tutup Bacaan
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ==================== MODAL LIGHTBOX GALERI ==================== */}
      <AnimatePresence>
        {selectedGallery && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xs" id="gallery-lightbox">
            {/* Close trigger clicking background */}
            <div className="absolute inset-0 cursor-zoom-out" onClick={() => setSelectedGallery(null)} />

            {/* Content Display Frame */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative max-w-4xl w-full flex flex-col items-center justify-center z-10"
            >
              {/* Close Button absolute */}
              <button
                onClick={() => setSelectedGallery(null)}
                className="absolute -top-12 right-0 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer z-50"
                aria-label="Close Lightbox"
              >
                <X className="w-5 h-5" />
              </button>

              {/* High-res Image */}
              <div className="max-h-[70vh] rounded-2xl overflow-hidden bg-slate-900 shadow-2xl flex items-center justify-center">
                <img src={selectedGallery.image} alt={selectedGallery.title} className="w-full h-full object-contain max-h-[70vh]" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
              </div>

              {/* Title & description label */}
              <div className="w-full text-white mt-4 space-y-1.5 px-2">
                <div className="flex items-center gap-2">
                  <span className="bg-amber-400 text-gov-blue-950 font-extrabold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-md">
                    {selectedGallery.category}
                  </span>
                  <span className="text-xs text-slate-400 font-bold">{selectedGallery.date}</span>
                </div>
                <h4 className="font-extrabold text-base sm:text-lg">{selectedGallery.title}</h4>
                <p className="text-slate-300 text-xs sm:text-sm">{selectedGallery.description}</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
