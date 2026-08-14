/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { motion } from 'motion/react';
import { BookOpen, ClipboardList, Save } from 'lucide-react';
import { GuestBookEntry } from '../types';
import { getSupabase } from '../lib/supabaseClient';

export default function BukuTamuPage() {
  // Guestbook entries — publicly readable table in Supabase
  const [entries, setEntries] = useState<GuestBookEntry[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await getSupabase()
        .from('guestbook')
        .select('*')
        .order('created_at', { ascending: false });
      if (data) {
        setEntries(data.map((row: any) => ({
          id: row.id, nama: row.nama, asal: row.asal, hp: row.hp,
          keperluan: row.keperluan, tanggal: row.tanggal,
        })));
      }
    })();
  }, []);

  // Form states
  const [nama, setNama] = useState('');
  const [asal, setAsal] = useState('');
  const [hp, setHp] = useState('');
  const [keperluan, setKeperluan] = useState('');

  // Format date helper matching 'DD MMM YYYY HH:mm'
  const getFormattedDate = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = months[now.getMonth()];
    const year = now.getFullYear();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${day} ${month} ${year} ${hours}:${minutes}`;
  };

  // Handle submit form
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!nama.trim() || !asal.trim() || !keperluan.trim()) {
      alert('Mohon lengkapi Nama, Asal, dan Keperluan.');
      return;
    }

    const newEntry: GuestBookEntry = {
      id: `gt-${Date.now()}`,
      nama: nama.trim(),
      asal: asal.trim(),
      hp: hp.trim(),
      keperluan: keperluan.trim(),
      tanggal: getFormattedDate()
    };

    setIsSaving(true);
    const { error } = await getSupabase().from('guestbook').insert(newEntry);
    setIsSaving(false);

    if (error) {
      alert(`Gagal menyimpan Buku Tamu: ${error.message}`);
      return;
    }

    // Prepend to show as first on "Daftar Tamu Terbaru" list
    setEntries(prev => [newEntry, ...prev]);

    // Reset inputs
    setNama('');
    setAsal('');
    setHp('');
    setKeperluan('');
  };

  return (
    <div className="py-12 bg-slate-50 min-h-[600px]" id="buku-tamu-root">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 space-y-8">
        
        {/* ==================== FORM CARD ==================== */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 sm:p-8 rounded-3xl shadow-xs border border-slate-200"
          id="form-buku-tamu"
        >
          <div className="flex items-center gap-2.5 mb-6 border-b border-slate-100 pb-4">
            <div className="p-2 bg-gov-blue-50 text-gov-blue-600 rounded-lg">
              <BookOpen className="w-6 h-6 text-gov-blue-500" />
            </div>
            <h2 className="text-xl font-extrabold text-gov-blue-900 tracking-tight flex items-center gap-1.5">
              Buku Tamu Taroada
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Nama Input */}
              <div className="flex flex-col">
                <label className="text-xs font-bold text-slate-700 mb-1.5" htmlFor="input-nama">
                  Nama
                </label>
                <input
                  type="text"
                  id="input-nama"
                  placeholder="Ketik nama lengkap Anda..."
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full px-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:border-gov-blue-500 font-semibold text-gray-800 transition-colors"
                />
              </div>

              {/* Asal Input */}
              <div className="flex flex-col">
                <label className="text-xs font-bold text-slate-700 mb-1.5" htmlFor="input-asal">
                  Asal
                </label>
                <input
                  type="text"
                  id="input-asal"
                  placeholder="Ketik asal daerah/instansi Anda..."
                  value={asal}
                  onChange={(e) => setAsal(e.target.value)}
                  className="w-full px-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:border-gov-blue-500 font-semibold text-gray-800 transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Nomor HP Input */}
              <div className="flex flex-col">
                <label className="text-xs font-bold text-slate-700 mb-1.5" htmlFor="input-hp">
                  Nomor HP
                </label>
                <input
                  type="tel"
                  id="input-hp"
                  placeholder="Ketik nomor HP aktif..."
                  value={hp}
                  onChange={(e) => setHp(e.target.value)}
                  className="w-full px-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:border-gov-blue-500 font-semibold text-gray-800 transition-colors"
                />
              </div>
              
              {/* Right spacer for alignment matching screenshot */}
              <div className="hidden md:block"></div>
            </div>

            {/* Keperluan Textarea */}
            <div className="flex flex-col">
              <label className="text-xs font-bold text-slate-700 mb-1.5" htmlFor="input-keperluan">
                Keperluan
              </label>
              <textarea
                id="input-keperluan"
                placeholder="Ketik keperluan atau pesan kunjungan Anda..."
                rows={4}
                value={keperluan}
                onChange={(e) => setKeperluan(e.target.value)}
                className="w-full px-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:border-gov-blue-500 font-semibold text-gray-800 transition-colors resize-y min-h-[100px]"
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center justify-center gap-1.5 px-6 py-2.5 bg-gov-blue-600 hover:bg-gov-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-sm rounded-lg shadow-sm hover:shadow-md cursor-pointer transition-all duration-200"
                id="btn-save-guest"
              >
                <Save className="w-4 h-4" />
                {isSaving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </form>
        </motion.div>

        {/* ==================== LIST CARD ==================== */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-6 sm:p-8 rounded-3xl shadow-xs border border-slate-200"
          id="list-buku-tamu"
        >
          <div className="flex items-center gap-2.5 mb-6 border-b border-slate-100 pb-4">
            <div className="p-2 bg-gov-blue-50 text-gov-blue-600 rounded-lg">
              <ClipboardList className="w-6 h-6 text-gov-blue-500" />
            </div>
            <h2 className="text-xl font-extrabold text-gov-blue-900 tracking-tight">
              Daftar Tamu Terbaru
            </h2>
          </div>

          <div className="overflow-x-auto" id="table-tamu-container">
            <table className="w-full border-collapse text-left text-sm text-slate-800">
              <thead>
                <tr className="bg-blue-50/70 border-b-2 border-slate-200">
                  <th className="px-4 py-3 font-bold text-slate-800 text-xs sm:text-sm text-center w-12 rounded-l-lg">
                    No
                  </th>
                  <th className="px-4 py-3 font-bold text-slate-800 text-xs sm:text-sm">
                    Nama
                  </th>
                  <th className="px-4 py-3 font-bold text-slate-800 text-xs sm:text-sm">
                    Asal
                  </th>
                  <th className="px-4 py-3 font-bold text-slate-800 text-xs sm:text-sm">
                    Keperluan
                  </th>
                  <th className="px-4 py-3 font-bold text-slate-800 text-xs sm:text-sm text-right pr-6 rounded-r-lg w-44">
                    Tanggal
                  </th>
                </tr>
              </thead>
              <tbody>
                {entries.length > 0 ? (
                  entries.map((item, index) => (
                    <tr 
                      key={item.id} 
                      className="hover:bg-slate-50 transition-colors border-b border-slate-100"
                    >
                      <td className="px-4 py-3 text-center text-xs font-semibold text-slate-500">
                        {index + 1}
                      </td>
                      <td className="px-4 py-3 font-extrabold text-slate-900 text-xs sm:text-sm">
                        {item.nama || '-'}
                      </td>
                      <td className="px-4 py-3 text-xs sm:text-sm font-semibold text-slate-700">
                        {item.asal || '-'}
                      </td>
                      <td className="px-4 py-3 text-xs sm:text-sm font-medium text-slate-600">
                        {item.keperluan || '-'}
                      </td>
                      <td className="px-4 py-3 text-xs sm:text-sm font-mono text-slate-500 text-right pr-6">
                        {item.tanggal}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-slate-400 font-bold">
                      Belum ada daftar tamu.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
