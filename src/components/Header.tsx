/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Menu, X, ChevronDown, UserCheck, Shield } from 'lucide-react';
import logoMaros from '../assets/images/logo-pemda-maros.png';

interface HeaderProps {
  currentPage: string;
  subPage: string;
  onNavigate: (page: string, sub?: string) => void;
  isAdminLoggedIn: boolean;
  onLogout: () => void;
}

export default function Header({ currentPage, subPage, onNavigate, isAdminLoggedIn, onLogout }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const toggleMenu = () => setIsOpen(!isOpen);

  const handleNavClick = (page: string, sub: string = '') => {
    onNavigate(page, sub);
    setIsOpen(false);
    setActiveDropdown(null);
  };

  const menuItems = [
    {
      id: 'profil',
      label: 'Profil',
      dropdown: [
        { id: 'wilayah', page: 'profil', label: 'Profil Wilayah' },
        { id: 'sejarah', page: 'profil', label: 'Sejarah Kelurahan' },
        { id: 'visimisi', page: 'profil', label: 'Visi & Misi' },
        { id: 'struktur', page: 'profil', label: 'Struktur Organisasi' }
      ]
    },
    { id: 'berita', label: 'Berita & Galeri' },
    {
      id: 'statistik',
      label: 'Statistik Kelurahan',
      dropdown: [
        { id: 'data', page: 'statistik', label: 'Data Statistik' },
        { id: 'publikasi', page: 'statistik', label: 'Publikasi' },
        { id: 'monografi', page: 'statistik', label: 'Infografis' }
      ]
    },
    { id: 'layanan', label: 'Layanan Surat' },
    { id: 'umkm', label: 'UMKM' },
    { id: 'ppid', label: 'PPID' },
    {
      id: 'bukutamu',
      label: 'Buku Tamu & Pengaduan',
      dropdown: [
        { id: 'bukutamu', page: 'bukutamu', label: 'Buku Tamu' },
        { id: 'pengaduan', page: 'pengaduan', label: 'Pengaduan' }
      ]
    }
  ];

  return (
    <header className="sticky top-0 z-50 bg-gov-blue-900 text-white border-b-2 border-amber-400 shadow-md" id="main-header">
      {/* Main navigation bar */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12" id="nav-container">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Branding */}
          <div 
            className="flex items-center gap-3 cursor-pointer select-none group"
            onClick={() => handleNavClick('home')}
            id="brand-logo"
          >
            <img src={logoMaros} alt="Logo Kabupaten Maros" className="w-10 h-11 object-contain shrink-0 transition-transform group-hover:scale-105" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
            <div>
              <h1 className="text-lg font-extrabold text-white leading-tight tracking-tight uppercase group-hover:text-amber-300 transition-colors">
                Kelurahan Taroada
              </h1>
              <p className="text-[10px] text-amber-200/90 font-medium tracking-wider uppercase">
                Kecamatan Turikale • Kabupaten Maros
              </p>
            </div>
          </div>

          {/* Desktop Navigation Menu */}
          <nav className="hidden lg:flex items-center gap-1" id="desktop-nav">
            {menuItems.map((item) => {
              const isParentActive = currentPage === item.id || 
                (item.id === 'bukutamu' && (currentPage === 'pengaduan' || currentPage === 'bukutamu')) ||
                (item.id === 'profil' && currentPage === 'profil') ||
                (item.id === 'statistik' && currentPage === 'statistik');

              return (
                <div 
                  key={item.id}
                  className="relative"
                  onMouseEnter={() => item.dropdown && setActiveDropdown(item.id)}
                  onMouseLeave={() => item.dropdown && setActiveDropdown(null)}
                >
                  {item.dropdown ? (
                    <button
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-md text-xs xl:text-sm font-extrabold transition-all duration-200 cursor-pointer ${
                        isParentActive 
                          ? 'bg-amber-400 text-gov-blue-950 shadow-2xs' 
                          : 'text-white hover:text-amber-300 hover:bg-white/10'
                      }`}
                    >
                      {item.label}
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${activeDropdown === item.id ? 'rotate-180' : ''}`} />
                    </button>
                  ) : (
                    <button
                      onClick={() => handleNavClick(item.id)}
                      className={`px-3 py-2 rounded-md text-xs xl:text-sm font-extrabold transition-all duration-200 cursor-pointer ${
                        currentPage === item.id 
                          ? 'bg-amber-400 text-gov-blue-950 shadow-2xs' 
                          : 'text-white hover:text-amber-300 hover:bg-white/10'
                      }`}
                    >
                      {item.label}
                    </button>
                  )}

                  {/* Dropdown Menu Container */}
                  {item.dropdown && activeDropdown === item.id && (
                    <div className="absolute left-0 mt-0 w-56 rounded-xl bg-gov-blue-900 shadow-2xl border border-gov-blue-700 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                      {item.dropdown.map((sub) => {
                        const targetPage = sub.page || item.id;
                        const isSubActive = currentPage === targetPage && (sub.id === targetPage || subPage === sub.id);
                        return (
                          <button
                            key={sub.id}
                            onClick={() => handleNavClick(targetPage, sub.id)}
                            className={`w-full text-left px-4 py-2.5 text-xs xl:text-sm font-extrabold transition-colors cursor-pointer ${
                              isSubActive
                                ? 'bg-amber-400 text-gov-blue-950'
                                : 'text-blue-100 hover:bg-gov-blue-800 hover:text-amber-300'
                            }`}
                          >
                            {sub.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Admin Button & Dropdown */}
            <div 
              className="pl-3 ml-2 border-l border-gov-blue-700/80 relative"
              onMouseEnter={() => isAdminLoggedIn && setActiveDropdown('admin-user')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              {isAdminLoggedIn ? (
                <div className="relative">
                  <button
                    onClick={() => handleNavClick('admin')}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs xl:text-sm font-black text-gov-blue-900 bg-white hover:bg-slate-100 transition-all cursor-pointer shadow-md border border-white/90"
                    id="admin-btn"
                  >
                    <UserCheck className="w-4 h-4 text-gov-blue-900" />
                    <span>Admin</span>
                    <ChevronDown className={`w-3.5 h-3.5 text-gov-blue-900 transition-transform duration-200 ${activeDropdown === 'admin-user' ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Dropdown Menu for Logged In Admin */}
                  {activeDropdown === 'admin-user' && (
                    <div className="absolute right-0 mt-1 w-52 rounded-2xl bg-gov-blue-900 shadow-2xl border border-gov-blue-700 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                      <button
                        onClick={() => handleNavClick('admin')}
                        className="w-full text-left px-4 py-2.5 text-xs font-bold text-white hover:bg-gov-blue-800 hover:text-amber-300 flex items-center gap-2 cursor-pointer"
                      >
                        <Shield className="w-4 h-4 text-amber-400" />
                        <span>Panel Admin</span>
                      </button>
                      <button
                        onClick={() => {
                          onLogout();
                          setActiveDropdown(null);
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs font-bold text-rose-300 hover:bg-rose-900/50 hover:text-rose-200 flex items-center gap-2 border-t border-gov-blue-800 mt-1 cursor-pointer"
                      >
                        <UserCheck className="w-4 h-4 text-rose-300" />
                        <span>Keluar (Logout)</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => handleNavClick('login')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs xl:text-sm font-black transition-all cursor-pointer shadow-md ${
                    currentPage === 'login'
                      ? 'bg-slate-100 text-gov-blue-900 border border-white'
                      : 'bg-white hover:bg-slate-100 text-gov-blue-900 border border-white'
                  }`}
                  id="login-btn"
                >
                  <Shield className="w-4 h-4 text-gov-blue-900" />
                  <span>Admin</span>
                </button>
              )}
            </div>
          </nav>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center gap-2" id="mobile-menu-actions">
            {isAdminLoggedIn && (
              <button
                onClick={() => handleNavClick('admin')}
                className="p-2 text-gov-blue-900 bg-white hover:bg-slate-100 rounded-lg text-xs font-black mr-1"
              >
                Admin
              </button>
            )}
            <button
              onClick={toggleMenu}
              className="p-2 rounded-lg text-white hover:bg-white/10 hover:text-amber-300 transition-colors cursor-pointer"
              aria-label="Toggle Menu"
              id="mobile-hamburger"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation Menu */}
      {isOpen && (
        <div className="lg:hidden bg-gov-blue-900 border-t border-gov-blue-800 px-4 pt-2 pb-6 space-y-1 shadow-inner z-50 max-h-[calc(100vh-5rem)] overflow-y-auto" id="mobile-menu">
          {menuItems.map((item) => (
            <div key={item.id} className="py-1">
              {item.dropdown ? (
                <div>
                  <div className="px-3 py-2 text-xs font-bold tracking-wider text-amber-300 uppercase">
                    {item.label}
                  </div>
                  <div className="pl-4 mt-1 space-y-1 border-l-2 border-gov-blue-800">
                    {item.dropdown.map((sub) => {
                      const targetPage = sub.page || item.id;
                      const isSubActive = currentPage === targetPage && (sub.id === targetPage || subPage === sub.id);
                      return (
                        <button
                          key={sub.id}
                          onClick={() => handleNavClick(targetPage, sub.id)}
                          className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-bold transition-colors ${
                            isSubActive
                              ? 'bg-amber-400 text-gov-blue-950'
                              : 'text-white hover:bg-gov-blue-800 hover:text-amber-300'
                          }`}
                        >
                          {sub.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-bold transition-colors ${
                    currentPage === item.id
                      ? 'bg-amber-400 text-gov-blue-950'
                      : 'text-white hover:bg-gov-blue-800 hover:text-amber-300'
                  }`}
                >
                  {item.label}
                </button>
              )}
            </div>
          ))}

          {/* Mobile Admin button */}
          <div className="pt-4 border-t border-gov-blue-800">
            {isAdminLoggedIn ? (
              <div className="space-y-2">
                <button
                  onClick={() => handleNavClick('admin')}
                  className="w-full text-center px-4 py-2.5 rounded-xl text-sm font-black text-gov-blue-900 bg-white hover:bg-slate-100 transition-colors flex items-center justify-center gap-2"
                >
                  <Shield className="w-4 h-4 text-gov-blue-900" />
                  <span>Panel Admin</span>
                </button>
                <button
                  onClick={() => {
                    onLogout();
                    setIsOpen(false);
                  }}
                  className="w-full text-center px-4 py-2.5 rounded-xl text-sm font-bold text-rose-300 bg-rose-950/80 hover:bg-rose-900 transition-colors flex items-center justify-center gap-2 border border-rose-800"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Keluar (Logout)</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleNavClick('login')}
                className="w-full text-center flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-black text-gov-blue-900 bg-white hover:bg-slate-100 transition-colors"
              >
                <Shield className="w-4 h-4 text-gov-blue-900" />
                <span>Admin</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
