/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import { ShoppingBag, Search, Phone, MapPin, User, ChevronRight } from 'lucide-react';
import { UMKMItem } from '../types';

interface UmkmPageProps {
  umkmList: UMKMItem[];
}

export default function UmkmPage({ umkmList }: UmkmPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('Semua');

  const filteredUMKM = umkmList.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.owner.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'Semua' || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const getWaLink = (phone: string, name: string) => {
    const text = encodeURIComponent(`Halo, saya melihat profil usaha Anda "${name}" di Website Resmi Kelurahan Taroada. Apakah saya bisa bertanya lebih lanjut?`);
    return `https://wa.me/${phone}?text=${text}`;
  };

  return (
    <div className="py-12 bg-slate-50 min-h-[600px]" id="umkm-page-root">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Header */}
        <div className="text-center mb-10" id="umkm-header">
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs font-bold tracking-widest text-gov-blue-600 uppercase"
          >
            Sektor Ekonomi Kreatif
          </motion.p>
          <motion.h2
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl font-extrabold text-gov-blue-900 tracking-tight mt-1"
          >
            Direktori UMKM Unggulan Taroada
          </motion.h2>
          <p className="text-sm text-gray-500 max-w-xl mx-auto mt-2 font-medium">
            Mendukung kemandirian ekonomi warga dengan mempublikasikan produk-produk lokal khas Kecamatan Turikale, Kabupaten Maros.
          </p>
          <div className="w-16 h-1.5 bg-amber-400 mx-auto mt-4 rounded-full" />
        </div>

        {/* Search and Category Filters */}
        <div className="space-y-6 mb-10">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-4 rounded-2xl border border-gray-100 shadow-2xs">
            {/* Search Input */}
            <div className="relative w-full md:max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Cari UMKM, produk, atau nama pemilik..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-hidden focus:border-gov-blue-500 transition-colors"
              />
            </div>

            {/* Category tabs */}
            <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 no-scrollbar">
              {['Semua', 'Kuliner', 'Kerajinan', 'Jasa', 'Perdagangan'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 ${
                    activeCategory === cat
                      ? 'bg-gov-blue-50 text-gov-blue-700 border border-gov-blue-200'
                      : 'bg-slate-50 text-gray-500 hover:bg-gray-100 border border-transparent'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* UMKM Cards Grid */}
        {filteredUMKM.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredUMKM.map((item) => (
              <motion.div
                key={item.id}
                layout
                className="bg-white rounded-2xl shadow-xs border border-gray-100 overflow-hidden hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Image banner */}
                  <div className="aspect-video w-full bg-slate-100 relative overflow-hidden">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
                    <span className="absolute top-3 left-3 bg-amber-400 text-gov-blue-950 font-bold text-[10px] tracking-wide uppercase px-2.5 py-1 rounded-md shadow-xs">
                      {item.category}
                    </span>
                  </div>

                  {/* Body Info */}
                  <div className="p-5 space-y-4">
                    <div className="space-y-1">
                      <h4 className="font-extrabold text-gray-900 text-base sm:text-lg leading-tight">
                        {item.name}
                      </h4>
                      
                      {/* Owner label */}
                      <div className="flex items-center gap-1.5 text-xs text-gray-400 font-bold">
                        <User className="w-3.5 h-3.5 text-gov-blue-500" />
                        <span>Pemilik: {item.owner}</span>
                      </div>
                    </div>

                    <p className="text-gray-500 text-xs sm:text-sm leading-relaxed line-clamp-3">
                      {item.description}
                    </p>

                    {/* Physical Address */}
                    <div className="flex gap-2 text-xs text-gray-500 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <MapPin className="w-4 h-4 text-gov-blue-600 shrink-0 mt-0.5" />
                      <span className="leading-tight font-medium">{item.address}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Action to WA */}
                <div className="p-5 pt-0">
                  <a
                    href={getWaLink(item.contact, item.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-xs cursor-pointer active:scale-95"
                  >
                    <Phone className="w-4 h-4 fill-white" />
                    Hubungi via WhatsApp
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-150 p-6 max-w-lg mx-auto">
            <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h5 className="font-bold text-gray-900 text-base">Tidak Ada UMKM Ditemukan</h5>
            <p className="text-gray-500 text-sm mt-1">Gunakan pencarian lain atau pilih kategori yang berbeda.</p>
          </div>
        )}

      </div>
    </div>
  );
}
