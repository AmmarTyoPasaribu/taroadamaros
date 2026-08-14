/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Building2, Phone, Mail, MapPin, ShieldCheck, Heart } from 'lucide-react';
import { SERVICE_SCHEDULES } from '../data';
import { ServiceContactItem } from '../types';

interface FooterProps {
  onNavigate: (page: string, sub?: string) => void;
  serviceContacts?: ServiceContactItem[];
  publicWhatsapp?: string;
}

export default function Footer({ onNavigate, publicWhatsapp = '081234567890' }: FooterProps) {

  return (
    <footer className="bg-gov-blue-900 text-white border-t-4 border-amber-400" id="main-footer">
      
      {/* Upper Footer Segment */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" id="footer-upper">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          
          {/* Col 1: Government Branding (4 Cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-white/10 rounded-lg text-amber-400">
                <Building2 className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-extrabold text-base tracking-wide uppercase">Kelurahan Taroada</h3>
                <p className="text-[10px] text-gov-blue-200 tracking-wider font-semibold uppercase">Kecamatan Turikale • Kabupaten Maros</p>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-medium">
              Situs portal resmi pelayanan publik dan profil pembangunan Kelurahan Taroada.
            </p>
            <div className="space-y-2 pt-2 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Jl. Poros Maros-Makassar KM 3, Taroada, Kec. Turikale, Kab. Maros, Sulawesi Selatan 90511</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <span>kelurahan.taroada@gmail.com</span>
              </div>
            </div>
          </div>

          {/* Col 2: Peta Lokasi Kantor Kelurahan (4 Cols) */}
          <div className="lg:col-span-4 space-y-4">
            <h4 className="font-extrabold text-sm sm:text-base text-amber-300 uppercase tracking-wider pb-1 border-b border-white/10">
              Lokasi Kantor Kelurahan
            </h4>
            <div className="w-full h-[180px] rounded-lg overflow-hidden border border-white/10 shadow-inner relative">
              <iframe
                title="Kantor Kelurahan Taroada Map"
                src="https://maps.google.com/maps?q=Kantor%20Lurah%20Taroada%20Maros&t=&z=15&ie=UTF8&iwloc=&output=embed"
                className="absolute inset-0 w-full h-full border-0"
                allowFullScreen={false}
                loading="lazy"
                
              />
            </div>
            <p className="text-[10px] text-slate-400 italic">
              * Titik koordinat resmi Kantor Lurah Taroada, Kecamatan Turikale, Maros.
            </p>
          </div>

          {/* Col 3: Jadwal Pelayanan (4 Cols) */}
          <div className="lg:col-span-4 space-y-4">
            <h4 className="font-extrabold text-sm sm:text-base text-amber-300 uppercase tracking-wider pb-1 border-b border-white/10">
              Jadwal Pelayanan Kantor
            </h4>
            <div className="bg-white/5 p-4 rounded-xl border border-white/5 space-y-3">
              {SERVICE_SCHEDULES.map((schedule, idx) => (
                <div key={idx} className="space-y-1 pb-2 border-b border-white/5 last:border-0 last:pb-0">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-slate-200">{schedule.day}</span>
                    <span className="text-amber-400">{schedule.time}</span>
                  </div>
                  <p className="text-[10px] text-slate-400">{schedule.note}</p>
                </div>
              ))}
            </div>

            {publicWhatsapp && publicWhatsapp.trim() !== '' && (
              <a
                href={`https://wa.me/${publicWhatsapp.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 text-xs font-extrabold bg-green-500 hover:bg-green-400 text-gov-blue-950 px-4 py-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer w-full text-center mt-3"
              >
                <Phone className="w-4 h-4 fill-gov-blue-950" />
                Layanan Publik Via Whatsapp
              </a>
            )}
          </div>

        </div>
      </div>

      {/* Lower Footer Segment */}
      <div className="bg-gov-blue-950/80 py-4 border-t border-white/10" id="footer-lower">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-400 font-medium">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <p>© 2026 Pemerintah Kelurahan Taroada. Hak Cipta Dilindungi.</p>
          </div>
          <div className="flex items-center gap-1.5">
            <span>Dikelola secara akuntabel oleh tim IT Taroada</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
          </div>
        </div>
      </div>

    </footer>
  );
}
