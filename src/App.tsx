/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, ArrowRight, FileText, BarChart3, Shield, Info, 
  Clock, DollarSign, ChevronRight, CheckCircle2, AlertTriangle, 
  Calendar, Eye, Phone, MapPin, Sparkles, User, Key, Check, HelpCircle,
  Wallet, PhoneCall, HeartPulse, Flame, ShieldAlert, Siren, Stethoscope, Radio,
  Newspaper
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell 
} from 'recharts';

import Header from './components/Header';
import RunningText from './components/RunningText';
import HeroCarousel from './components/HeroCarousel';
import ProfilDesaPage from './components/ProfilDesaPage';
import BeritaGaleriPage from './components/BeritaGaleriPage';
import StatistikPage, { DEFAULT_INFOGRAFIS_ITEMS, DEFAULT_PUBLICATIONS, DEFAULT_STATS_DATASETS } from './components/StatistikPage';
import { StatisticDataset } from './types';
import LayananSuratPage from './components/LayananSuratPage';
import UmkmPage from './components/UmkmPage';
import BukuTamuPage from './components/BukuTamuPage';
import PengaduanPage from './components/PengaduanPage';
import PpidPage from './components/PpidPage';
import AdminDashboard from './components/AdminDashboard';
import Footer from './components/Footer';

// @ts-ignore
import lurahPortrait from './assets/taroada/Foto_lurah.jpg';

import {
  INITIAL_NEWS, INITIAL_GALLERY, INITIAL_UMKM, INITIAL_BUDGET,
  GENDER_DISTRIBUTION, AGE_DISTRIBUTION, SERVICE_SCHEDULES, DEFAULT_SERVICE_CONTACTS,
  DEFAULT_PROFILE_CONTENT
} from './data';
import {
  NewsItem, GalleryItem, UMKMItem, BudgetProject, LetterRequest,
  InfografisItem, PublicationItem, PpidDocumentItem, ServiceContactItem,
  ProfileContentData
} from './types';
import { getSupabase } from './lib/supabaseClient';
import { restoreAdminSession, loginAdmin, logoutAdmin } from './lib/adminAuth';

const getServiceContactTheme = (sc: ServiceContactItem, fallbackIdx: number) => {
  const titleLower = (sc.title || '').toLowerCase();

  // 1. Bidan Kelurahan -> Icon HeartPulse
  if (titleLower.includes('bidan')) {
    return {
      bg: 'bg-rose-50/80 border-rose-200 hover:border-rose-300',
      eyebrow: sc.category ? sc.category.toUpperCase() : 'LAYANAN KESEHATAN & BIDAN',
      eyebrowColor: 'text-rose-500',
      iconBg: 'bg-white text-rose-500 shadow-2xs border border-rose-100/80',
      Icon: HeartPulse, // Icon HeartPulse untuk bidan
    };
  }

  // 2. Puskesmas -> Icon Stethoscope
  if (titleLower.includes('puskesmas')) {
    return {
      bg: 'bg-emerald-50/80 border-emerald-200 hover:border-emerald-300',
      eyebrow: sc.category ? sc.category.toUpperCase() : 'FASILITAS KESEHATAN',
      eyebrowColor: 'text-emerald-600',
      iconBg: 'bg-white text-emerald-600 shadow-2xs border border-emerald-100/80',
      Icon: Stethoscope, // Icon Stethoscope untuk puskesmas
    };
  }

  // 3. Ambulans -> Icon Siren
  if (titleLower.includes('ambulan')) {
    return {
      bg: 'bg-rose-50/80 border-rose-200 hover:border-rose-300',
      eyebrow: sc.category ? sc.category.toUpperCase() : 'LAYANAN DARURAT 24 JAM',
      eyebrowColor: 'text-rose-500',
      iconBg: 'bg-white text-rose-500 shadow-2xs border border-rose-100/80',
      Icon: Siren, // Icon Siren untuk ambulans
    };
  }

  // 4. Bhabinkamtibmas / Babinsa -> Icon ShieldAlert
  if (titleLower.includes('bhabinkamtibmas') || titleLower.includes('babinsa')) {
    return {
      bg: 'bg-sky-50/80 border-sky-200 hover:border-sky-300',
      eyebrow: sc.category ? sc.category.toUpperCase() : 'KEAMANAN & KETERTIBAN',
      eyebrowColor: 'text-sky-500',
      iconBg: 'bg-white text-sky-600 shadow-2xs border border-sky-100/80',
      Icon: ShieldAlert, // Icon ShieldAlert untuk bhabinkamtibmas
    };
  }

  // 5. Pemadam Kebakaran -> Icon Flame
  if (titleLower.includes('damkar') || titleLower.includes('pemadam') || titleLower.includes('kebakaran')) {
    return {
      bg: 'bg-amber-50/80 border-amber-200 hover:border-amber-300',
      eyebrow: sc.category ? sc.category.toUpperCase() : 'PENANGGULANGAN KEBAKARAN',
      eyebrowColor: 'text-amber-600',
      iconBg: 'bg-white text-amber-500 shadow-2xs border border-amber-100/80',
      Icon: Flame, // Icon Flame untuk pemadam kebakaran
    };
  }

  // 6. Polsek / Polisi -> Icon ShieldAlert
  if (titleLower.includes('polsek') || titleLower.includes('polisi')) {
    return {
      bg: 'bg-sky-50/80 border-sky-200 hover:border-sky-300',
      eyebrow: sc.category ? sc.category.toUpperCase() : 'KEPOLISIAN SEKTOR',
      eyebrowColor: 'text-sky-600',
      iconBg: 'bg-white text-sky-600 shadow-2xs border border-sky-100/80',
      Icon: ShieldAlert, // Icon ShieldAlert untuk polsek
    };
  }

  // Fallback themes
  const fallbackThemes = [
    {
      bg: 'bg-rose-50/80 border-rose-200 hover:border-rose-300',
      eyebrow: sc.category ? sc.category.toUpperCase() : 'LAYANAN DARURAT',
      eyebrowColor: 'text-rose-400',
      iconBg: 'bg-white text-rose-500 shadow-2xs border border-rose-100/80',
      Icon: Siren,
    },
    {
      bg: 'bg-sky-50/80 border-sky-200 hover:border-sky-300',
      eyebrow: sc.category ? sc.category.toUpperCase() : 'KEAMANAN & KETERTIBAN',
      eyebrowColor: 'text-sky-500',
      iconBg: 'bg-white text-sky-600 shadow-2xs border border-sky-100/80',
      Icon: ShieldAlert,
    },
    {
      bg: 'bg-amber-50/80 border-amber-200 hover:border-amber-300',
      eyebrow: sc.category ? sc.category.toUpperCase() : 'PENANGGULANGAN DARURAT',
      eyebrowColor: 'text-amber-600',
      iconBg: 'bg-white text-amber-500 shadow-2xs border border-amber-100/80',
      Icon: Flame,
    },
    {
      bg: 'bg-emerald-50/80 border-emerald-200 hover:border-emerald-300',
      eyebrow: sc.category ? sc.category.toUpperCase() : 'LAYANAN KESEHATAN',
      eyebrowColor: 'text-emerald-600',
      iconBg: 'bg-white text-emerald-600 shadow-2xs border border-emerald-100/80',
      Icon: HeartPulse,
    },
    {
      bg: 'bg-rose-50/80 border-rose-200 hover:border-rose-300',
      eyebrow: sc.category ? sc.category.toUpperCase() : 'MEDIS & KESEHATAN',
      eyebrowColor: 'text-rose-400',
      iconBg: 'bg-white text-rose-500 shadow-2xs border border-rose-100/80',
      Icon: Stethoscope,
    },
    {
      bg: 'bg-cyan-50/80 border-cyan-200 hover:border-cyan-300',
      eyebrow: sc.category ? sc.category.toUpperCase() : 'KONTAK PELAYANAN',
      eyebrowColor: 'text-cyan-600',
      iconBg: 'bg-white text-cyan-600 shadow-2xs border border-cyan-100/80',
      Icon: Radio,
    },
  ];

  return fallbackThemes[fallbackIdx % fallbackThemes.length];
};

