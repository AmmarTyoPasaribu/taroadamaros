/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Flame, Star } from 'lucide-react';

export default function RunningText() {
  return (
    <div className="bg-amber-400 text-gov-blue-900 border-y border-amber-500 overflow-hidden py-2 select-none" id="marquee-banner">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="flex items-center">
          {/* Marquee Body */}
          <div className="relative w-full overflow-hidden whitespace-nowrap h-5 flex items-center">
            <div className="animate-marquee inline-block font-bold text-sm tracking-wide uppercase">
              <span className="inline-flex items-center gap-2">
                WUJUDKAN KELURAHAN TAROADA YANG MAJU, SEJAHTERA, DAN BERKELANJUTAN
                <Star className="w-4 h-4 fill-gov-blue-900 text-gov-blue-900 mx-6 inline" />
              </span>
              <span className="inline-flex items-center gap-2">
                AJUKAN LAYANAN SURAT SECARA MANDIRI
                <Star className="w-4 h-4 fill-gov-blue-900 text-gov-blue-900 mx-6 inline" />
              </span>
              <span className="inline-flex items-center gap-2">
                WUJUDKAN KELURAHAN TAROADA YANG MAJU, SEJAHTERA, DAN BERKELANJUTAN
                <Star className="w-4 h-4 fill-gov-blue-900 text-gov-blue-900 mx-6 inline" />
              </span>
              <span className="inline-flex items-center gap-2">
                AJUKAN LAYANAN SURAT SECARA MANDIRI
                <Star className="w-4 h-4 fill-gov-blue-900 text-gov-blue-900 mx-6 inline" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