function BudgetCircle({ percentage, strokeColor = '#0081c7' }: { percentage: number; strokeColor?: string }) {
  const radius = 34;
  const stroke = 6;
  const normalizedRadius = radius - stroke;
  const circumference = normalizedRadius * 2 * Math.PI;
  // Handle 100% or any percentage values nicely
  const strokeDashoffset = circumference - (Math.min(Math.max(percentage, 0), 100) / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center shrink-0 w-[68px] h-[68px]" id={`budget-circle-${percentage.toString().replace('.', '-')}`}>
      {/* Background circle and progress stroke */}
      <svg
        height={radius * 2}
        width={radius * 2}
        className="transform -rotate-90 filter drop-shadow-xs"
      >
        <circle
          stroke="#cbd5e1"
          fill="#e2e8f0"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <circle
          stroke={strokeColor}
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={circumference + ' ' + circumference}
          style={{ strokeDashoffset }}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
      </svg>
      <span className="absolute text-[11px] font-black text-slate-800 tracking-tighter">{percentage}%</span>
    </div>
  );
}

export default function App() {
  // Navigation Routing States
  const [currentPage, setCurrentPage] = useState<string>('home');
  const [subPage, setSubPage] = useState<string>('');

  // Sesi Admin Login State (custom JWT via Supabase RPC, bukan Supabase Auth)
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(false);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    setIsAdminLoggedIn(restoreAdminSession());
  }, []);

  // Dynamic Content Data States — fetched from Supabase on mount, with the
  // original bundled content as a fallback while a table is still empty.
  const [newsList, setNewsList] = useState<NewsItem[]>(INITIAL_NEWS);
  const [galleryList, setGalleryList] = useState<GalleryItem[]>(INITIAL_GALLERY);
  const [umkmList, setUmkmList] = useState<UMKMItem[]>(INITIAL_UMKM);
  const [budgetList, setBudgetList] = useState<BudgetProject[]>(INITIAL_BUDGET);
  const [infografisList, setInfografisList] = useState<InfografisItem[]>(DEFAULT_INFOGRAFIS_ITEMS);
  const [publicationList, setPublicationList] = useState<PublicationItem[]>(DEFAULT_PUBLICATIONS);
  const [ppidList, setPpidList] = useState<PpidDocumentItem[]>([]);
  const [statsDatasets, setStatsDatasets] = useState<Record<string, StatisticDataset>>(DEFAULT_STATS_DATASETS);
  const [serviceContacts, setServiceContacts] = useState<ServiceContactItem[]>(DEFAULT_SERVICE_CONTACTS);
  const [publicWhatsapp, setPublicWhatsapp] = useState<string>('081234567890');
  const [profileContent, setProfileContent] = useState<ProfileContentData>(DEFAULT_PROFILE_CONTENT);
  const [requestsList, setRequestsList] = useState<LetterRequest[]>([]);

  useEffect(() => {
    const supabase = getSupabase();
    (async () => {
      const [
        newsRes, galleryRes, umkmRes, budgetRes, infografisRes,
        publicationsRes, ppidRes, statsRes, contactsRes, profileRes,
        settingsRes, requestsRes,
      ] = await Promise.all([
        supabase.from('news').select('*').order('created_at', { ascending: false }),
        supabase.from('gallery').select('*').order('created_at', { ascending: false }),
        supabase.from('umkm').select('*').order('created_at', { ascending: false }),
        supabase.from('budget_projects').select('*').order('created_at', { ascending: false }),
        supabase.from('infografis').select('*'),
        supabase.from('publications').select('*').order('created_at', { ascending: false }),
        supabase.from('ppid_documents').select('*').order('created_at', { ascending: false }),
        supabase.from('stats_datasets').select('*'),
        supabase.from('service_contacts').select('*'),
        supabase.from('profile_content').select('*').eq('id', true).maybeSingle(),
        supabase.from('site_settings').select('*').eq('key', 'public_whatsapp').maybeSingle(),
        supabase.from('letter_requests').select('*').order('created_at', { ascending: false }),
      ]);

      if (newsRes.data) setNewsList(newsRes.data.length > 0 ? (newsRes.data as NewsItem[]) : INITIAL_NEWS);
      if (galleryRes.data) setGalleryList(galleryRes.data.length > 0 ? (galleryRes.data as GalleryItem[]) : INITIAL_GALLERY);
      if (umkmRes.data) setUmkmList(umkmRes.data.length > 0 ? (umkmRes.data as UMKMItem[]) : INITIAL_UMKM);
      if (budgetRes.data) setBudgetList(budgetRes.data.length > 0 ? (budgetRes.data as BudgetProject[]) : INITIAL_BUDGET);

      if (infografisRes.data && infografisRes.data.length > 0) {
        setInfografisList(infografisRes.data.map((row: any) => ({
          id: row.id, title: row.title, image: row.image, filename: row.filename, updatedAt: row.updated_at,
        })));
      }

      if (publicationsRes.data && publicationsRes.data.length > 0) {
        setPublicationList(publicationsRes.data.map((row: any) => ({
          id: row.id, title: row.title, category: row.category, size: row.size, date: row.date,
          formattedDate: row.formatted_date, downloads: row.downloads, cover: row.cover,
          pdfUrl: row.pdf_url, filename: row.filename, description: row.description,
        })));
      }

      if (ppidRes.data) {
        setPpidList(ppidRes.data.map((row: any) => ({
          id: row.id, title: row.title, category: row.category, categoryLabel: row.category_label,
          description: row.description, date: row.date, downloads: row.downloads,
          fileSize: row.file_size, fileType: row.file_type, pdfUrl: row.pdf_url, filename: row.filename,
        })));
      }

      if (statsRes.data && statsRes.data.length > 0) {
        const mapped: Record<string, StatisticDataset> = {};
        statsRes.data.forEach((row: any) => {
          mapped[row.key] = {
            id: row.key, title: row.title, headers: row.headers, rows: row.rows,
            totals: row.totals, chartData: row.chart_data,
          };
        });
        setStatsDatasets(mapped);
      }

      if (contactsRes.data && contactsRes.data.length > 0) {
        setServiceContacts(contactsRes.data as ServiceContactItem[]);
      }

      if (profileRes.data) {
        const row: any = profileRes.data;
        setProfileContent({
          wilayah: { ...DEFAULT_PROFILE_CONTENT.wilayah, ...(row.wilayah || {}) },
          sejarah: { ...DEFAULT_PROFILE_CONTENT.sejarah, ...(row.sejarah || {}) },
          visimisi: { ...DEFAULT_PROFILE_CONTENT.visimisi, ...(row.visimisi || {}) },
        });
      }

      if (settingsRes.data?.value) {
        setPublicWhatsapp(settingsRes.data.value);
      }

      if (requestsRes.data) {
        setRequestsList(requestsRes.data.map((row: any) => row.data as LetterRequest));
      }
    })();
  }, []);

  const handleUpdateServiceContacts = async (contacts: ServiceContactItem[]) => {
    const supabase = getSupabase();
    const removedIds = serviceContacts.filter(c => !contacts.some(n => n.id === c.id)).map(c => c.id);
    if (removedIds.length > 0) {
      await supabase.from('service_contacts').delete().in('id', removedIds);
    }
    const { error } = await supabase.from('service_contacts').upsert(contacts);
    if (error) { alert(`Gagal menyimpan nomor pelayanan: ${error.message}`); return; }
    setServiceContacts(contacts);
  };

  const handleUpdatePublicWhatsapp = async (num: string) => {
    const { error } = await getSupabase()
      .from('site_settings')
      .upsert({ key: 'public_whatsapp', value: num, updated_at: new Date().toISOString() });
    if (error) { alert(`Gagal menyimpan nomor WhatsApp: ${error.message}`); return; }
    setPublicWhatsapp(num);
  };

  const handleUpdateStatsDataset = async (key: string, updatedDs: StatisticDataset) => {
    const { error } = await getSupabase().from('stats_datasets').upsert({
      key, title: updatedDs.title, headers: updatedDs.headers, rows: updatedDs.rows,
      totals: updatedDs.totals, chart_data: updatedDs.chartData, updated_at: new Date().toISOString(),
    });
    if (error) { alert(`Gagal menyimpan data statistik: ${error.message}`); return; }
    setStatsDatasets(prev => ({ ...prev, [key]: updatedDs }));
  };

  const handleResetStatsDatasets = async () => {
    await getSupabase().from('stats_datasets').delete().neq('key', '');
    setStatsDatasets(DEFAULT_STATS_DATASETS);
  };

  const handleAddPpidDoc = async (item: PpidDocumentItem) => {
    const { error } = await getSupabase().from('ppid_documents').insert({
      id: item.id, title: item.title, category: item.category, category_label: item.categoryLabel,
      description: item.description, date: item.date, downloads: item.downloads,
      file_size: item.fileSize, file_type: item.fileType, pdf_url: item.pdfUrl, filename: item.filename,
    });
    if (error) { alert(`Gagal menyimpan dokumen PPID: ${error.message}`); return; }
    setPpidList(prev => [item, ...prev]);
  };

  const handleDeletePpidDoc = async (id: string) => {
    await getSupabase().from('ppid_documents').delete().eq('id', id);
    setPpidList(prev => prev.filter(doc => doc.id !== id));
  };

  const handleAddPublication = async (item: PublicationItem) => {
    const { error } = await getSupabase().from('publications').insert({
      id: item.id, title: item.title, category: item.category, size: item.size, date: item.date,
      formatted_date: item.formattedDate, downloads: item.downloads, cover: item.cover,
      pdf_url: item.pdfUrl, filename: item.filename, description: item.description,
    });
    if (error) { alert(`Gagal menyimpan publikasi: ${error.message}`); return; }
    setPublicationList(prev => [item, ...prev]);
  };

  const handleEditPublication = async (id: string, newTitle: string, newDescription: string) => {
    await getSupabase().from('publications').update({ title: newTitle, description: newDescription }).eq('id', id);
    setPublicationList(prev => prev.map(pub =>
      pub.id === id ? { ...pub, title: newTitle, description: newDescription } : pub
    ));
  };

  const handleTakedownPublication = async (id: string) => {
    await getSupabase().from('publications').delete().eq('id', id);
    setPublicationList(prev => prev.filter(pub => pub.id !== id));
  };

  const handleUpdateProfileContent = async (updated: ProfileContentData) => {
    const { error } = await getSupabase().from('profile_content').upsert({
      id: true, wilayah: updated.wilayah, sejarah: updated.sejarah, visimisi: updated.visimisi,
      updated_at: new Date().toISOString(),
    });
    if (error) { alert(`Gagal menyimpan konten profil: ${error.message}`); return; }
    setProfileContent(updated);
  };

  const handleResetProfileContent = async () => {
    await getSupabase().from('profile_content').delete().eq('id', true);
    setProfileContent(DEFAULT_PROFILE_CONTENT);
  };

  const handleUpdateInfografis = async (id: string, newImage: string) => {
    const updatedAt = new Date().toISOString();
    const existing = infografisList.find(item => item.id === id);
    const { error } = await getSupabase().from('infografis').upsert({
      id, title: existing?.title ?? id, image: newImage, filename: existing?.filename ?? null, updated_at: updatedAt,
    });
    if (error) { alert(`Gagal menyimpan gambar infografis: ${error.message}`); return; }
    setInfografisList(prev => prev.map(item => item.id === id ? { ...item, image: newImage, updatedAt } : item));
  };

  const handleDeleteNews = async (id: string) => {
    await getSupabase().from('news').delete().eq('id', id);
    setNewsList(prev => prev.filter(item => item.id !== id));
  };

  const handleEditNews = async (id: string, updatedFields: Partial<NewsItem>) => {
    await getSupabase().from('news').update(updatedFields).eq('id', id);
    setNewsList(prev => prev.map(item => item.id === id ? { ...item, ...updatedFields } : item));
  };

  const handleDeleteGallery = async (id: string) => {
    await getSupabase().from('gallery').delete().eq('id', id);
    setGalleryList(prev => prev.filter(item => item.id !== id));
  };

  const handleDeleteUmkm = async (id: string) => {
    await getSupabase().from('umkm').delete().eq('id', id);
    setUmkmList(prev => prev.filter(item => item.id !== id));
  };

  const handleEditUmkm = async (id: string, updatedFields: Partial<UMKMItem>) => {
    await getSupabase().from('umkm').update(updatedFields).eq('id', id);
    setUmkmList(prev => prev.map(item => item.id === id ? { ...item, ...updatedFields } : item));
  };

  const handleResetRequests = async () => {
    await getSupabase().from('letter_requests').delete().neq('id', '');
    setRequestsList([]);
  };

  const handleResetGuestbook = async () => {
    await getSupabase().from('guestbook').delete().neq('id', '');
  };

  const handleAddGallery = async (item: GalleryItem) => {
    const { error } = await getSupabase().from('gallery').insert(item);
    if (error) { alert(`Gagal menyimpan galeri: ${error.message}`); return; }
    setGalleryList(prev => [item, ...prev]);
  };

  // Handle Navigation Trigger
  const handleNavigate = (page: string, sub: string = '') => {
    setCurrentPage(page);
    setSubPage(sub);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle Admin Auth — custom admin_users table + JWT via Supabase RPC
  const handleAdminLogin = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    const ok = await loginAdmin(loginUsername.trim(), loginPassword);
    setIsLoggingIn(false);
    if (ok) {
      setIsAdminLoggedIn(true);
      setLoginPassword('');
      handleNavigate('admin');
    } else {
      alert('Username atau password salah! Silakan periksa kembali kredensial Anda.');
    }
  };

  const handleAdminLogout = () => {
    logoutAdmin();
    setIsAdminLoggedIn(false);
    handleNavigate('home');
  };

  // Data update handlers for Admin Panel
  const handleAddNews = async (item: NewsItem) => {
    const { error } = await getSupabase().from('news').insert(item);
    if (error) { alert(`Gagal menyimpan berita: ${error.message}`); return; }
    setNewsList(prev => [item, ...prev]);
  };

  const handleAddUmkm = async (item: UMKMItem) => {
    const { error } = await getSupabase().from('umkm').insert(item);
    if (error) { alert(`Gagal menyimpan UMKM: ${error.message}`); return; }
    setUmkmList(prev => [item, ...prev]);
  };

  const handleAddBudget = async (item: BudgetProject) => {
    const { error } = await getSupabase().from('budget_projects').insert(item);
    if (error) { alert(`Gagal menyimpan anggaran: ${error.message}`); return; }
    setBudgetList(prev => [item, ...prev]);
  };

  const handleAddRequest = async (req: LetterRequest) => {
    const { error } = await getSupabase().from('letter_requests').insert({
      id: req.id,
      tracking_code: req.trackingCode,
      type: req.type,
      applicant_name: req.applicantName,
      applicant_nik: req.applicantNik,
      status: req.status,
      data: req,
    });
    if (error) { alert(`Gagal mengirim permohonan surat: ${error.message}`); return; }
    setRequestsList(prev => [req, ...prev]);
  };

  const handleUpdateRequestStatus = async (id: string, status: 'Disetujui' | 'Ditolak', notes?: string) => {
    const current = requestsList.find(req => req.id === id);
    if (!current) return;
    const updated: LetterRequest = { ...current, status, adminNotes: notes };
    const { error } = await getSupabase()
      .from('letter_requests')
      .update({ status, data: updated })
      .eq('id', id);
    if (error) { alert(`Gagal memperbarui status permohonan: ${error.message}`); return; }
    setRequestsList(prev => prev.map(req => (req.id === id ? updated : req)));
  };

  // Calculate Budget Transparency Stats
  const totalBudget = budgetList.reduce((acc, curr) => acc + curr.budget, 0);
  const totalRealization = budgetList.reduce((acc, curr) => acc + curr.realization, 0);
  const realizationPercent = totalBudget > 0 ? Math.round((totalRealization / totalBudget) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-gray-800 antialiased" id="app-container">
      
      {/* 1. STICKY HEADER */}
      <Header 
        currentPage={currentPage} 
        subPage={subPage} 
        onNavigate={handleNavigate} 
        isAdminLoggedIn={isAdminLoggedIn} 
        onLogout={handleAdminLogout} 
      />

      {/* 2. RUNNING TEXT (Always visible under header) */}
      <RunningText />

      {/* 3. CONDITIONAL ROUTER STAGE */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          
          {/* ==================== HOMEPAGE ==================== */}
          {currentPage === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-16 pb-16"
              id="home-stage"
            >
              {/* Hero Photo Carousel (Slide Foto) */}
              <HeroCarousel />

              {/* Section Visi Misi Kelurahan Taroada */}
              <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" id="visi-misi-section">
                <div className="py-6 sm:py-8 md:py-10">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                    
                    {/* Left Column: Leaders Portrait */}
                    <div className="lg:col-span-5 flex flex-col items-center">
                      <div className="w-full max-w-[380px] bg-slate-50 rounded-2xl overflow-hidden shadow-md border border-slate-100">
                        <img src={lurahPortrait} alt="Hasriyadi, S.Sos." className="w-full h-auto object-cover" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
                        {/* Red Label Badge mimicking the image */}
                        <div className="bg-[#800000] text-white p-3.5 text-center border-t border-amber-500/20">
                          <p className="font-extrabold text-[13px] sm:text-[14px] leading-tight text-amber-200 uppercase tracking-wide">Hasriyadi, S.Sos.</p>
                          <p className="text-[10px] sm:text-[11px] text-slate-100 font-medium mt-0.5">Lurah Taroada</p>
                        </div>
                      </div>
                    </div>

                    {/* Right Column: Visi & Misi Content */}
                    <div className="lg:col-span-7 space-y-6 text-left">
                      <div>
                        <h3 className="text-2xl sm:text-3.5xl font-extrabold text-[#004e7c] tracking-tight leading-tight">
                          Visi & Misi Kelurahan Taroada
                        </h3>
                        <div className="w-16 h-1 bg-amber-400 rounded-full mt-3" />
                      </div>

                      {/* Visi */}
                      <div className="space-y-2">
                        <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest">Visi</h4>
                        <p className="text-xs sm:text-sm italic font-extrabold text-[#004e7c] leading-relaxed pl-4 border-l-4 border-amber-400 py-2 uppercase bg-slate-50 rounded-r-lg">
                          {profileContent.visimisi?.visiText || `"Taroada Maju, Mandiri, Sejahtera, dan Terdepan dalam Pelayanan Digital"`}
                        </p>
                      </div>

                      {/* Misi */}
                      <div className="space-y-3">
                        <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest">{profileContent.visimisi?.misiTitle || 'Misi'}</h4>
                        <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600 font-medium list-disc pl-5 leading-relaxed">
                          {profileContent.visimisi?.misiList && profileContent.visimisi.misiList.length > 0 ? (
                            profileContent.visimisi.misiList.map((m, idx) => (
                              <li key={idx}>
                                <strong className="text-gov-blue-950 font-bold">{m.title}:</strong> {m.desc}
                              </li>
                            ))
                          ) : (
                            <>
                              <li>Percepatan pengentasan kemiskinan dan pengangguran terbuka warga Taroada.</li>
                              <li>Pembangunan manusia yang unggul, berakhlak, dan inklusif.</li>
                              <li>Pembangunan dan pengembangan infrastruktur wilayah kelurahan yang berketahanan iklim.</li>
                              <li>Good governance (Tata Kelola Pemerintahan) yang bersih dan bernafaskan keagamaan.</li>
                              <li>Peningkatan produktivitas perekonomian masyarakat yang berdaya saing tinggi.</li>
                            </>
                          )}
                        </ul>
                      </div>
                    </div>

                  </div>
                </div>
              </section>

              {/* Bento Section: Akses Cepat Layanan Administrasi Digital */}
              <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" id="quick-services">
                <div className="text-center mb-10">
                  <span className="text-xs font-bold text-gov-blue-600 bg-gov-blue-50 px-3.5 py-1 rounded-full uppercase tracking-wider">Akses Cepat Administrasi</span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-gov-blue-900 mt-2">Layanan Surat Digital Warga</h3>
                  <div className="w-12 h-1 bg-amber-400 mx-auto mt-3 rounded-full" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { title: 'Surat Keterangan Usaha (SKU)', desc: 'Untuk legalitas usaha / prasyarat KUR Bank.', color: 'hover:border-gov-blue-500' },
                    { title: 'Surat Keterangan Tidak Mampu (SKTM)', desc: 'Bantuan keringanan sekolah / rumah sakit.', color: 'hover:border-amber-500' },
                    { title: 'Surat Keterangan Domisili', desc: 'Bukti tempat tinggal tinggal resmi saat ini.', color: 'hover:border-emerald-500' },
                    { title: 'Surat Pengantar Nikah', desc: 'Pengurusan administrasi pernikahan warga.', color: 'hover:border-rose-500' }
                  ].map((srv, idx) => (
                    <div 
                      key={idx}
                      onClick={() => handleNavigate('layanan')}
                      className={`bg-white p-3 rounded-lg border border-gray-100 shadow-2xs hover:shadow-xs hover:scale-[1.01] transition-all duration-300 cursor-pointer group flex items-center gap-3 ${srv.color}`}
                    >
                      <div className="p-2 bg-gov-blue-50 text-gov-blue-600 rounded-lg group-hover:bg-gov-blue-600 group-hover:text-white transition-colors shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="text-left min-w-0">
                        <h4 className="font-extrabold text-gray-900 text-xs group-hover:text-gov-blue-700 transition-colors leading-snug truncate">{srv.title}</h4>
                        <p className="text-[10px] text-gray-400 font-medium truncate mt-0.5">{srv.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Section: Statistik Penduduk Sederhana */}
              <section className="bg-slate-100/50 py-16 border-y border-gray-200/40" id="home-demographics">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-gray-200 pb-6">
                    <div>
                      <span className="text-xs font-bold text-gov-blue-600 uppercase tracking-widest block">Potret Kependudukan</span>
                      <h3 className="text-2xl sm:text-3xl font-extrabold text-gov-blue-900 mt-1">Data Statistik Penduduk Taroada</h3>
                      <p className="text-sm text-gray-500 mt-1">Visualisasi kependudukan ringkas dalam inisiatif kelurahan Desa Cantik.</p>
                    </div>
                    <button
                      onClick={() => handleNavigate('statistik', 'data')}
                      className="inline-flex items-center gap-1 px-5 py-2.5 bg-gov-blue-900 text-white font-bold text-xs rounded-xl shadow-xs hover:bg-gov-blue-950 transition-colors cursor-pointer shrink-0"
                    >
                      Lihat Statistik Lengkap
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Desktop view has two beautiful charts side-by-side */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Chart A: Gender ratio */}
                    <div className="bg-white p-6 rounded-2xl shadow-2xs border border-gray-100 flex flex-col justify-between">
                      <div>
                        <h4 className="font-extrabold text-gray-900 text-sm sm:text-base">Perbandingan Jenis Kelamin</h4>
                        <p className="text-xs text-gray-400 mb-6 font-semibold">Persentase jumlah pria dan wanita terdaftar</p>
                      </div>
                      <div className="h-56 w-full flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={GENDER_DISTRIBUTION}
                              cx="50%"
                              cy="50%"
                              innerRadius={50}
                              outerRadius={75}
                              paddingAngle={5}
                              dataKey="value"
                            >
                              {GENDER_DISTRIBUTION.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(value) => `${value} Jiwa`} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="flex justify-around text-xs font-bold text-gray-500 pt-4 border-t border-gray-50 mt-4">
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full bg-gov-blue-600 block"></span>
                          <span>Laki-Laki (50.6%)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full bg-pink-500 block"></span>
                          <span>Perempuan (49.4%)</span>
                        </div>
                      </div>
                    </div>

                    {/* Chart B: Age groups */}
                    <div className="bg-white p-6 rounded-2xl shadow-2xs border border-gray-100">
                      <h4 className="font-extrabold text-gray-900 text-sm sm:text-base mb-1">Distribusi Kelompok Usia</h4>
                      <p className="text-xs text-gray-400 mb-6 font-semibold">Jumlah penduduk per rentang usia</p>
                      <div className="h-56 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={AGE_DISTRIBUTION} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                            <Tooltip formatter={(value) => `${value} Jiwa`} />
                            <Bar dataKey="value" fill="#025a9c" radius={[4, 4, 0, 0]} maxBarSize={30} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Section 1: Sekilas Kelurahan Taroada (Di atas Jadwal Pelayanan) */}
              <section className="bg-white py-14 border-y border-slate-200/60" id="home-about">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="bg-slate-50/80 p-6 sm:p-10 rounded-3xl border border-slate-200/80 shadow-2xs space-y-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200/60 pb-6">
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-gov-blue-100 text-gov-blue-800 rounded-2xl shrink-0">
                          <Building2 className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="font-extrabold text-gov-blue-900 text-xl sm:text-2xl">Sekilas Kelurahan Taroada</h3>
                          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-0.5">Kecamatan Turikale • Kabupaten Maros</p>
                        </div>
                      </div>

                      <div className="flex gap-2 shrink-0">
                        <button 
                          onClick={() => handleNavigate('profil', 'sejarah')}
                          className="px-4 py-2 bg-white hover:bg-slate-100 text-gov-blue-800 font-extrabold text-xs rounded-xl border border-slate-200 transition-colors shadow-2xs cursor-pointer"
                        >
                          Sejarah Taroada
                        </button>
                        <button 
                          onClick={() => handleNavigate('profil', 'struktur')}
                          className="px-4 py-2 bg-gov-blue-700 hover:bg-gov-blue-800 text-white font-extrabold text-xs rounded-xl transition-colors shadow-2xs cursor-pointer"
                        >
                          Struktur Organisasi
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                      <div className="md:col-span-8 space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                        <p>
                          Kelurahan Taroada merupakan salah satu pusat pelayanan publik dan kedaulatan warga yang terletak di poros strategis trans-Sulawesi di Kecamatan Turikale, Kabupaten Maros, Sulawesi Selatan. Memiliki luas wilayah sebesar <strong>706 km²</strong> dengan total populasi kependudukan mencapai <strong>10.599 jiwa</strong>.
                        </p>
                        <p>
                          Terletak tepat di perbatasan gerbang masuk Kabupaten Maros dan Kota Makassar, Kelurahan Taroada berkembang pesat sebagai pusat pemukiman, sentra ekonomi UMKM, dan kawasan perkantoran publik modern.
                        </p>
                      </div>

                      <div className="md:col-span-4 grid grid-cols-2 gap-3">
                        <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center space-y-1 shadow-2xs">
                          <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">Luas Wilayah</span>
                          <span className="text-lg font-black text-gov-blue-900 block">706 km²</span>
                          <span className="text-[10px] text-gov-blue-600 font-semibold block">Kecamatan Turikale</span>
                        </div>
                        <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center space-y-1 shadow-2xs">
                          <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">Jumlah Penduduk</span>
                          <span className="text-lg font-black text-gov-blue-900 block">10.599</span>
                          <span className="text-[10px] text-gov-blue-600 font-semibold block">Jiwa Kependudukan</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Section 2: Jadwal Pelayanan Kantor */}
              <section className="bg-slate-900 text-white py-12 sm:py-16 border-y-4 border-amber-400" id="home-service-schedule">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="bg-gov-blue-900/90 p-6 sm:p-8 rounded-3xl border border-white/10 shadow-xl space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                      <div className="space-y-1">
                        <span className="inline-flex items-center gap-1.5 bg-amber-400 text-gov-blue-950 text-[10px] font-extrabold tracking-wider px-3 py-1 rounded-full uppercase shadow-md">
                          <Clock className="w-3.5 h-3.5" />
                          Seksi Pelayanan Umum
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold leading-tight text-white mt-1">
                          Jadwal Pelayanan Kantor Kelurahan Taroada
                        </h3>
                      </div>
                      <p className="text-xs text-amber-300 font-semibold italic bg-white/5 px-3 py-1.5 rounded-xl border border-white/10">
                        * Layanan mandiri online via website aktif 24 jam non-stop
                      </p>
                    </div>

                    {/* Schedule Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {SERVICE_SCHEDULES.map((sc, idx) => (
                        <div key={idx} className="bg-white/5 hover:bg-white/10 p-5 rounded-2xl border border-white/10 transition-all space-y-2">
                          <span className="text-xs font-bold text-amber-300 block uppercase tracking-wider">{sc.day}</span>
                          <span className="text-lg sm:text-xl font-extrabold font-mono text-white block">{sc.time}</span>
                          <p className="text-[11px] text-slate-300 font-medium">{sc.note}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* Section 3: Nomor Telepon Pelayanan Siaga */}
              <section className="bg-slate-50 py-12 sm:py-16 border-b border-slate-200" id="home-service-contacts">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="bg-white text-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xl space-y-6">
                    
                    <div className="border-b border-slate-100 pb-4 space-y-1">
                      <h3 className="text-xl sm:text-2xl font-black text-gov-blue-950 tracking-tight">
                        Nomor Telepon Pelayanan Siaga
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 font-medium">
                        Akses cepat nomor telepon instansi dan petugas darurat untuk warga Kelurahan Taroada.
                      </p>
                    </div>

                    {/* Cards Grid Matching Reference Design (Compact Height) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                      {serviceContacts.map((sc, idx) => {
                        const theme = getServiceContactTheme(sc, idx);
                        const CardIcon = theme.Icon;
                        const eyebrowText = sc.category ? sc.category.toUpperCase() : theme.eyebrow;

                        return (
                          <div
                            key={sc.id}
                            className={`${theme.bg} p-3.5 sm:p-4 rounded-xl border flex flex-col justify-between space-y-2 transition-all shadow-2xs hover:shadow-md group`}
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className={`text-[10px] font-black uppercase tracking-wider ${theme.eyebrowColor} truncate`}>
                                  {eyebrowText}
                                </span>
                                <div className={`${theme.iconBg} p-1.5 rounded-lg shrink-0 group-hover:scale-105 transition-transform`}>
                                  <CardIcon className="w-4 h-4" />
                                </div>
                              </div>

                              <h4 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                                {sc.title}
                              </h4>

                              {sc.description && (
                                <p className="text-[11px] text-slate-500 font-medium leading-tight line-clamp-1">
                                  {sc.description}
                                </p>
                              )}
                            </div>

                            <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between">
                              <a
                                href={`tel:${sc.phone.replace(/[^0-9]/g, '')}`}
                                className="font-mono text-xs sm:text-sm font-black text-gov-blue-950 hover:text-gov-blue-700 tracking-tight transition-colors"
                              >
                                {sc.phone}
                              </a>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                  </div>
                </div>
              </section>

              {/* Section: Berita Teaser */}
              <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" id="home-news">
                <div className="flex justify-between items-end gap-4 border-b border-gray-200 pb-6 mb-8">
                  <div>
                    <span className="text-xs font-bold text-gov-blue-600 uppercase tracking-widest block">Informasi Publik</span>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-gov-blue-900 mt-1">Kabar Berita Kelurahan</h3>
                  </div>
                  <button
                    onClick={() => handleNavigate('berita')}
                    className="inline-flex items-center gap-1 px-4 py-2 bg-slate-100 text-gray-700 font-bold text-xs rounded-xl hover:bg-slate-200 transition-colors cursor-pointer"
                  >
                    Lihat Semua Berita
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {newsList.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {newsList.slice(0, 3).map((item) => (
                      <div 
                        key={item.id}
                        onClick={() => handleNavigate('berita')}
                        className="bg-white rounded-2xl shadow-2xs border border-gray-100 overflow-hidden cursor-pointer hover:shadow-xs hover:border-slate-200 transition-all flex flex-col justify-between"
                      >
                        <div>
                          <div className="aspect-video w-full relative overflow-hidden bg-slate-100">
                            <img src={item.image} alt={item.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
                          </div>
                          <div className="p-4 space-y-2">
                            <span className="bg-gov-blue-50 text-gov-blue-700 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm">{item.category}</span>
                            <h4 className="font-extrabold text-gray-900 text-sm leading-snug line-clamp-2 hover:text-gov-blue-700 mt-1">{item.title}</h4>
                            <p className="text-[10px] text-gray-400 font-semibold">{item.date}</p>
                          </div>
                        </div>
                        <div className="p-4 pt-0 text-xs font-bold text-gov-blue-600 flex items-center justify-between border-t border-gray-50 mt-4">
                          <span>Baca Berita</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-white rounded-2xl border border-gray-150 p-6">
                    <Newspaper className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                    <h5 className="font-bold text-gray-900 text-sm">Belum Ada Berita Terbaru</h5>
                    <p className="text-gray-500 text-xs mt-1">Berita dan kegiatan kelurahan akan ditampilkan di sini setelah dipublikasikan oleh admin.</p>
                  </div>
                )}
              </section>

              {/* Section: UMKM Teaser */}
              <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8" id="home-umkm">
                <div className="flex justify-between items-end gap-4 border-b border-gray-200 pb-6 mb-8">
                  <div>
                    <span className="text-xs font-bold text-amber-600 uppercase tracking-widest block">Potensi Lokal</span>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-gov-blue-900 mt-1">UMKM Unggulan Taroada</h3>
                  </div>
                  <button
                    onClick={() => handleNavigate('umkm')}
                    className="inline-flex items-center gap-1 px-5 py-2.5 bg-amber-400 text-gov-blue-950 font-extrabold text-xs rounded-xl shadow-md hover:bg-amber-500 hover:shadow-lg transition-all duration-200 cursor-pointer"
                  >
                    Lihat Semua Direktori
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {umkmList.slice(0, 3).map((item) => (
                    <div 
                      key={item.id}
                      onClick={() => handleNavigate('umkm')}
                      className="bg-white rounded-2xl shadow-2xs border border-gray-100 overflow-hidden cursor-pointer hover:shadow-xs hover:border-slate-200 transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="aspect-video w-full relative overflow-hidden bg-slate-100">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
                        </div>
                        <div className="p-4 pb-5 space-y-2">
                          <span className="bg-amber-50 text-amber-700 border border-amber-200/50 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm">{item.category}</span>
                          <h4 className="font-extrabold text-gray-900 text-sm leading-snug line-clamp-1 mt-1">{item.name}</h4>
                          <p className="text-[10px] text-gray-400 font-semibold">Pemilik: {item.owner}</p>
                          <p className="text-gray-500 text-xs line-clamp-2 mt-1 font-medium">{item.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

            </motion.div>
          )}

          {/* ==================== PAGE: PROFIL DESA ==================== */}
          {currentPage === 'profil' && (
            <ProfilDesaPage subPage={subPage} profileContent={profileContent} />
          )}

          {/* ==================== PAGE: BERITA & GALERI ==================== */}
          {currentPage === 'berita' && (
            <BeritaGaleriPage news={newsList} gallery={galleryList} />
          )}

          {/* ==================== PAGE: STATISTIK ==================== */}
          {currentPage === 'statistik' && (
            <StatistikPage 
              subPage={subPage} 
              infografisList={infografisList} 
              publicationList={publicationList} 
              statsDatasets={statsDatasets}
            />
          )}

          {/* ==================== PAGE: LAYANAN SURAT ==================== */}
          {currentPage === 'layanan' && (
            <LayananSuratPage onAddRequest={handleAddRequest} />
          )}

          {/* ==================== PAGE: UMKM TAROADA ==================== */}
          {currentPage === 'umkm' && (
            <UmkmPage umkmList={umkmList} />
          )}

          {/* ==================== PAGE: BUKU TAMU ==================== */}
          {currentPage === 'bukutamu' && (
            <BukuTamuPage />
          )}

          {/* ==================== PAGE: PENGADUAN ==================== */}
          {currentPage === 'pengaduan' && (
            <PengaduanPage serviceContacts={serviceContacts} />
          )}


          {/* ==================== PAGE: PPID ==================== */}
          {currentPage === 'ppid' && (
            <PpidPage ppidList={ppidList} />
          )}

          {/* ==================== PAGE: ADMIN PANEL ==================== */}
          {currentPage === 'admin' && (
            isAdminLoggedIn ? (
              <AdminDashboard 
                requests={requestsList}
                onUpdateStatus={handleUpdateRequestStatus}
                onAddNews={handleAddNews}
                onAddUmkm={handleAddUmkm}
                onAddBudget={handleAddBudget}
                newsList={newsList}
                galleryList={galleryList}
                umkmList={umkmList}
                budgetList={budgetList}
                infografisList={infografisList}
                onUpdateInfografis={handleUpdateInfografis}
                publicationList={publicationList}
                onAddPublication={handleAddPublication}
                onEditPublication={handleEditPublication}
                onTakedownPublication={handleTakedownPublication}
                ppidList={ppidList}
                onAddPpidDoc={handleAddPpidDoc}
                onDeletePpidDoc={handleDeletePpidDoc}
                onDeleteNews={handleDeleteNews}
                onEditNews={handleEditNews}
                onAddGallery={handleAddGallery}
                onDeleteGallery={handleDeleteGallery}
                onDeleteUmkm={handleDeleteUmkm}
                onEditUmkm={handleEditUmkm}
                onResetRequests={handleResetRequests}
                onResetGuestbook={handleResetGuestbook}
                statsDatasets={statsDatasets}
                onUpdateStatsDataset={handleUpdateStatsDataset}
                onResetStatsDatasets={handleResetStatsDatasets}
                serviceContacts={serviceContacts}
                onUpdateServiceContacts={handleUpdateServiceContacts}
                publicWhatsapp={publicWhatsapp}
                onUpdatePublicWhatsapp={handleUpdatePublicWhatsapp}
                profileContent={profileContent}
                onUpdateProfileContent={handleUpdateProfileContent}
                onResetProfileContent={handleResetProfileContent}
                onLogout={handleAdminLogout}
              />

            ) : (
              <div className="py-20 text-center space-y-4 bg-slate-50 min-h-[500px]">
                <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
                <h4 className="text-lg font-bold">Akses Ditolak</h4>
                <p className="text-gray-500 text-sm">Sesi admin Anda telah habis atau belum masuk.</p>
                <button
                  onClick={() => handleNavigate('login')}
                  className="px-5 py-2.5 bg-gov-blue-700 text-white font-bold text-xs rounded-xl hover:bg-gov-blue-800 transition-colors"
                >
                  Log In Kembali
                </button>
              </div>
            )
          )}

          {/* ==================== PAGE: LOGIN ADMIN FORM ==================== */}
          {currentPage === 'login' && (
            <motion.div
              key="login"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="py-16 bg-slate-50 flex items-center justify-center min-h-[550px]"
              id="login-form-stage"
            >
              <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-xl border border-gray-100 max-w-md w-full space-y-6">
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 bg-gov-blue-50 text-gov-blue-600 rounded-full flex items-center justify-center mx-auto">
                    <Shield className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-extrabold text-gov-blue-900">Login Administrator</h3>
                  <p className="text-xs text-gray-500">Gunakan kredensial pengelola resmi Kelurahan Taroada.</p>
                </div>

                <form onSubmit={handleAdminLogin} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-gov-blue-500" />
                      Username Admin
                    </label>
                    <input
                      type="text"
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-hidden focus:border-gov-blue-500 font-semibold text-gray-800"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <Key className="w-3.5 h-3.5 text-gov-blue-500" />
                      Kata Sandi (Password)
                    </label>
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-hidden focus:border-gov-blue-500 font-semibold text-gray-800"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoggingIn}
                    className="w-full py-3 bg-gov-blue-700 hover:bg-gov-blue-800 disabled:opacity-60 disabled:cursor-not-allowed text-white font-extrabold text-sm rounded-xl shadow-md transition-colors cursor-pointer"
                  >
                    {isLoggingIn ? 'Memeriksa...' : 'Masuk Panel Admin'}
                  </button>
                </form>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* 4. FOOTER */}
      <Footer onNavigate={handleNavigate} serviceContacts={serviceContacts} publicWhatsapp={publicWhatsapp} />


    </div>
  );
}
