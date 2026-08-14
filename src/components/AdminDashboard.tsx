/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { 
  FileText, ShieldCheck, Check, X, FileEdit, Plus, 
  Trash2, Store, Newspaper, Info, Image, BookOpen, RotateCcw, Upload,
  BarChart3, Save, Edit3, RefreshCw, MessageSquareText, Search, AlertCircle, CheckCircle2, PhoneCall, Phone,
  Landmark, Compass, ScrollText, Flag, MapPin, History, CheckCheck
} from 'lucide-react';
import { 
  LetterRequest, NewsItem, UMKMItem, BudgetProject, InfografisItem, 
  PublicationItem, GalleryItem, PpidDocumentItem, StatisticDataset, 
  PengaduanItem, ServiceContactItem, ProfileContentData, HistoryMilestone, MisiItem 
} from '../types';
import { DEFAULT_STATS_DATASETS } from './StatistikPage';
import { DEFAULT_SERVICE_CONTACTS, DEFAULT_PROFILE_CONTENT } from '../data';
import { uploadPublicFile } from '../lib/storage';
import { getSupabase } from '../lib/supabaseClient';

interface AdminDashboardProps {
  requests: LetterRequest[];
  onUpdateStatus: (id: string, status: 'Disetujui' | 'Ditolak', notes?: string) => void;
  onAddNews: (item: NewsItem) => void;
  onAddUmkm: (item: UMKMItem) => void;
  onAddBudget?: (item: BudgetProject) => void;
  newsList: NewsItem[];
  galleryList?: GalleryItem[];
  onAddGallery?: (item: GalleryItem) => void;
  umkmList: UMKMItem[];
  budgetList?: BudgetProject[];
  infografisList?: InfografisItem[];
  onUpdateInfografis?: (id: string, newImage: string) => void;
  publicationList?: PublicationItem[];
  onAddPublication?: (item: PublicationItem) => void;
  onEditPublication?: (id: string, newTitle: string, newDescription: string) => void;
  onTakedownPublication?: (id: string) => void;
  ppidList?: PpidDocumentItem[];
  onAddPpidDoc?: (item: PpidDocumentItem) => void;
  onDeletePpidDoc?: (id: string) => void;
  onDeleteNews?: (id: string) => void;
  onEditNews?: (id: string, updatedFields: Partial<NewsItem>) => void;
  onDeleteGallery?: (id: string) => void;
  onDeleteUmkm?: (id: string) => void;
  onEditUmkm?: (id: string, updatedFields: Partial<UMKMItem>) => void;
  onResetRequests?: () => void;
  onResetGuestbook?: () => void;
  statsDatasets?: Record<string, StatisticDataset>;
  onUpdateStatsDataset?: (key: string, dataset: StatisticDataset) => void;
  onResetStatsDatasets?: () => void;
  serviceContacts?: ServiceContactItem[];
  onUpdateServiceContacts?: (contacts: ServiceContactItem[]) => void;
  publicWhatsapp?: string;
  onUpdatePublicWhatsapp?: (num: string) => void;
  profileContent?: ProfileContentData;
  onUpdateProfileContent?: (updated: ProfileContentData) => void;
  onResetProfileContent?: () => void;
  onLogout: () => void;
}


export default function AdminDashboard({ 
  requests, onUpdateStatus, onAddNews, onAddUmkm,
  newsList, galleryList = [], onAddGallery, umkmList, infografisList = [], onUpdateInfografis,
  publicationList = [], onAddPublication, onEditPublication, onTakedownPublication,
  ppidList = [], onAddPpidDoc, onDeletePpidDoc,
  onDeleteNews, onEditNews, onDeleteGallery, onDeleteUmkm, onEditUmkm,
  statsDatasets, onUpdateStatsDataset, onResetStatsDatasets,
  serviceContacts = DEFAULT_SERVICE_CONTACTS, onUpdateServiceContacts,
  publicWhatsapp = '081234567890', onUpdatePublicWhatsapp,
  profileContent = DEFAULT_PROFILE_CONTENT, onUpdateProfileContent, onResetProfileContent,
  onLogout 
}: AdminDashboardProps) {
  const [activeAdminTab, setActiveAdminTab] = useState<'profil' | 'berita' | 'galeri' | 'umkm' | 'infografis' | 'publikasi' | 'ppid' | 'statistik' | 'pengaduan' | 'kontak'>('profil');

  // Profile Content Form State
  const [profileFormData, setProfileFormData] = useState<ProfileContentData>(profileContent || DEFAULT_PROFILE_CONTENT);
  const [profileSubTab, setProfileSubTab] = useState<'wilayah' | 'sejarah' | 'visimisi'>('wilayah');
  const [isProfileSavedSuccess, setIsProfileSavedSuccess] = useState(false);
  const [newMilestoneYear, setNewMilestoneYear] = useState('');
  const [newMilestoneDesc, setNewMilestoneDesc] = useState('');
  const [newMisiTitle, setNewMisiTitle] = useState('');
  const [newMisiDesc, setNewMisiDesc] = useState('');

  // Keep profile form synced if props change
  const handleSaveProfile = () => {
    if (onUpdateProfileContent) {
      onUpdateProfileContent(profileFormData);
    }
    setIsProfileSavedSuccess(true);
    setTimeout(() => {
      setIsProfileSavedSuccess(false);
    }, 4000);
    alert('Konten Profil (Profil Wilayah, Sejarah & Lontara, Visi & Misi) berhasil disimpan dan diperbarui di seluruh website!');
  };

  const handleResetProfile = () => {
    if (confirm('Apakah Anda yakin ingin mengembalikan seluruh isian paragraf profil ke pengaturan awal (default)?')) {
      setProfileFormData(DEFAULT_PROFILE_CONTENT);
      if (onResetProfileContent) {
        onResetProfileContent();
      }
      alert('Konten Profil telah dikembalikan ke pengaturan default.');
    }
  };

  const handleAddMilestone = () => {
    if (!newMilestoneYear.trim() || !newMilestoneDesc.trim()) {
      alert('Mohon isi Tahun dan Deskripsi Lini Masa Sejarah.');
      return;
    }
    setProfileFormData(prev => ({
      ...prev,
      sejarah: {
        ...prev.sejarah,
        milestones: [
          ...(prev.sejarah.milestones || []),
          { year: newMilestoneYear.trim(), desc: newMilestoneDesc.trim() }
        ]
      }
    }));
    setNewMilestoneYear('');
    setNewMilestoneDesc('');
  };

  const handleDeleteMilestone = (idx: number) => {
    setProfileFormData(prev => ({
      ...prev,
      sejarah: {
        ...prev.sejarah,
        milestones: prev.sejarah.milestones.filter((_, i) => i !== idx)
      }
    }));
  };

  const handleAddMisi = () => {
    if (!newMisiTitle.trim() || !newMisiDesc.trim()) {
      alert('Mohon isi Judul Misi dan Penjelasan Misi.');
      return;
    }
    const currentList = profileFormData.visimisi.misiList || [];
    const nextNum = currentList.length + 1 < 10 ? `0${currentList.length + 1}` : `${currentList.length + 1}`;
    setProfileFormData(prev => ({
      ...prev,
      visimisi: {
        ...prev.visimisi,
        misiList: [
          ...currentList,
          { num: nextNum, title: newMisiTitle.trim(), desc: newMisiDesc.trim() }
        ]
      }
    }));
    setNewMisiTitle('');
    setNewMisiDesc('');
  };

  const handleDeleteMisi = (idx: number) => {
    setProfileFormData(prev => ({
      ...prev,
      visimisi: {
        ...prev.visimisi,
        misiList: prev.visimisi.misiList.filter((_, i) => i !== idx)
      }
    }));
  };

  // WhatsApp Edit State
  const [isEditingWa, setIsEditingWa] = useState(false);
  const [waInput, setWaInput] = useState(publicWhatsapp);


  // Pengaduan State — loaded from Supabase (admin-only read, see complaints RLS)
  const [complaintsList, setComplaintsList] = useState<PengaduanItem[]>([]);

  const mapComplaintRow = (row: any): PengaduanItem => ({
    id: row.id,
    trackingCode: row.tracking_code || undefined,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    address: row.address,
    title: row.title,
    description: row.description,
    category: row.category,
    attachmentName: row.attachment_name || undefined,
    attachmentUrl: row.attachment_url || undefined,
    status: row.status,
    createdAt: row.created_at,
    adminNote: row.admin_note || undefined,
  });

  useEffect(() => {
    (async () => {
      const { data } = await getSupabase()
        .from('complaints')
        .select('*')
        .order('created_at', { ascending: false });
      if (data) setComplaintsList(data.map(mapComplaintRow));
    })();
  }, []);

  const [adminSearchCode, setAdminSearchCode] = useState('');
  const [adminSearchResult, setAdminSearchResult] = useState<PengaduanItem | null | 'not_found'>(null);
  const [editingComplaint, setEditingComplaint] = useState<PengaduanItem | null>(null);
  const [editStatusInput, setEditStatusInput] = useState<'Pending' | 'Diproses' | 'Selesai'>('Pending');
  const [editNoteInput, setEditNoteInput] = useState('');
  const [complaintStatusFilter, setComplaintStatusFilter] = useState<'Semua' | 'Pending' | 'Diproses' | 'Selesai'>('Semua');

  const handleAdminSearchCode = (e: FormEvent) => {
    e.preventDefault();
    const query = adminSearchCode.trim().toLowerCase();
    if (!query) return;
    const found = complaintsList.find(c => c.title.toLowerCase().includes(query));
    setAdminSearchResult(found || 'not_found');
  };

  const handleOpenEditComplaint = (item: PengaduanItem) => {
    setEditingComplaint(item);
    setEditStatusInput(item.status);
    setEditNoteInput(item.adminNote || '');
  };

  const handleSaveComplaintEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingComplaint) return;

    const newAdminNote = editNoteInput.trim() ? editNoteInput.trim() : null;
    const { error } = await getSupabase()
      .from('complaints')
      .update({ status: editStatusInput, admin_note: newAdminNote })
      .eq('id', editingComplaint.id);

    if (error) {
      alert(`Gagal menyimpan perubahan pengaduan: ${error.message}`);
      return;
    }

    const updated = complaintsList.map(c => {
      if (c.id === editingComplaint.id) {
        return { ...c, status: editStatusInput, adminNote: newAdminNote || undefined };
      }
      return c;
    });

    setComplaintsList(updated);

    if (adminSearchResult && typeof adminSearchResult === 'object' && adminSearchResult.id === editingComplaint.id) {
      setAdminSearchResult({
        ...adminSearchResult,
        status: editStatusInput,
        adminNote: newAdminNote || undefined
      });
    }

    setEditingComplaint(null);
  };

  const handleDeleteComplaintItem = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus data pengaduan ini?')) {
      const { error } = await getSupabase().from('complaints').delete().eq('id', id);
      if (error) {
        alert(`Gagal menghapus pengaduan: ${error.message}`);
        return;
      }
      const updated = complaintsList.filter(c => c.id !== id);
      setComplaintsList(updated);
      if (adminSearchResult && typeof adminSearchResult === 'object' && adminSearchResult.id === id) {
        setAdminSearchResult(null);
      }
    }
  };

  // Stats Management State
  const activeStats = statsDatasets || DEFAULT_STATS_DATASETS;
  const [selectedCatKey, setSelectedCatKey] = useState<string>('pekerjaan');
  const [editingRowIdx, setEditingRowIdx] = useState<number | null>(null);
  const [editRowCells, setEditRowCells] = useState<(string | number)[]>([]);
  const [newRowInputs, setNewRowInputs] = useState<Record<number, string>>({});
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitleText, setEditTitleText] = useState('');

  // PPID document upload state
  const [ppidTitle, setPpidTitle] = useState('');
  const [ppidDescription, setPpidDescription] = useState('');
  const [ppidFile, setPpidFile] = useState<File | null>(null);

  const handlePpidSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!ppidTitle.trim() || !ppidDescription.trim()) {
      alert('Mohon isi Judul Dokumen dan Deskripsi Dokumen PPID.');
      return;
    }
    if (!ppidFile) {
      alert('Mohon pilih file dokumen PDF yang akan diunggah.');
      return;
    }

    const maxSizeBytes = 2 * 1024 * 1024; // 2 MB
    if (ppidFile.size > maxSizeBytes) {
      alert(`Ukuran file (${(ppidFile.size / (1024 * 1024)).toFixed(2)} MB) melebihi batas maksimal 2 MB!\nMohon unggah file dokumen PDF berukuran maksimal 2 MB.`);
      return;
    }

    try {
      const pdfUrl = await uploadPublicFile(ppidFile, 'ppid');
      if (onAddPpidDoc) {
        const sizeMb = (ppidFile.size / (1024 * 1024)).toFixed(1);
        const newDoc: PpidDocumentItem = {
          id: `ppid-${Date.now()}`,
          title: ppidTitle,
          category: 'BERKALA',
          categoryLabel: 'Dokumen Transparansi PPID',
          description: ppidDescription,
          date: new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
          downloads: 0,
          fileSize: `${sizeMb === '0.0' ? '0.1' : sizeMb} MB`,
          fileType: 'PDF Document',
          pdfUrl,
          filename: ppidFile.name
        };
        onAddPpidDoc(newDoc);
        alert('Dokumen PPID berhasil diunggah dan dipublikasikan!');
        setPpidTitle('');
        setPpidDescription('');
        setPpidFile(null);
      }
    } catch (err: any) {
      alert(err?.message || 'Gagal mengunggah dokumen PPID.');
    }
  };

  // Service Contacts Management State
  const [editingContactId, setEditingContactId] = useState<string | null>(null);
  const [contactTitle, setContactTitle] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactDescription, setContactDescription] = useState('');
  const [contactCategory, setContactCategory] = useState('Layanan Publik');

  const handleStartEditContact = (item: ServiceContactItem) => {
    setEditingContactId(item.id);
    setContactTitle(item.title);
    setContactPhone(item.phone);
    setContactDescription(item.description || '');
    setContactCategory(item.category || 'Layanan Publik');
  };

  const handleCancelContactEdit = () => {
    setEditingContactId(null);
    setContactTitle('');
    setContactPhone('');
    setContactDescription('');
    setContactCategory('Layanan Publik');
  };

  const handleSaveContact = (e: FormEvent) => {
    e.preventDefault();
    if (!contactTitle.trim() || !contactPhone.trim()) {
      alert('Mohon isi Judul dan Nomor Telepon.');
      return;
    }

    if (editingContactId) {
      const updated = serviceContacts.map(c => 
        c.id === editingContactId 
          ? { ...c, title: contactTitle.trim(), phone: contactPhone.trim(), description: contactDescription.trim(), category: contactCategory }
          : c
      );
      if (onUpdateServiceContacts) onUpdateServiceContacts(updated);
      alert('Nomor pelayanan berhasil diperbarui!');
    } else {
      const newContact: ServiceContactItem = {
        id: `sc-${Date.now()}`,
        title: contactTitle.trim(),
        phone: contactPhone.trim(),
        description: contactDescription.trim(),
        category: contactCategory
      };
      const updated = [...serviceContacts, newContact];
      if (onUpdateServiceContacts) onUpdateServiceContacts(updated);
      alert('Nomor pelayanan baru berhasil ditambahkan!');
    }

    handleCancelContactEdit();
  };

  const handleDeleteContact = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus nomor pelayanan ini?')) {
      const updated = serviceContacts.filter(c => c.id !== id);
      if (onUpdateServiceContacts) onUpdateServiceContacts(updated);
    }
  };

  const handleResetContacts = () => {
    if (confirm('Apakah Anda yakin ingin mengembalikan daftar nomor pelayanan ke default awal?')) {
      if (onUpdateServiceContacts) onUpdateServiceContacts(DEFAULT_SERVICE_CONTACTS);
    }
  };

  const handleSaveWa = (e: FormEvent) => {
    e.preventDefault();
    if (onUpdatePublicWhatsapp) {
      onUpdatePublicWhatsapp(waInput.trim());
    }
    setIsEditingWa(false);
    alert('Nomor HP WhatsApp Layanan Publik berhasil disimpan!');
  };

  const handleDeleteWa = () => {
    if (confirm('Apakah Anda yakin ingin menghapus nomor HP WhatsApp Layanan Publik?')) {
      if (onUpdatePublicWhatsapp) {
        onUpdatePublicWhatsapp('');
      }
      setWaInput('');
      setIsEditingWa(false);
      alert('Nomor HP WhatsApp Layanan Publik telah dihapus.');
    }
  };


  // Rejection notes state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [adminNotes, setAdminNotes] = useState('');

  // News creation state
  const [newNewsTitle, setNewNewsTitle] = useState('');
  const [newNewsContent, setNewNewsContent] = useState('');
  const [newNewsCat, setNewNewsCat] = useState<'Berita' | 'Kegiatan' | 'Pengumuman'>('Berita');
  const [newNewsImg, setNewNewsImg] = useState('');

  // News edit state
  const [editingNewsItem, setEditingNewsItem] = useState<NewsItem | null>(null);
  const [editNewsTitle, setEditNewsTitle] = useState('');
  const [editNewsCat, setEditNewsCat] = useState<'Berita' | 'Kegiatan' | 'Pengumuman'>('Berita');
  const [editNewsContent, setEditNewsContent] = useState('');
  const [editNewsImg, setEditNewsImg] = useState('');

  // Gallery photo creation state
  const [newGalTitle, setNewGalTitle] = useState('');
  const [newGalCat, setNewGalCat] = useState<'Kegiatan' | 'Fasilitas' | 'Program' | 'Pengumuman'>('Kegiatan');
  const [newGalImg, setNewGalImg] = useState('');

  // UMKM creation state
  const [newUmkmName, setNewUmkmName] = useState('');
  const [newUmkmOwner, setNewUmkmOwner] = useState('');
  const [newUmkmCat, setNewUmkmCat] = useState<'Kuliner' | 'Kerajinan' | 'Jasa' | 'Perdagangan' | 'Pertanian'>('Kuliner');
  const [newUmkmDesc, setNewUmkmDesc] = useState('');
  const [newUmkmContact, setNewUmkmContact] = useState('');
  const [newUmkmAddress, setNewUmkmAddress] = useState('');
  const [newUmkmImg, setNewUmkmImg] = useState('');

  // UMKM edit state
  const [editingUmkmItem, setEditingUmkmItem] = useState<UMKMItem | null>(null);
  const [editUmkmName, setEditUmkmName] = useState('');
  const [editUmkmOwner, setEditUmkmOwner] = useState('');
  const [editUmkmCat, setEditUmkmCat] = useState<'Kuliner' | 'Kerajinan' | 'Jasa' | 'Perdagangan' | 'Pertanian'>('Kuliner');
  const [editUmkmDesc, setEditUmkmDesc] = useState('');
  const [editUmkmContact, setEditUmkmContact] = useState('');
  const [editUmkmAddress, setEditUmkmAddress] = useState('');
  const [editUmkmImg, setEditUmkmImg] = useState('');

  // Publication creation state
  const [pubTitle, setPubTitle] = useState('');
  const [pubCategory, setPubCategory] = useState('Laporan & Transparansi');
  const [pubDescription, setPubDescription] = useState('');
  const [pubFile, setPubFile] = useState<File | null>(null);

  // Publication edit state
  const [editingPubId, setEditingPubId] = useState<string | null>(null);
  const [editPubTitle, setEditPubTitle] = useState('');
  const [editPubDescription, setEditPubDescription] = useState('');

  // Helper for image upload with max size limit (e.g. 300KB). Uploads to
  // Supabase Storage (bucket taroada-public) and hands back the public URL.
  const handleImageUploadWithLimit = async (
    file: File,
    maxSizeKb: number,
    folder: string,
    onSuccess: (url: string) => void
  ) => {
    if (!file) return;
    const maxBytes = maxSizeKb * 1024;
    if (file.size > maxBytes) {
      alert(`Ukuran file foto (${(file.size / 1024).toFixed(1)} KB) melebihi batas maksimal ${maxSizeKb} KB!\nMohon pilih atau kompres foto hingga di bawah ${maxSizeKb} KB.`);
      return;
    }
    try {
      const url = await uploadPublicFile(file, folder);
      onSuccess(url);
    } catch (err: any) {
      alert(err?.message || 'Gagal mengunggah foto ke penyimpanan.');
    }
  };

  // Handle Publication Submit (Max 2 MB)
  const handlePubSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!pubTitle || !pubDescription) {
      alert('Mohon lengkapi Judul dan Deskripsi publikasi.');
      return;
    }
    if (!pubFile) {
      alert('Mohon pilih file PDF publikasi untuk diunggah.');
      return;
    }
    const MAX_SIZE = 2 * 1024 * 1024; // 2 MB
    if (pubFile.size > MAX_SIZE) {
      alert(`Ukuran file PDF (${(pubFile.size / (1024 * 1024)).toFixed(2)} MB) melebihi batas maksimal 2 MB!\nMohon pilih atau kompres file PDF agar berukuran di bawah 2 MB.`);
      return;
    }

    try {
      const pdfUrl = await uploadPublicFile(pubFile, 'publications');
      if (onAddPublication) {
        const now = new Date();
        const dateStr = now.toISOString().split('T')[0];
        const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
        const formattedDate = `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;

        const sizeMb = (pubFile.size / (1024 * 1024)).toFixed(1);
        const sizeDisplay = Number(sizeMb) > 0 ? `${sizeMb} MB` : `${Math.round(pubFile.size / 1024)} KB`;

        const item: PublicationItem = {
          id: `pub-${Date.now()}`,
          title: pubTitle,
          category: pubCategory,
          size: sizeDisplay,
          date: dateStr,
          formattedDate: formattedDate,
          downloads: 0,
          pdfUrl,
          filename: pubFile.name,
          description: pubDescription
        };

        onAddPublication(item);
        alert('Publikasi berhasil diunggah!');
        setPubTitle('');
        setPubDescription('');
        setPubFile(null);
      }
    } catch (err: any) {
      alert(err?.message || 'Gagal mengunggah file publikasi.');
    }
  };

  // Edit Publication handlers
  const handleStartEditPub = (pub: PublicationItem) => {
    setEditingPubId(pub.id);
    setEditPubTitle(pub.title);
    setEditPubDescription(pub.description);
  };

  const handleSaveEditPub = (id: string) => {
    if (!editPubTitle || !editPubDescription) {
      alert('Judul dan Deskripsi tidak boleh kosong.');
      return;
    }
    if (onEditPublication) {
      onEditPublication(id, editPubTitle, editPubDescription);
      alert('Judul dan Deskripsi publikasi berhasil diperbarui!');
      setEditingPubId(null);
    }
  };

  // Handle Delete Publication
  const handleTakedownPub = (id: string, title: string) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus publikasi "${title}"?`)) {
      if (onTakedownPublication) {
        onTakedownPublication(id);
        alert('Publikasi berhasil dihapus.');
      }
    }
  };

  // Handle Gallery Photo Submission
  const handleGallerySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newGalTitle.trim()) {
      alert('Mohon isi Judul Foto Galeri.');
      return;
    }
    if (!newGalImg) {
      alert('Mohon unggah file foto galeri (Maksimal 300KB).');
      return;
    }

    const item: GalleryItem = {
      id: `gal-${Date.now()}`,
      title: newGalTitle,
      category: newGalCat,
      image: newGalImg,
      description: newGalTitle,
      date: new Date().toISOString().split('T')[0]
    };

    if (onAddGallery) {
      onAddGallery(item);
      alert('Foto galeri berhasil ditambahkan!');
      setNewGalTitle('');
      setNewGalImg('');
    }
  };

  // Handle News Submission
  const handleNewsSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newNewsTitle || !newNewsContent) {
      alert('Mohon isi judul dan isi berita.');
      return;
    }
    if (!newNewsImg) {
      alert('Mohon unggah foto sampul berita (Maksimal 300KB).');
      return;
    }

    const item: NewsItem = {
      id: `news-${Date.now()}`,
      title: newNewsTitle,
      content: newNewsContent,
      category: newNewsCat,
      date: new Date().toISOString().split('T')[0],
      image: newNewsImg,
      views: 1
    };

    onAddNews(item);
    alert('Berita resmi berhasil diterbitkan!');
    setNewNewsTitle('');
    setNewNewsContent('');
    setNewNewsImg('');
  };

  // Handle Edit News Modal Save
  const handleStartEditNews = (item: NewsItem) => {
    setEditingNewsItem(item);
    setEditNewsTitle(item.title);
    setEditNewsCat(item.category);
    setEditNewsContent(item.content);
    setEditNewsImg(item.image);
  };

  const handleSaveEditNews = () => {
    if (!editingNewsItem) return;
    if (!editNewsTitle || !editNewsContent) {
      alert('Judul dan Isi berita tidak boleh kosong.');
      return;
    }
    if (onEditNews) {
      onEditNews(editingNewsItem.id, {
        title: editNewsTitle,
        category: editNewsCat,
        content: editNewsContent,
        image: editNewsImg
      });
      alert('Berita berhasil diperbarui!');
      setEditingNewsItem(null);
    }
  };

  // Handle UMKM Submission
  const handleUmkmSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newUmkmName || !newUmkmOwner || !newUmkmContact) {
      alert('Mohon isi Nama Toko, Nama Pemilik, dan Kontak WhatsApp.');
      return;
    }
    if (!newUmkmImg) {
      alert('Mohon unggah foto produk UMKM (Maksimal 300KB).');
      return;
    }

    const item: UMKMItem = {
      id: `umkm-${Date.now()}`,
      name: newUmkmName,
      owner: newUmkmOwner,
      category: newUmkmCat,
      description: newUmkmDesc,
      contact: newUmkmContact.replace(/\D/g, ''),
      address: newUmkmAddress,
      image: newUmkmImg
    };

    onAddUmkm(item);
    alert('UMKM lokal berhasil terdaftar!');
    setNewUmkmName('');
    setNewUmkmOwner('');
    setNewUmkmDesc('');
    setNewUmkmContact('');
    setNewUmkmAddress('');
    setNewUmkmImg('');
  };

  // Handle Edit UMKM Modal Save
  const handleStartEditUmkm = (item: UMKMItem) => {
    setEditingUmkmItem(item);
    setEditUmkmName(item.name);
    setEditUmkmOwner(item.owner);
    setEditUmkmCat(item.category);
    setEditUmkmDesc(item.description);
    setEditUmkmContact(item.contact);
    setEditUmkmAddress(item.address);
    setEditUmkmImg(item.image);
  };

  const handleSaveEditUmkm = () => {
    if (!editingUmkmItem) return;
    if (!editUmkmName || !editUmkmOwner || !editUmkmContact) {
      alert('Nama Usaha, Pemilik, dan Kontak tidak boleh kosong.');
      return;
    }
    if (onEditUmkm) {
      onEditUmkm(editingUmkmItem.id, {
        name: editUmkmName,
        owner: editUmkmOwner,
        category: editUmkmCat,
        description: editUmkmDesc,
        contact: editUmkmContact.replace(/\D/g, ''),
        address: editUmkmAddress,
        image: editUmkmImg
      });
      alert('Data UMKM berhasil diperbarui!');
      setEditingUmkmItem(null);
    }
  };

  // Handle Infografis Image Upload (Max 200 KB)
  const handleInfografisUpload = async (id: string, file: File) => {
    if (!file) return;
    const maxSizeInBytes = 200 * 1024; // 200 KB
    if (file.size > maxSizeInBytes) {
      alert(`Ukuran file (${(file.size / 1024).toFixed(1)} KB) melebihi batas maksimal 200 KB!\nMohon pilih atau kompres file gambar hingga di bawah 200 KB.`);
      return;
    }
    try {
      const url = await uploadPublicFile(file, 'infografis');
      if (onUpdateInfografis) {
        onUpdateInfografis(id, url);
        alert('Gambar Infografis berhasil diperbarui!');
      }
    } catch (err: any) {
      alert(err?.message || 'Gagal mengunggah gambar infografis.');
    }
  };

  return (
    <div className="py-8 bg-slate-50 min-h-[600px]" id="admin-dashboard-root">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Grid: Left Sidebar Tabs + Right Panel Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left Column: Admin Sidebar Menu */}
          <div className="lg:col-span-3">
            <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-2xs space-y-1.5 sticky top-24">
              <div className="px-3.5 py-3 border-b border-gray-100 mb-2">
                <h3 className="font-black text-gov-blue-900 text-xs uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-500" />
                  <span>Menu Kelola Admin</span>
                </h3>
              </div>

              {[
                { id: 'profil', label: 'Edit Konten Profil', icon: Landmark },
                { id: 'berita', label: 'Kelola Berita', icon: Newspaper },
                { id: 'galeri', label: 'Kelola Galeri Foto', icon: Image },
                { id: 'umkm', label: 'Kelola Direktori UMKM', icon: Store },
                { id: 'infografis', label: 'Kelola Infografis', icon: Info },
                { id: 'publikasi', label: 'Kelola Publikasi', icon: BookOpen },
                { id: 'ppid', label: 'Kelola PPID', icon: FileText },
                { id: 'statistik', label: 'Kelola Data Statistik', icon: BarChart3 },
                { id: 'pengaduan', label: 'Lacak Status Pengaduan', icon: MessageSquareText },
                { id: 'kontak', label: 'Kelola Nomor Pelayanan', icon: PhoneCall }
              ].map((tab) => {
                const IconComp = tab.icon;
                const isActive = activeAdminTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveAdminTab(tab.id as any)}
                    className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-gov-blue-900 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-slate-100 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <IconComp className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-400' : 'text-gray-400'}`} />
                      <span className="truncate">{tab.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Panel Content */}
          <div className="lg:col-span-9 space-y-6">

            {/* ==================== PANEL: EDIT KONTEN PROFIL ==================== */}
            {activeAdminTab === 'profil' && (
              <div className="space-y-6" id="panel-edit-profil">
                {/* Header Card */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-2xs space-y-6">
                  <div className="border-b border-gray-100 pb-5 flex items-center justify-between flex-wrap gap-4">
                    <div>
                      <div className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-950 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full border border-amber-300/60 mb-1.5">
                        <Landmark className="w-3.5 h-3.5 text-amber-600" />
                        <span>KONTEN PROFIL KELURAHAN</span>
                      </div>
                      <h3 className="font-black text-gov-blue-950 text-xl sm:text-2xl flex items-center gap-2">
                        Edit Isian Paragraf Profil
                      </h3>
                      <p className="text-xs text-gray-500 font-medium mt-1">
                        Kelola narasi teks, kondisi geografis wilayah, asal-usul & sejarah, etimologi filosofi aksara Lontara, serta visi dan misi.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={handleResetProfile}
                        className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 border border-slate-200"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                        <span>Reset Default</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveProfile}
                        className="px-5 py-2.5 bg-gov-blue-800 hover:bg-gov-blue-900 text-white font-extrabold text-xs rounded-xl shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center gap-2"
                      >
                        <Save className="w-4 h-4 text-amber-400" />
                        <span>Simpan Perubahan Profil</span>
                      </button>
                    </div>
                  </div>

                  {/* Success Alert Banner */}
                  {isProfileSavedSuccess && (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 text-emerald-800 text-xs font-bold animate-fadeIn">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      <span>Perubahan isian konten profil berhasil disimpan dan diterapkan pada halaman publik!</span>
                    </div>
                  )}

                  {/* Subtabs for Wilayah, Sejarah, Visi & Misi */}
                  <div className="flex items-center gap-2 border-b border-gray-200 pb-1 overflow-x-auto">
                    {[
                      { id: 'wilayah', label: '1. Profil Wilayah & Geografis', icon: Compass },
                      { id: 'sejarah', label: '2. Sejarah & Filosofi Lontara', icon: History },
                      { id: 'visimisi', label: '3. Visi & Misi Kelurahan', icon: Flag }
                    ].map(sub => {
                      const SubIcon = sub.icon;
                      const isSubActive = profileSubTab === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => setProfileSubTab(sub.id as any)}
                          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                            isSubActive
                              ? 'bg-gov-blue-900 text-white shadow-xs'
                              : 'text-gray-600 hover:bg-slate-100'
                          }`}
                        >
                          <SubIcon className={`w-4 h-4 ${isSubActive ? 'text-amber-400' : 'text-gray-400'}`} />
                          <span>{sub.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* SUBSECTION 1: PROFIL WILAYAH */}
                  {profileSubTab === 'wilayah' && (
                    <div className="space-y-6 animate-fadeIn">
                      <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4">
                        <h4 className="text-sm font-black text-gov-blue-950 uppercase tracking-wide flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-gov-blue-700" />
                          <span>Narasi Paragraf Wilayah & Geografis</span>
                        </h4>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-700">Judul Bagian Wilayah</label>
                          <input
                            type="text"
                            value={profileFormData.wilayah.title}
                            onChange={(e) => setProfileFormData(prev => ({
                              ...prev,
                              wilayah: { ...prev.wilayah, title: e.target.value }
                            }))}
                            className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-900 focus:ring-2 focus:ring-gov-blue-500 outline-none"
                            placeholder="Kondisi Geografis Umum"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-700">Paragraf 1 (Pengantar Wilayah & Posisi Strategis)</label>
                          <textarea
                            rows={4}
                            value={profileFormData.wilayah.paragraf1}
                            onChange={(e) => setProfileFormData(prev => ({
                              ...prev,
                              wilayah: { ...prev.wilayah, paragraf1: e.target.value }
                            }))}
                            className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-medium text-gray-900 focus:ring-2 focus:ring-gov-blue-500 outline-none leading-relaxed"
                            placeholder="Tuliskan paragraf pertama deskripsi wilayah..."
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-700">Paragraf 2 (Luas Wilayah, Topografi & Aksesibilitas)</label>
                          <textarea
                            rows={4}
                            value={profileFormData.wilayah.paragraf2}
                            onChange={(e) => setProfileFormData(prev => ({
                              ...prev,
                              wilayah: { ...prev.wilayah, paragraf2: e.target.value }
                            }))}
                            className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-medium text-gray-900 focus:ring-2 focus:ring-gov-blue-500 outline-none leading-relaxed"
                            placeholder="Tuliskan paragraf kedua deskripsi wilayah..."
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-700">Luas Wilayah</label>
                            <input
                              type="text"
                              value={profileFormData.wilayah.luasWilayah}
                              onChange={(e) => setProfileFormData(prev => ({
                                ...prev,
                                wilayah: { ...prev.wilayah, luasWilayah: e.target.value }
                              }))}
                              className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-900 focus:ring-2 focus:ring-gov-blue-500 outline-none"
                              placeholder="706 km²"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-700">Ketinggian Tempat (dpl)</label>
                            <input
                              type="text"
                              value={profileFormData.wilayah.ketinggian}
                              onChange={(e) => setProfileFormData(prev => ({
                                ...prev,
                                wilayah: { ...prev.wilayah, ketinggian: e.target.value }
                              }))}
                              className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-900 focus:ring-2 focus:ring-gov-blue-500 outline-none"
                              placeholder="15-20 meter dpl"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Batas-Batas Wilayah */}
                      <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4">
                        <h4 className="text-sm font-black text-gov-blue-950 uppercase tracking-wide flex items-center gap-2">
                          <Compass className="w-4 h-4 text-amber-600" />
                          <span>Batas-Batas Wilayah Administratif</span>
                        </h4>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-700">Batas Sebelah Utara</label>
                            <input
                              type="text"
                              value={profileFormData.wilayah.batasUtara}
                              onChange={(e) => setProfileFormData(prev => ({
                                ...prev,
                                wilayah: { ...prev.wilayah, batasUtara: e.target.value }
                              }))}
                              className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-medium text-gray-900 focus:ring-2 focus:ring-gov-blue-500 outline-none"
                              placeholder="Kelurahan Adatongeng"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-700">Batas Sebelah Selatan</label>
                            <input
                              type="text"
                              value={profileFormData.wilayah.batasSelatan}
                              onChange={(e) => setProfileFormData(prev => ({
                                ...prev,
                                wilayah: { ...prev.wilayah, batasSelatan: e.target.value }
                              }))}
                              className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-medium text-gray-900 focus:ring-2 focus:ring-gov-blue-500 outline-none"
                              placeholder="Kelurahan Bontoa"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-700">Batas Sebelah Barat</label>
                            <input
                              type="text"
                              value={profileFormData.wilayah.batasBarat}
                              onChange={(e) => setProfileFormData(prev => ({
                                ...prev,
                                wilayah: { ...prev.wilayah, batasBarat: e.target.value }
                              }))}
                              className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-medium text-gray-900 focus:ring-2 focus:ring-gov-blue-500 outline-none"
                              placeholder="Kelurahan Pallantikang"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-700">Batas Sebelah Timur</label>
                            <input
                              type="text"
                              value={profileFormData.wilayah.batasTimur}
                              onChange={(e) => setProfileFormData(prev => ({
                                ...prev,
                                wilayah: { ...prev.wilayah, batasTimur: e.target.value }
                              }))}
                              className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-medium text-gray-900 focus:ring-2 focus:ring-gov-blue-500 outline-none"
                              placeholder="Desa Bonto Matene"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SUBSECTION 2: SEJARAH & FILOSOFI LONTARA */}
                  {profileSubTab === 'sejarah' && (
                    <div className="space-y-6 animate-fadeIn">
                      {/* Judul & Header Sejarah */}
                      <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4">
                        <h4 className="text-sm font-black text-gov-blue-950 uppercase tracking-wide flex items-center gap-2">
                          <History className="w-4 h-4 text-gov-blue-700" />
                          <span>Judul & Subjudul Sejarah Kelurahan</span>
                        </h4>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-700">Judul Utama</label>
                            <input
                              type="text"
                              value={profileFormData.sejarah.title}
                              onChange={(e) => setProfileFormData(prev => ({
                                ...prev,
                                sejarah: { ...prev.sejarah, title: e.target.value }
                              }))}
                              className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-900 focus:ring-2 focus:ring-gov-blue-500 outline-none"
                              placeholder="Asal-Usul & Sejarah Taroada"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-700">Subjudul / Keterangan</label>
                            <input
                              type="text"
                              value={profileFormData.sejarah.subtitle}
                              onChange={(e) => setProfileFormData(prev => ({
                                ...prev,
                                sejarah: { ...prev.sejarah, subtitle: e.target.value }
                              }))}
                              className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-medium text-gray-900 focus:ring-2 focus:ring-gov-blue-500 outline-none"
                              placeholder="Catatan Sejarah Lokal Kecamatan Turikale"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Etimologi & Filosofi Aksara Lontara Section */}
                      <div className="bg-amber-50/60 p-5 sm:p-6 rounded-2xl border-2 border-amber-200/80 space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-black text-amber-950 uppercase tracking-wide flex items-center gap-2">
                            <ScrollText className="w-4 h-4 text-amber-600" />
                            <span>Etimologi & Filosofi Aksara Lontara Taroada (ᨈᨑᨚᨕᨉ)</span>
                          </h4>
                          <span className="text-[10px] font-black uppercase tracking-wider bg-amber-200/70 text-amber-900 px-2.5 py-1 rounded-md">
                            Aksara Lontara
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-amber-950">Judul Makna Filosofis</label>
                          <input
                            type="text"
                            value={profileFormData.sejarah.filosofiHeading}
                            onChange={(e) => setProfileFormData(prev => ({
                              ...prev,
                              sejarah: { ...prev.sejarah, filosofiHeading: e.target.value }
                            }))}
                            className="w-full px-4 py-2.5 bg-white border border-amber-200 rounded-xl text-xs font-bold text-gray-900 focus:ring-2 focus:ring-amber-500 outline-none"
                            placeholder='Makna Filosofis: "Satu Kata, Satu Perbuatan"'
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-amber-950">Pengantar Etimologi Bahasa Bugis-Makassar</label>
                          <textarea
                            rows={3}
                            value={profileFormData.sejarah.filosofiIntro}
                            onChange={(e) => setProfileFormData(prev => ({
                              ...prev,
                              sejarah: { ...prev.sejarah, filosofiIntro: e.target.value }
                            }))}
                            className="w-full px-4 py-2.5 bg-white border border-amber-200 rounded-xl text-xs font-medium text-gray-900 focus:ring-2 focus:ring-amber-500 outline-none leading-relaxed"
                            placeholder="Tuliskan pengantar etimologi bahasa Bugis-Makassar..."
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5 bg-white p-3.5 rounded-xl border border-amber-200">
                            <label className="text-xs font-black text-gov-blue-900 flex items-center gap-1.5">
                              <span className="bg-amber-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">1</span>
                              Makna Kata "Taro" (ᨈᨑᨚ)
                            </label>
                            <textarea
                              rows={2}
                              value={profileFormData.sejarah.taroMeaning}
                              onChange={(e) => setProfileFormData(prev => ({
                                ...prev,
                                sejarah: { ...prev.sejarah, taroMeaning: e.target.value }
                              }))}
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-gray-900 focus:ring-2 focus:ring-amber-500 outline-none"
                              placeholder="Menaruh, menempatkan, atau menegakkan komitmen..."
                            />
                          </div>

                          <div className="space-y-1.5 bg-white p-3.5 rounded-xl border border-amber-200">
                            <label className="text-xs font-black text-gov-blue-900 flex items-center gap-1.5">
                              <span className="bg-amber-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">2</span>
                              Makna Kata "Ada" (ᨕᨉ)
                            </label>
                            <textarea
                              rows={2}
                              value={profileFormData.sejarah.adaMeaning}
                              onChange={(e) => setProfileFormData(prev => ({
                                ...prev,
                                sejarah: { ...prev.sejarah, adaMeaning: e.target.value }
                              }))}
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-gray-900 focus:ring-2 focus:ring-amber-500 outline-none"
                              placeholder="Ucapan, perkataan, atau janji/tutur kata yang suci..."
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-amber-950">Kotak Highlight Filosofi ("Satu Kata, Satu Perbuatan")</label>
                          <textarea
                            rows={3}
                            value={profileFormData.sejarah.filosofiHighlight}
                            onChange={(e) => setProfileFormData(prev => ({
                              ...prev,
                              sejarah: { ...prev.sejarah, filosofiHighlight: e.target.value }
                            }))}
                            className="w-full px-4 py-2.5 bg-white border border-amber-200 rounded-xl text-xs font-medium text-gray-900 focus:ring-2 focus:ring-amber-500 outline-none leading-relaxed"
                            placeholder="Secara filosofis, Taroada bermakna..."
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-amber-950">Kalimat Penutup Makna Filosofis</label>
                          <input
                            type="text"
                            value={profileFormData.sejarah.filosofiClosing}
                            onChange={(e) => setProfileFormData(prev => ({
                              ...prev,
                              sejarah: { ...prev.sejarah, filosofiClosing: e.target.value }
                            }))}
                            className="w-full px-4 py-2.5 bg-white border border-amber-200 rounded-xl text-xs font-medium text-gray-900 focus:ring-2 focus:ring-amber-500 outline-none"
                            placeholder="Prinsip ini menjadi pedoman utama pelayanan publik..."
                          />
                        </div>
                      </div>

                      {/* Paragraf Sosiologis & Pemekaran */}
                      <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4">
                        <h4 className="text-sm font-black text-gov-blue-950 uppercase tracking-wide">
                          Paragraf Karakter Sosiologis & Pemekaran 1995
                        </h4>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-700">Paragraf Karakter Sosiologis (Siri’ na Pesse & Keguyuban Warga)</label>
                          <textarea
                            rows={4}
                            value={profileFormData.sejarah.paragrafSosiologis}
                            onChange={(e) => setProfileFormData(prev => ({
                              ...prev,
                              sejarah: { ...prev.sejarah, paragrafSosiologis: e.target.value }
                            }))}
                            className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-medium text-gray-900 focus:ring-2 focus:ring-gov-blue-500 outline-none leading-relaxed"
                            placeholder="Nama ini mencerminkan karakter sosiologis para pendahulu..."
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-700">Paragraf Pembentukan Administratif & Pemekaran Wilayah</label>
                          <textarea
                            rows={4}
                            value={profileFormData.sejarah.paragrafPemekaran}
                            onChange={(e) => setProfileFormData(prev => ({
                              ...prev,
                              sejarah: { ...prev.sejarah, paragrafPemekaran: e.target.value }
                            }))}
                            className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-medium text-gray-900 focus:ring-2 focus:ring-gov-blue-500 outline-none leading-relaxed"
                            placeholder="Secara administratif, Kelurahan Taroada terbentuk pada tahun 1995..."
                          />
                        </div>
                      </div>

                      {/* Lini Masa Sejarah (Milestones) */}
                      <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-black text-gov-blue-950 uppercase tracking-wide flex items-center gap-2">
                            <History className="w-4 h-4 text-gov-blue-700" />
                            <span>Lini Masa Sejarah Kelurahan ({profileFormData.sejarah.milestones?.length || 0})</span>
                          </h4>
                        </div>

                        <div className="space-y-3">
                          {profileFormData.sejarah.milestones && profileFormData.sejarah.milestones.map((ms, idx) => (
                            <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                              <div className="space-y-1 flex-1">
                                <input
                                  type="text"
                                  value={ms.year}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setProfileFormData(prev => ({
                                      ...prev,
                                      sejarah: {
                                        ...prev.sejarah,
                                        milestones: prev.sejarah.milestones.map((m, i) => i === idx ? { ...m, year: val } : m)
                                      }
                                    }));
                                  }}
                                  className="font-extrabold text-xs text-gov-blue-900 border-b border-gray-200 focus:border-gov-blue-500 outline-none px-1 py-0.5"
                                  placeholder="Misal: Tahun 1995"
                                />
                                <textarea
                                  rows={2}
                                  value={ms.desc}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setProfileFormData(prev => ({
                                      ...prev,
                                      sejarah: {
                                        ...prev.sejarah,
                                        milestones: prev.sejarah.milestones.map((m, i) => i === idx ? { ...m, desc: val } : m)
                                      }
                                    }));
                                  }}
                                  className="w-full text-xs text-gray-600 bg-slate-50 border border-gray-100 rounded-lg p-2 focus:ring-1 focus:ring-gov-blue-500 outline-none leading-relaxed mt-1"
                                  placeholder="Deskripsi peristiwa sejarah..."
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeleteMilestone(idx)}
                                className="p-2 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors shrink-0 cursor-pointer self-end sm:self-center"
                                title="Hapus Butir Sejarah"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>

                        {/* Add Milestone Form */}
                        <div className="bg-gov-blue-50/70 p-4 rounded-xl border border-gov-blue-200/80 space-y-3">
                          <span className="text-xs font-extrabold text-gov-blue-950 block">Tambah Lini Masa Sejarah Baru</span>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <input
                                type="text"
                                value={newMilestoneYear}
                                onChange={(e) => setNewMilestoneYear(e.target.value)}
                                placeholder="Tahun (e.g. Tahun 2026)"
                                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs font-bold text-gray-900 outline-none focus:ring-2 focus:ring-gov-blue-500"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <input
                                type="text"
                                value={newMilestoneDesc}
                                onChange={(e) => setNewMilestoneDesc(e.target.value)}
                                placeholder="Keterangan peristiwa sejarah..."
                                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs font-medium text-gray-900 outline-none focus:ring-2 focus:ring-gov-blue-500"
                              />
                            </div>
                          </div>
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={handleAddMilestone}
                              className="px-4 py-2 bg-gov-blue-900 text-white text-xs font-bold rounded-lg hover:bg-gov-blue-950 transition-colors flex items-center gap-1.5 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" /> Tambah Lini Masa
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SUBSECTION 3: VISI & MISI */}
                  {profileSubTab === 'visimisi' && (
                    <div className="space-y-6 animate-fadeIn">
                      {/* Visi Section */}
                      <div className="bg-linear-to-br from-gov-blue-900 to-gov-blue-950 text-white p-5 sm:p-7 rounded-2xl shadow-sm space-y-4">
                        <div className="flex items-center gap-2">
                          <Flag className="w-4 h-4 text-amber-400" />
                          <h4 className="text-sm font-black uppercase tracking-wider text-amber-300">
                            Isian Visi Utama Kelurahan
                          </h4>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gov-blue-100">Teks Pernyataan Visi</label>
                          <textarea
                            rows={3}
                            value={profileFormData.visimisi.visiText}
                            onChange={(e) => setProfileFormData(prev => ({
                              ...prev,
                              visimisi: { ...prev.visimisi, visiText: e.target.value }
                            }))}
                            className="w-full px-4 py-3 bg-white text-gov-blue-950 border border-amber-300 rounded-xl text-xs sm:text-sm font-black focus:ring-2 focus:ring-amber-400 outline-none leading-relaxed"
                            placeholder='"WUJUDKAN KELURAHAN TAROADA YANG MAJU, SEJAHTERA, DAN BERKELANJUTAN"'
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gov-blue-100">Tagline / Subtitle Visi</label>
                          <input
                            type="text"
                            value={profileFormData.visimisi.visiSub}
                            onChange={(e) => setProfileFormData(prev => ({
                              ...prev,
                              visimisi: { ...prev.visimisi, visiSub: e.target.value }
                            }))}
                            className="w-full px-4 py-2.5 bg-gov-blue-800/80 text-white border border-gov-blue-700 rounded-xl text-xs font-medium focus:ring-2 focus:ring-amber-400 outline-none"
                            placeholder="— Menjadi pilar tata kelola pemerintahan kelurahan digital terbaik di Kabupaten Maros."
                          />
                        </div>
                      </div>

                      {/* Misi Section */}
                      <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-black text-gov-blue-950 uppercase tracking-wide flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-gov-blue-700" />
                            <span>Butir-Butir Misi Kelurahan ({profileFormData.visimisi.misiList?.length || 0})</span>
                          </h4>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-700">Judul Bagian Misi</label>
                          <input
                            type="text"
                            value={profileFormData.visimisi.misiTitle}
                            onChange={(e) => setProfileFormData(prev => ({
                              ...prev,
                              visimisi: { ...prev.visimisi, misiTitle: e.target.value }
                            }))}
                            className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-900 focus:ring-2 focus:ring-gov-blue-500 outline-none"
                            placeholder="Misi Kelurahan Taroada:"
                          />
                        </div>

                        {/* Misi Items List */}
                        <div className="space-y-3">
                          {profileFormData.visimisi.misiList && profileFormData.visimisi.misiList.map((m, idx) => (
                            <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start gap-3">
                              <input
                                type="text"
                                value={m.num}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setProfileFormData(prev => ({
                                    ...prev,
                                    visimisi: {
                                      ...prev.visimisi,
                                      misiList: prev.visimisi.misiList.map((item, i) => i === idx ? { ...item, num: val } : item)
                                    }
                                  }));
                                }}
                                className="w-12 text-center py-2 font-black text-xs bg-gov-blue-50 text-gov-blue-800 rounded-lg border border-gov-blue-200 outline-none focus:ring-1 focus:ring-gov-blue-500 shrink-0"
                                placeholder="01"
                              />
                              <div className="space-y-2 flex-1 w-full">
                                <input
                                  type="text"
                                  value={m.title}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setProfileFormData(prev => ({
                                      ...prev,
                                      visimisi: {
                                        ...prev.visimisi,
                                        misiList: prev.visimisi.misiList.map((item, i) => i === idx ? { ...item, title: val } : item)
                                      }
                                    }));
                                  }}
                                  className="w-full font-bold text-xs text-gray-900 border-b border-gray-200 focus:border-gov-blue-500 outline-none px-1 py-1"
                                  placeholder="Judul Misi (e.g. Pemerintahan Berintegritas & Digital)"
                                />
                                <textarea
                                  rows={2}
                                  value={m.desc}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setProfileFormData(prev => ({
                                      ...prev,
                                      visimisi: {
                                        ...prev.visimisi,
                                        misiList: prev.visimisi.misiList.map((item, i) => i === idx ? { ...item, desc: val } : item)
                                      }
                                    }));
                                  }}
                                  className="w-full text-xs text-gray-600 bg-slate-50 border border-gray-100 rounded-lg p-2 focus:ring-1 focus:ring-gov-blue-500 outline-none leading-relaxed"
                                  placeholder="Uraian penjelasan butir misi..."
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeleteMisi(idx)}
                                className="p-2 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors shrink-0 cursor-pointer self-end sm:self-start mt-1"
                                title="Hapus Butir Misi"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>

                        {/* Add Misi Form */}
                        <div className="bg-amber-50/70 p-4 rounded-xl border border-amber-200 space-y-3">
                          <span className="text-xs font-extrabold text-amber-950 block">Tambah Butir Misi Baru</span>
                          <div className="space-y-2">
                            <input
                              type="text"
                              value={newMisiTitle}
                              onChange={(e) => setNewMisiTitle(e.target.value)}
                              placeholder="Judul Butir Misi..."
                              className="w-full px-3 py-2 bg-white border border-amber-200 rounded-lg text-xs font-bold text-gray-900 outline-none focus:ring-2 focus:ring-amber-500"
                            />
                            <textarea
                              rows={2}
                              value={newMisiDesc}
                              onChange={(e) => setNewMisiDesc(e.target.value)}
                              placeholder="Deskripsi penjelasan butir misi baru..."
                              className="w-full px-3 py-2 bg-white border border-amber-200 rounded-lg text-xs font-medium text-gray-900 outline-none focus:ring-2 focus:ring-amber-500 leading-relaxed"
                            />
                          </div>
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={handleAddMisi}
                              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-gov-blue-950 text-xs font-black rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
                            >
                              <Plus className="w-3.5 h-3.5" /> Tambah Butir Misi
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Bottom Save Action Bar */}
                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleResetProfile}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 border border-slate-200"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                      <span>Kembalikan Default</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveProfile}
                      className="px-6 py-3 bg-gov-blue-800 hover:bg-gov-blue-900 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center gap-2"
                    >
                      <Save className="w-4 h-4 text-amber-400" />
                      <span>Simpan Seluruh Perubahan Profil</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== PANEL: KELOLA BERITA ==================== */}
            {activeAdminTab === 'berita' && (
              <div className="space-y-8" id="panel-berita">
                {/* Form Card */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-2xs space-y-6">
                  <div className="border-b border-gray-100 pb-4 flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h3 className="font-black text-gray-900 text-xl flex items-center gap-2">
                        <Newspaper className="w-5 h-5 text-gov-blue-800" />
                        Terbitkan Berita Baru
                      </h3>
                      <p className="text-xs text-gray-500 font-medium mt-1">
                        Tulis dan publikasikan berita atau kegiatan terbaru Kelurahan Taroada.
                      </p>
                    </div>
                    <span className="bg-gov-blue-50 text-gov-blue-800 text-xs font-bold px-3 py-1 rounded-full border border-gov-blue-200">
                      Maksimal Foto 300 KB
                    </span>
                  </div>

                  <form onSubmit={handleNewsSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                          Judul Berita *
                        </label>
                        <input
                          type="text"
                          placeholder="Ketik judul berita..."
                          value={newNewsTitle}
                          onChange={(e) => setNewNewsTitle(e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border border-gray-200 rounded-2xl text-xs font-medium focus:ring-2 focus:ring-gov-blue-500 focus:bg-white outline-none transition-all"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                          Kategori Berita *
                        </label>
                        <select
                          value={newNewsCat}
                          onChange={(e) => setNewNewsCat(e.target.value as any)}
                          className="w-full px-4 py-3 bg-slate-50 border border-gray-200 rounded-2xl text-xs font-medium focus:ring-2 focus:ring-gov-blue-500 focus:bg-white outline-none transition-all"
                        >
                          <option value="Berita">Berita</option>
                          <option value="Kegiatan">Kegiatan</option>
                          <option value="Pengumuman">Pengumuman</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                        Isi Artikel Berita *
                      </label>
                      <textarea
                        rows={5}
                        placeholder="Tuliskan isi berita secara detail..."
                        value={newNewsContent}
                        onChange={(e) => setNewNewsContent(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-gray-200 rounded-2xl text-xs font-medium focus:ring-2 focus:ring-gov-blue-500 focus:bg-white outline-none transition-all resize-none"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                        Unggah Foto Sampul (Maksimal 300KB) *
                      </label>
                      <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-dashed border-gray-300">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              handleImageUploadWithLimit(file, 300, 'news', (url) => setNewNewsImg(url));
                            }
                          }}
                          className="block w-full text-xs text-slate-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#004e7c] file:text-white hover:file:bg-[#003859] file:cursor-pointer cursor-pointer"
                        />
                        {newNewsImg && (
                          <div className="flex items-center gap-2 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200 shrink-0">
                            <img src={newNewsImg} alt="Sampul Pratinjau" className="w-12 h-10 object-cover rounded-lg border border-gray-200" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
                            <span className="text-xs font-bold text-emerald-700">✓ Siap diunggah</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        className="flex items-center gap-2 px-6 py-3 bg-[#004e7c] hover:bg-[#003d61] text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Terbitkan Berita</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* List Card */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-2xs space-y-6">
                  <h3 className="font-extrabold text-slate-900 text-lg">Daftar Berita Terbit</h3>

                  {newsList.length === 0 ? (
                    <div className="text-center py-12 text-slate-400 text-xs font-medium bg-slate-50 rounded-2xl border border-gray-200">
                      Belum ada berita yang diterbitkan.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {newsList.map((item) => (
                        <div key={item.id} className="p-5 bg-slate-50 rounded-2xl border border-gray-200 flex flex-col sm:flex-row items-start justify-between gap-4">
                          <div className="flex flex-col sm:flex-row gap-4 items-start min-w-0 flex-1">
                            <img src={item.image} alt={item.title} className="w-full sm:w-32 h-24 object-cover rounded-xl bg-slate-100 shrink-0" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
                            <div className="space-y-1.5 min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="bg-[#004e7c]/10 text-[#004e7c] text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase">
                                  {item.category}
                                </span>
                                <span className="text-xs font-semibold text-slate-400">
                                  • {item.date}
                                </span>
                              </div>
                              <h4 className="font-extrabold text-slate-900 text-base line-clamp-1">{item.title}</h4>
                              <p className="text-xs text-slate-600 line-clamp-2">{item.content}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 self-end sm:self-start pt-2 sm:pt-0">
                            <button
                              type="button"
                              onClick={() => handleStartEditNews(item)}
                              className="flex items-center gap-1 px-3 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                            >
                              <FileEdit className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            {onDeleteNews && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (window.confirm(`Hapus berita "${item.title}"?`)) {
                                    onDeleteNews(item.id);
                                  }
                                }}
                                className="flex items-center gap-1 px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Hapus</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Modal Edit Berita */}
                {editingNewsItem && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60" onClick={() => setEditingNewsItem(null)} />
                    <div className="bg-white p-6 rounded-3xl max-w-lg w-full z-10 relative space-y-4 max-h-[90vh] overflow-y-auto">
                      <h4 className="font-extrabold text-gray-900 text-base">Edit Berita</h4>
                      <div className="space-y-3 text-xs">
                        <div>
                          <label className="block font-bold text-gray-500 mb-1">Judul Berita</label>
                          <input
                            type="text"
                            value={editNewsTitle}
                            onChange={(e) => setEditNewsTitle(e.target.value)}
                            className="w-full p-2.5 border border-gray-200 rounded-xl font-medium focus:outline-hidden"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-gray-500 mb-1">Kategori</label>
                          <select
                            value={editNewsCat}
                            onChange={(e) => setEditNewsCat(e.target.value as any)}
                            className="w-full p-2.5 border border-gray-200 rounded-xl font-medium focus:outline-hidden"
                          >
                            <option value="Berita">Berita</option>
                            <option value="Kegiatan">Kegiatan</option>
                            <option value="Pengumuman">Pengumuman</option>
                          </select>
                        </div>
                        <div>
                          <label className="block font-bold text-gray-500 mb-1">Isi Berita</label>
                          <textarea
                            rows={4}
                            value={editNewsContent}
                            onChange={(e) => setEditNewsContent(e.target.value)}
                            className="w-full p-2.5 border border-gray-200 rounded-xl font-medium focus:outline-hidden"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-gray-500 mb-1">Foto Sampul (Maksimal 300KB)</label>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                handleImageUploadWithLimit(file, 300, 'news', (url) => setEditNewsImg(url));
                              }
                            }}
                            className="w-full p-2 border border-gray-200 rounded-xl text-xs file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-gov-blue-50 file:text-gov-blue-700 cursor-pointer"
                          />
                          {editNewsImg && (
                            <img src={editNewsImg} alt="Pratinjau Foto" className="w-20 h-14 object-cover rounded-lg border mt-2" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
                          )}
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setEditingNewsItem(null)}
                          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs rounded-xl cursor-pointer"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveEditNews}
                          className="px-4 py-2 bg-gov-blue-700 hover:bg-gov-blue-800 text-white font-bold text-xs rounded-xl cursor-pointer"
                        >
                          Simpan Berita
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ==================== PANEL: KELOLA GALERI FOTO ==================== */}
            {activeAdminTab === 'galeri' && (
              <div className="space-y-8" id="panel-galeri">
                {/* Form Card */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-2xs space-y-6">
                  <div className="border-b border-gray-100 pb-4 flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h3 className="font-black text-gray-900 text-xl flex items-center gap-2">
                        <Image className="w-5 h-5 text-gov-blue-800" />
                        Tambah Foto Galeri Baru
                      </h3>
                      <p className="text-xs text-gray-500 font-medium mt-1">
                        Unggah foto dokumentasi kegiatan, fasilitas, atau program Kelurahan Taroada.
                      </p>
                    </div>
                    <span className="bg-gov-blue-50 text-gov-blue-800 text-xs font-bold px-3 py-1 rounded-full border border-gov-blue-200">
                      Maksimal Foto 300 KB
                    </span>
                  </div>

                  <form onSubmit={handleGallerySubmit} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                          Judul Foto Galeri *
                        </label>
                        <input
                          type="text"
                          placeholder="Ketik judul foto kegiatan/fasilitas..."
                          value={newGalTitle}
                          onChange={(e) => setNewGalTitle(e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border border-gray-200 rounded-2xl text-xs font-medium focus:ring-2 focus:ring-gov-blue-500 focus:bg-white outline-none transition-all"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                          Kategori Foto *
                        </label>
                        <select
                          value={newGalCat}
                          onChange={(e) => setNewGalCat(e.target.value as any)}
                          className="w-full px-4 py-3 bg-slate-50 border border-gray-200 rounded-2xl text-xs font-medium focus:ring-2 focus:ring-gov-blue-500 focus:bg-white outline-none transition-all"
                        >
                          <option value="Kegiatan">Kegiatan</option>
                          <option value="Fasilitas">Fasilitas</option>
                          <option value="Program">Program</option>
                          <option value="Pengumuman">Pengumuman</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                        Unggah Foto Galeri (Maksimal 300KB) *
                      </label>
                      <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-dashed border-gray-300">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              handleImageUploadWithLimit(file, 300, 'gallery', (url) => setNewGalImg(url));
                            }
                          }}
                          className="block w-full text-xs text-slate-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#004e7c] file:text-white hover:file:bg-[#003859] file:cursor-pointer cursor-pointer"
                        />
                        {newGalImg && (
                          <div className="flex items-center gap-2 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200 shrink-0">
                            <img src={newGalImg} alt="Galeri Pratinjau" className="w-12 h-10 object-cover rounded-lg border border-gray-200" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
                            <span className="text-xs font-bold text-emerald-700">✓ Siap diunggah</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        className="flex items-center gap-2 px-6 py-3 bg-[#004e7c] hover:bg-[#003d61] text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Tambah Foto Galeri</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* List Card */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-2xs space-y-6">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h3 className="font-extrabold text-slate-900 text-lg">Daftar Foto Galeri</h3>
                    <span className="text-xs text-slate-500 font-semibold bg-slate-100 px-3 py-1 rounded-full">
                      {galleryList.length} Foto Terdaftar
                    </span>
                  </div>

                  {galleryList.length === 0 ? (
                    <div className="text-center py-12 text-slate-400 text-xs font-medium bg-slate-50 rounded-2xl border border-gray-200">
                      Belum ada foto galeri terdaftar.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {galleryList.map((gal) => (
                        <div key={gal.id} className="p-4 bg-slate-50 rounded-2xl border border-gray-200 space-y-3 flex flex-col justify-between">
                          <div className="space-y-3">
                            <img src={gal.image} alt={gal.title} className="w-full h-40 object-cover rounded-xl bg-slate-200" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
                            <div>
                              <span className="bg-[#004e7c]/10 text-[#004e7c] text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase inline-block mb-1">
                                {gal.category}
                              </span>
                              <h4 className="font-extrabold text-slate-900 text-sm line-clamp-1">{gal.title}</h4>
                              <p className="text-xs text-slate-400 font-semibold mt-0.5">{gal.date}</p>
                            </div>
                          </div>

                          {onDeleteGallery && (
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Hapus foto galeri "${gal.title}"?`)) {
                                  onDeleteGallery(gal.id);
                                }
                              }}
                              className="w-full flex items-center justify-center gap-1 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Hapus Foto</span>
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ==================== PANEL: KELOLA DIREKTORI UMKM ==================== */}
            {activeAdminTab === 'umkm' && (
              <div className="space-y-8" id="panel-umkm">
                {/* Form Card */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-2xs space-y-6">
                  <div className="border-b border-gray-100 pb-4 flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h3 className="font-black text-gray-900 text-xl flex items-center gap-2">
                        <Store className="w-5 h-5 text-gov-blue-800" />
                        Daftarkan Toko / UMKM Baru
                      </h3>
                      <p className="text-xs text-gray-500 font-medium mt-1">
                        Tambahkan usaha mikro warga ke dalam direktori resmi UMKM Kelurahan Taroada.
                      </p>
                    </div>
                    <span className="bg-gov-blue-50 text-gov-blue-800 text-xs font-bold px-3 py-1 rounded-full border border-gov-blue-200">
                      Maksimal Foto 300 KB
                    </span>
                  </div>

                  <form onSubmit={handleUmkmSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                          Nama Usaha / Merk *
                        </label>
                        <input
                          type="text"
                          placeholder="Contoh: Songkolo Taroada..."
                          value={newUmkmName}
                          onChange={(e) => setNewUmkmName(e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border border-gray-200 rounded-2xl text-xs font-medium focus:ring-2 focus:ring-gov-blue-500 focus:bg-white outline-none transition-all"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                          Nama Pemilik *
                        </label>
                        <input
                          type="text"
                          placeholder="Nama Owner..."
                          value={newUmkmOwner}
                          onChange={(e) => setNewUmkmOwner(e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border border-gray-200 rounded-2xl text-xs font-medium focus:ring-2 focus:ring-gov-blue-500 focus:bg-white outline-none transition-all"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                          Kategori Sektor *
                        </label>
                        <select
                          value={newUmkmCat}
                          onChange={(e) => setNewUmkmCat(e.target.value as any)}
                          className="w-full px-4 py-3 bg-slate-50 border border-gray-200 rounded-2xl text-xs font-medium focus:ring-2 focus:ring-gov-blue-500 focus:bg-white outline-none transition-all"
                        >
                          <option value="Kuliner">Kuliner</option>
                          <option value="Kerajinan">Kerajinan</option>
                          <option value="Jasa">Jasa</option>
                          <option value="Perdagangan">Perdagangan</option>
                          <option value="Pertanian">Pertanian</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                          Kontak WhatsApp *
                        </label>
                        <input
                          type="text"
                          placeholder="Contoh: 08123456789..."
                          value={newUmkmContact}
                          onChange={(e) => setNewUmkmContact(e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border border-gray-200 rounded-2xl text-xs font-medium focus:ring-2 focus:ring-gov-blue-500 focus:bg-white outline-none transition-all"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                          Alamat Lengkap Usaha
                        </label>
                        <input
                          type="text"
                          placeholder="Jl. Poros Maros RT x / RW y..."
                          value={newUmkmAddress}
                          onChange={(e) => setNewUmkmAddress(e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border border-gray-200 rounded-2xl text-xs font-medium focus:ring-2 focus:ring-gov-blue-500 focus:bg-white outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                        Deskripsi Produk & Usaha
                      </label>
                      <textarea
                        rows={3}
                        placeholder="Jelaskan produk atau keunggulan usaha ini..."
                        value={newUmkmDesc}
                        onChange={(e) => setNewUmkmDesc(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-gray-200 rounded-2xl text-xs font-medium focus:ring-2 focus:ring-gov-blue-500 focus:bg-white outline-none transition-all resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                        Unggah Foto Produk (Maksimal 300KB) *
                      </label>
                      <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-dashed border-gray-300">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              handleImageUploadWithLimit(file, 300, 'umkm', (url) => setNewUmkmImg(url));
                            }
                          }}
                          className="block w-full text-xs text-slate-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#004e7c] file:text-white hover:file:bg-[#003859] file:cursor-pointer cursor-pointer"
                        />
                        {newUmkmImg && (
                          <div className="flex items-center gap-2 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200 shrink-0">
                            <img src={newUmkmImg} alt="Produk Pratinjau" className="w-12 h-10 object-cover rounded-lg border border-gray-200" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
                            <span className="text-xs font-bold text-emerald-700">✓ Siap diunggah</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        className="flex items-center gap-2 px-6 py-3 bg-[#004e7c] hover:bg-[#003d61] text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Daftarkan Toko UMKM</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* List Card */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-2xs space-y-6">
                  <h3 className="font-extrabold text-slate-900 text-lg">Daftar Direktori UMKM Taroada</h3>

                  {umkmList.length === 0 ? (
                    <div className="text-center py-12 text-slate-400 text-xs font-medium bg-slate-50 rounded-2xl border border-gray-200">
                      Belum ada UMKM yang terdaftar.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {umkmList.map((item) => (
                        <div key={item.id} className="p-5 bg-slate-50 rounded-2xl border border-gray-200 space-y-4 flex flex-col justify-between">
                          <div className="space-y-3">
                            <img src={item.image} alt={item.name} className="w-full h-36 object-cover rounded-xl bg-slate-100" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
                            <div>
                              <span className="bg-[#004e7c]/10 text-[#004e7c] text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase inline-block mb-1">
                                {item.category}
                              </span>
                              <h4 className="font-extrabold text-slate-900 text-base">{item.name}</h4>
                              <p className="text-xs text-slate-500 font-semibold">Pemilik: {item.owner}</p>
                              <p className="text-xs text-slate-400 font-mono">WA: {item.contact}</p>
                              {item.address && <p className="text-xs text-slate-500 mt-1">{item.address}</p>}
                              {item.description && <p className="text-xs text-slate-600 line-clamp-2 mt-1">{item.description}</p>}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 pt-2 border-t border-gray-200">
                            <button
                              type="button"
                              onClick={() => handleStartEditUmkm(item)}
                              className="flex-1 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1"
                            >
                              <FileEdit className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            {onDeleteUmkm && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (window.confirm(`Hapus UMKM "${item.name}"?`)) {
                                    onDeleteUmkm(item.id);
                                  }
                                }}
                                className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Hapus</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

            {/* Modal Edit UMKM */}
            {editingUmkmItem && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-black/60" onClick={() => setEditingUmkmItem(null)} />
                <div className="bg-white p-6 rounded-3xl max-w-lg w-full z-10 relative space-y-4 max-h-[90vh] overflow-y-auto">
                  <h4 className="font-extrabold text-gray-900 text-base">Edit Data UMKM</h4>
                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block font-bold text-gray-500 mb-1">Nama Usaha / Merk</label>
                      <input
                        type="text"
                        value={editUmkmName}
                        onChange={(e) => setEditUmkmName(e.target.value)}
                        className="w-full p-2.5 border border-gray-200 rounded-xl font-medium focus:outline-hidden"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold text-gray-500 mb-1">Pemilik</label>
                        <input
                          type="text"
                          value={editUmkmOwner}
                          onChange={(e) => setEditUmkmOwner(e.target.value)}
                          className="w-full p-2.5 border border-gray-200 rounded-xl font-medium focus:outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-gray-500 mb-1">Kategori</label>
                        <select
                          value={editUmkmCat}
                          onChange={(e) => setEditUmkmCat(e.target.value as any)}
                          className="w-full p-2.5 border border-gray-200 rounded-xl font-medium focus:outline-hidden"
                        >
                          <option value="Kuliner">Kuliner</option>
                          <option value="Kerajinan">Kerajinan</option>
                          <option value="Jasa">Jasa</option>
                          <option value="Perdagangan">Perdagangan</option>
                          <option value="Pertanian">Pertanian</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block font-bold text-gray-500 mb-1">Kontak WhatsApp</label>
                      <input
                        type="text"
                        value={editUmkmContact}
                        onChange={(e) => setEditUmkmContact(e.target.value)}
                        className="w-full p-2.5 border border-gray-200 rounded-xl font-medium focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-gray-500 mb-1">Deskripsi</label>
                      <textarea
                        rows={3}
                        value={editUmkmDesc}
                        onChange={(e) => setEditUmkmDesc(e.target.value)}
                        className="w-full p-2.5 border border-gray-200 rounded-xl font-medium focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-gray-500 mb-1">Alamat Lengkap</label>
                      <input
                        type="text"
                        value={editUmkmAddress}
                        onChange={(e) => setEditUmkmAddress(e.target.value)}
                        className="w-full p-2.5 border border-gray-200 rounded-xl font-medium focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-gray-500 mb-1">Foto Produk (Maksimal 300KB)</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleImageUploadWithLimit(file, 300, 'umkm', (url) => setEditUmkmImg(url));
                          }
                        }}
                        className="w-full p-2 border border-gray-200 rounded-xl text-xs file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-gov-blue-50 file:text-gov-blue-700 cursor-pointer"
                      />
                      {editUmkmImg && (
                        <img src={editUmkmImg} alt="Pratinjau Foto" className="w-20 h-14 object-cover rounded-lg border mt-2" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingUmkmItem(null)}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs rounded-xl cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveEditUmkm}
                      className="px-4 py-2 bg-gov-blue-700 hover:bg-gov-blue-800 text-white font-bold text-xs rounded-xl cursor-pointer"
                    >
                      Simpan UMKM
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== PANEL: KELOLA INFOGRAFIS ==================== */}
        {activeAdminTab === 'infografis' && (
          <div className="space-y-6" id="panel-infografis">
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-2xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
                <div>
                  <h3 className="font-extrabold text-slate-800 text-lg flex items-center gap-2">
                    <Image className="w-5 h-5 text-gov-blue-600" />
                    Kelola Infografis Kelurahan
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Unggah dan perbarui gambar infografis kependudukan, pendidikan & ketenagakerjaan, serta sarana & prasarana.
                  </p>
                </div>
                <div className="px-3 py-1.5 bg-amber-50 text-amber-800 text-xs font-bold rounded-xl border border-amber-200 shrink-0 self-start sm:self-auto">
                  Ukuran Maksimal File: 200 KB
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
                {infografisList.map((item) => (
                  <div key={item.id} className="bg-slate-50 p-5 rounded-2xl border border-gray-200 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                        <span className="font-extrabold text-sm text-slate-800">
                          {item.title}
                        </span>
                        {item.updatedAt && (
                          <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-md">
                            Diperbarui
                          </span>
                        )}
                      </div>
                      <div className="bg-white p-3 rounded-xl border border-gray-200 flex items-center justify-center min-h-[200px]">
                        <img src={item.image} alt={item.title} className="max-h-56 w-auto object-contain rounded-lg shadow-xs" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
                      </div>
                    </div>

                    <div className="space-y-2 pt-3 border-t border-gray-200">
                      <label className="block text-xs font-extrabold text-slate-700">
                        Unggah Gambar Baru (Maks 200 KB)
                      </label>
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleInfografisUpload(item.id, file);
                        }}
                        className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#004e7c] file:text-white hover:file:bg-[#003859] file:cursor-pointer cursor-pointer bg-white rounded-xl border border-gray-200"
                      />
                      <p className="text-[10px] text-gray-400 leading-tight">
                        Format: JPG, PNG, WEBP. Maksimal ukuran per file adalah 200 KB.
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== PANEL: KELOLA PUBLIKASI ==================== */}
        {activeAdminTab === 'publikasi' && (
          <div className="space-y-8" id="panel-publikasi">
            {/* Form Unggah Publikasi Baru */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-2xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-100 mb-6">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-lg sm:text-xl flex items-center gap-2">
                    <BookOpen className="w-6 h-6 text-gov-blue-600" />
                    Unggah Publikasi Baru
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 font-medium">
                    Unggah dokumen resmi, monografi, atau laporan publikasi Kelurahan Taroada (Maksimal 2 MB).
                  </p>
                </div>
                <div className="px-3.5 py-1.5 bg-amber-50 text-amber-900 text-xs font-bold rounded-xl border border-amber-200 shrink-0 self-start sm:self-auto flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-amber-600" />
                  <span>Ukuran Maksimal File PDF: 2 MB</span>
                </div>
              </div>

              <form onSubmit={handlePubSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                      Judul Publikasi *
                    </label>
                    <input 
                      type="text" 
                      value={pubTitle}
                      onChange={(e) => setPubTitle(e.target.value)}
                      placeholder="Contoh: Laporan Kinerja Kelurahan Taroada 2026"
                      className="w-full px-4 py-3 bg-slate-50 border border-gray-200 rounded-2xl text-xs font-medium focus:ring-2 focus:ring-gov-blue-500 focus:bg-white outline-none transition-all"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                      Kategori Publikasi *
                    </label>
                    <select
                      value={pubCategory}
                      onChange={(e) => setPubCategory(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-gray-200 rounded-2xl text-xs font-medium focus:ring-2 focus:ring-gov-blue-500 focus:bg-white outline-none transition-all"
                    >
                      <option value="Laporan & Transparansi">Laporan & Transparansi</option>
                      <option value="Dokumen BPS & Kelurahan">Dokumen BPS & Kelurahan</option>
                      <option value="Monografi & Data Administrasi">Monografi & Data Administrasi</option>
                      <option value="Potensi & Pembangunan">Potensi & Pembangunan</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Deskripsi Publikasi *
                  </label>
                  <textarea 
                    rows={3}
                    value={pubDescription}
                    onChange={(e) => setPubDescription(e.target.value)}
                    placeholder="Tuliskan ringkasan isi dokumen publikasi..."
                    className="w-full px-4 py-3 bg-slate-50 border border-gray-200 rounded-2xl text-xs font-medium focus:ring-2 focus:ring-gov-blue-500 focus:bg-white outline-none transition-all resize-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Unggah File PDF (Maksimal 2 MB) *
                  </label>
                  <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-dashed border-gray-300">
                    <input 
                      type="file" 
                      accept="application/pdf"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          if (file.size > 2 * 1024 * 1024) {
                            alert(`File yang dipilih (${(file.size / (1024 * 1024)).toFixed(2)} MB) melebihi batas 2 MB! Mohon pilih file yang lebih kecil.`);
                            e.target.value = '';
                            setPubFile(null);
                          } else {
                            setPubFile(file);
                          }
                        }
                      }}
                      className="block w-full text-xs text-slate-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#004e7c] file:text-white hover:file:bg-[#003859] file:cursor-pointer cursor-pointer"
                      required
                    />
                    {pubFile && (
                      <div className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200 shrink-0">
                        ✓ {(pubFile.size / (1024 * 1024)).toFixed(2)} MB
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-6 py-3 bg-[#004e7c] hover:bg-[#003d61] text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Terbitkan Publikasi</span>
                  </button>
                </div>
              </form>
            </div>

            {/* List Publikasi & Manajemen Take Down / Edit */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-2xs space-y-6">
              <h3 className="font-extrabold text-slate-900 text-lg">Daftar Publikasi Kelurahan Taroada</h3>

              {publicationList.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-xs font-medium bg-slate-50 rounded-2xl border border-gray-200">
                  Belum ada publikasi yang diterbitkan.
                </div>
              ) : (
                <div className="space-y-4">
                  {publicationList.map((pub) => {
                    const isEditing = editingPubId === pub.id;

                    return (
                      <div key={pub.id} className="p-5 bg-slate-50 rounded-2xl border border-gray-200 space-y-4">
                        {isEditing ? (
                          /* Edit Mode */
                          <div className="space-y-4 bg-white p-4 rounded-xl border border-gov-blue-300">
                            <h4 className="font-extrabold text-xs text-gov-blue-900 uppercase">Edit Judul & Deskripsi</h4>
                            <div>
                              <label className="block text-[11px] font-bold text-gray-600 mb-1">Judul Publikasi</label>
                              <input 
                                type="text"
                                value={editPubTitle}
                                onChange={(e) => setEditPubTitle(e.target.value)}
                                className="w-full px-3 py-2 bg-slate-50 border border-gray-300 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-gov-blue-500 outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-gray-600 mb-1">Deskripsi Publikasi</label>
                              <textarea 
                                rows={3}
                                value={editPubDescription}
                                onChange={(e) => setEditPubDescription(e.target.value)}
                                className="w-full px-3 py-2 bg-slate-50 border border-gray-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-gov-blue-500 outline-none resize-none"
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleSaveEditPub(pub.id)}
                                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                              >
                                Simpan Perubahan
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingPubId(null)}
                                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                              >
                                Batal
                              </button>
                            </div>
                          </div>
                        ) : (
                          /* Display Mode */
                          <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                            <div className="space-y-2 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="bg-[#004e7c]/10 text-[#004e7c] text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase">
                                  {pub.category}
                                </span>
                                <span className="text-xs font-semibold text-slate-400">
                                  • {pub.formattedDate || pub.date}
                                </span>
                                <span className="text-xs font-bold text-slate-500 bg-slate-200/60 px-2 py-0.5 rounded-md">
                                  {pub.size}
                                </span>
                              </div>

                              <h4 className="font-extrabold text-slate-900 text-base">
                                {pub.title}
                              </h4>

                              <p className="text-xs text-slate-600 line-clamp-2">
                                {pub.description}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 self-end sm:self-start pt-2 sm:pt-0">
                              <button
                                type="button"
                                onClick={() => handleStartEditPub(pub)}
                                className="flex items-center gap-1 px-3 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                              >
                                <FileEdit className="w-3.5 h-3.5" />
                                <span>Edit</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleTakedownPub(pub.id, pub.title)}
                                className="flex items-center gap-1 px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== PANEL: KELOLA PPID ==================== */}
        {activeAdminTab === 'ppid' && (
          <div className="space-y-8" id="panel-ppid">
            {/* Form Upload PPID */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-2xs space-y-6">
              <div className="border-b border-gray-100 pb-4 flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="font-black text-gray-900 text-xl flex items-center gap-2">
                    <FileText className="w-5 h-5 text-gov-blue-800" />
                    Unggah Dokumen PPID Baru
                  </h3>
                  <p className="text-xs text-gray-500 font-medium mt-1">
                    Tambah dokumen resmi keterbukaan informasi publik untuk Warga Kelurahan Taroada.
                  </p>
                </div>
                <span className="bg-gov-blue-50 text-gov-blue-800 text-xs font-bold px-3 py-1 rounded-full border border-gov-blue-200">
                  Maksimal File 2 MB
                </span>
              </div>

              <form onSubmit={handlePpidSubmit} className="space-y-5">
                {/* Judul Dokumen */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-extrabold text-gray-700 uppercase tracking-wider">
                    Judul Dokumen <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={ppidTitle}
                    onChange={(e) => setPpidTitle(e.target.value)}
                    placeholder="Contoh: Monografi & Profil Kelurahan Taroada 2026"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-gov-blue-600 focus:ring-2 focus:ring-gov-blue-500/20 outline-none text-sm transition-all bg-gray-50/50"
                  />
                </div>

                {/* Deskripsi Dokumen */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-extrabold text-gray-700 uppercase tracking-wider">
                    Deskripsi Dokumen <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={ppidDescription}
                    onChange={(e) => setPpidDescription(e.target.value)}
                    placeholder="Rincian atau deskripsi singkat isi dokumen PPID..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-gov-blue-600 focus:ring-2 focus:ring-gov-blue-500/20 outline-none text-sm transition-all bg-gray-50/50"
                  />
                </div>

                {/* Tombol Unggah Dokumen (Maksimal 2 MB) */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-extrabold text-gray-700 uppercase tracking-wider">
                    Unggah Dokumen (PDF, Maksimal 2 MB) <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-4 bg-slate-50 border border-dashed border-gray-300 rounded-2xl">
                    <input
                      type="file"
                      required
                      accept="application/pdf"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          if (file.size > 2 * 1024 * 1024) {
                            alert(`Ukuran file (${(file.size / (1024 * 1024)).toFixed(2)} MB) melebihi batas maksimal 2 MB!\nMohon pilih file PDF berukuran di bawah 2 MB.`);
                            e.target.value = '';
                            setPpidFile(null);
                            return;
                          }
                          setPpidFile(file);
                        }
                      }}
                      className="text-xs text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-gov-blue-900 file:text-white hover:file:bg-gov-blue-800 file:cursor-pointer cursor-pointer"
                    />
                    {ppidFile && (
                      <span className="text-xs font-bold text-gov-blue-800 bg-gov-blue-50 px-3 py-1 rounded-lg border border-gov-blue-200">
                        File Terpilih: {ppidFile.name} ({(ppidFile.size / (1024 * 1024)).toFixed(2)} MB)
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="px-6 py-3 bg-gov-blue-900 hover:bg-gov-blue-800 text-white text-xs font-extrabold uppercase tracking-wider rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-2"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Unggah Dokumen PPID</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Daftar Dokumen PPID Terunggah */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-2xs space-y-6">
              <h3 className="font-extrabold text-gray-900 text-lg border-b border-gray-100 pb-3">
                Daftar Dokumen PPID Terpublikasi
              </h3>

              {(!ppidList || ppidList.length === 0) ? (
                <div className="text-center py-10 bg-slate-50 rounded-2xl text-slate-400 text-sm">
                  Belum ada dokumen PPID tambahan yang diunggah.
                </div>
              ) : (
                <div className="space-y-4">
                  {ppidList.map((doc) => (
                    <div 
                      key={doc.id}
                      className="p-5 bg-slate-50/80 rounded-2xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                    >
                      <div className="space-y-1 flex-1">
                        <h4 className="font-extrabold text-slate-900 text-base">
                          {doc.title}
                        </h4>
                        <p className="text-xs text-slate-600">
                          {doc.description}
                        </p>
                        <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-400 pt-1">
                          <span>Ukuran: {doc.fileSize}</span>
                          <span>•</span>
                          <span>Tanggal: {doc.date}</span>
                        </div>
                      </div>

                      {onDeletePpidDoc && (
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Apakah Anda yakin ingin menghapus dokumen PPID "${doc.title}"?`)) {
                              onDeletePpidDoc(doc.id);
                            }
                          }}
                          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== PANEL: KELOLA DATA STATISTIK ==================== */}
        {activeAdminTab === 'statistik' && (() => {
          const currentDataset = activeStats[selectedCatKey] || activeStats['pekerjaan'] || DEFAULT_STATS_DATASETS['pekerjaan'];

          const recalculateDataset = (
            id: string,
            title: string,
            headers: string[],
            rows: (string | number)[][]
          ): StatisticDataset => {
            const numCols = headers.length;
            const isGuru = rows.length > 0 && String(headers[0]).toLowerCase().includes('guru');
            const totals: (string | number)[] = [isGuru ? "TOTAL" : "Jumlah"];
            
            for (let colIdx = 1; colIdx < numCols; colIdx++) {
              let sum = 0;
              for (let r = 0; r < rows.length; r++) {
                const val = rows[r][colIdx];
                sum += typeof val === 'number' ? val : (Number(val) || 0);
              }
              totals.push(sum);
            }

            const chartData = rows.map(row => {
              const item: Record<string, any> = { name: String(row[0]) };
              for (let colIdx = 1; colIdx < numCols; colIdx++) {
                const h = headers[colIdx];
                const val = row[colIdx];
                item[h] = typeof val === 'number' ? val : (Number(val) || 0);
              }
              return item;
            });

            return { id, title, headers, rows, totals, chartData };
          };

          const handleSaveRowEdit = () => {
            if (editingRowIdx === null) return;
            const updatedRows = [...currentDataset.rows];
            updatedRows[editingRowIdx] = editRowCells;
            const updatedDs = recalculateDataset(currentDataset.id, currentDataset.title, currentDataset.headers, updatedRows);
            if (onUpdateStatsDataset) {
              onUpdateStatsDataset(selectedCatKey, updatedDs);
              alert('Baris data statistik berhasil diperbarui!');
            }
            setEditingRowIdx(null);
          };

          const handleDeleteRow = (rowIdx: number, label: string) => {
            if (confirm(`Apakah Anda yakin ingin menghapus data statistik "${label}"?`)) {
              const updatedRows = currentDataset.rows.filter((_, idx) => idx !== rowIdx);
              const updatedDs = recalculateDataset(currentDataset.id, currentDataset.title, currentDataset.headers, updatedRows);
              if (onUpdateStatsDataset) {
                onUpdateStatsDataset(selectedCatKey, updatedDs);
                alert('Data statistik berhasil dihapus!');
              }
            }
          };

          const handleAddRowSubmit = (e: FormEvent) => {
            e.preventDefault();
            const label = newRowInputs[0]?.trim();
            if (!label) {
              alert(`Mohon isi ${currentDataset.headers[0]} terlebih dahulu.`);
              return;
            }

            const values: (string | number)[] = [label];
            for (let i = 1; i < currentDataset.headers.length; i++) {
              values.push(Number(newRowInputs[i]) || 0);
            }

            const updatedRows = [...currentDataset.rows, values];
            const updatedDs = recalculateDataset(currentDataset.id, currentDataset.title, currentDataset.headers, updatedRows);
            if (onUpdateStatsDataset) {
              onUpdateStatsDataset(selectedCatKey, updatedDs);
              alert('Data statistik baru berhasil ditambahkan!');
              setNewRowInputs({});
            }
          };

          const handleSaveTitleSubmit = (e: FormEvent) => {
            e.preventDefault();
            if (!editTitleText.trim()) return;
            const updatedDs = recalculateDataset(currentDataset.id, editTitleText.trim(), currentDataset.headers, currentDataset.rows);
            if (onUpdateStatsDataset) {
              onUpdateStatsDataset(selectedCatKey, updatedDs);
              alert('Judul tabel statistik berhasil diperbarui!');
              setIsEditingTitle(false);
            }
          };

          return (
            <div className="space-y-8" id="panel-statistik">
              {/* Header Info & Category Selector */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-2xs space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 pb-4">
                  <div>
                    <h3 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                      <BarChart3 className="w-6 h-6 text-gov-blue-800" />
                      <span>Manajemen Data Statistik Kelurahan Taroada</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 font-medium">
                      Pilih kategori data di bawah untuk menambah, mengubah (edit), atau menghapus baris statistik kependudukan & sarana prasarana.
                    </p>
                  </div>

                  {onResetStatsDatasets && (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm('Apakah Anda yakin ingin mengembalikan seluruh data statistik ke standar awal/default?')) {
                          onResetStatsDatasets();
                          alert('Data statistik telah dikembalikan ke standar awal.');
                        }
                      }}
                      className="px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-amber-700" />
                      <span>Reset Ke Default</span>
                    </button>
                  )}
                </div>

                {/* Sub Category Selector Dropdown */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <label htmlFor="select-tema-statistik" className="text-xs font-extrabold text-slate-700 whitespace-nowrap">
                    Pilih Tema / Kategori Data Statistik:
                  </label>
                  <select
                    id="select-tema-statistik"
                    value={selectedCatKey}
                    onChange={(e) => {
                      setSelectedCatKey(e.target.value);
                      setEditingRowIdx(null);
                      setIsEditingTitle(false);
                      setNewRowInputs({});
                    }}
                    className="w-full sm:w-auto flex-1 px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-extrabold text-gov-blue-950 focus:outline-hidden focus:ring-2 focus:ring-gov-blue-500 shadow-2xs cursor-pointer"
                  >
                    <option value="pekerjaan">Penduduk Berdasarkan Pekerjaan</option>
                    <option value="infra_pendidikan">Fasilitas Pendidikan</option>
                    <option value="infra_kesehatan">Fasilitas Kesehatan</option>
                    <option value="umur">Demografi Kelompok Umur</option>
                    <option value="pendidikan">Demografi Guru & Murid</option>
                  </select>
                </div>
              </div>

              {/* Title & Data Table Editor */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-2xs space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div className="flex-1 w-full">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-gov-blue-800 bg-gov-blue-50 px-2.5 py-1 rounded-md">
                      Judul Tabel Statistik
                    </span>
                    {isEditingTitle ? (
                      <form onSubmit={handleSaveTitleSubmit} className="flex gap-2 mt-2 items-center">
                        <input
                          type="text"
                          value={editTitleText}
                          onChange={(e) => setEditTitleText(e.target.value)}
                          className="flex-1 px-3 py-1.5 bg-white border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-gov-blue-500"
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-2xs transition-colors cursor-pointer"
                        >
                          Simpan
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsEditingTitle(false)}
                          className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                        >
                          Batal
                        </button>
                      </form>
                    ) : (
                      <h4 className="font-extrabold text-slate-900 text-base mt-1 flex items-center gap-2">
                        <span>{currentDataset.title}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditTitleText(currentDataset.title);
                            setIsEditingTitle(true);
                          }}
                          className="p-1 hover:bg-slate-200 rounded-lg text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                          title="Edit Judul Tabel"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      </h4>
                    )}
                  </div>
                </div>

                {/* Table View with Inline Edit / Delete */}
                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-[#1e293b] text-white font-bold">
                      <tr>
                        <th className="py-3 px-4 text-center w-12">No</th>
                        {currentDataset.headers.map((h, i) => (
                          <th key={i} className={`py-3 px-4 uppercase text-[11px] ${i === 0 ? 'text-left' : 'text-right'}`}>
                            {h}
                          </th>
                        ))}
                        <th className="py-3 px-4 text-center w-36">Aksi Edit / Hapus</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {currentDataset.rows.map((row, rowIdx) => {
                        const isEditingThisRow = editingRowIdx === rowIdx;
                        return (
                          <tr key={rowIdx} className="hover:bg-slate-50/80 transition-colors">
                            <td className="py-3 px-4 text-center text-slate-400 font-mono text-xs">{rowIdx + 1}</td>
                            {row.map((cell, colIdx) => (
                              <td key={colIdx} className={`py-3 px-4 ${colIdx === 0 ? 'font-bold text-slate-800 text-left' : 'font-mono font-bold text-slate-600 text-right'}`}>
                                {isEditingThisRow ? (
                                  <input
                                    type={colIdx === 0 ? 'text' : 'number'}
                                    value={editRowCells[colIdx] !== undefined ? editRowCells[colIdx] : cell}
                                    onChange={(e) => {
                                      const newCells = [...editRowCells];
                                      newCells[colIdx] = colIdx === 0 ? e.target.value : (Number(e.target.value) || 0);
                                      setEditRowCells(newCells);
                                    }}
                                    className="w-full px-2 py-1 bg-white border border-gov-blue-400 rounded-md text-xs font-bold text-slate-900 focus:outline-hidden focus:ring-1 focus:ring-gov-blue-500"
                                  />
                                ) : (
                                  typeof cell === 'number' ? cell.toLocaleString('id-ID') : cell
                                )}
                              </td>
                            ))}
                            <td className="py-3 px-4 text-center">
                              {isEditingThisRow ? (
                                <div className="flex items-center justify-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={handleSaveRowEdit}
                                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] rounded-lg shadow-2xs transition-colors cursor-pointer flex items-center gap-1"
                                  >
                                    <Save className="w-3 h-3" />
                                    <span>Simpan</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingRowIdx(null)}
                                    className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-[11px] rounded-lg transition-colors cursor-pointer"
                                  >
                                    Batal
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center justify-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingRowIdx(rowIdx);
                                      setEditRowCells([...row]);
                                    }}
                                    className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white font-bold text-[11px] rounded-lg shadow-2xs transition-colors cursor-pointer flex items-center gap-1"
                                  >
                                    <FileEdit className="w-3 h-3" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteRow(rowIdx, String(row[0]))}
                                    className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] rounded-lg shadow-2xs transition-colors cursor-pointer flex items-center gap-1"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    <span>Hapus</span>
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="bg-[#1e293b] text-white font-extrabold border-t border-slate-700">
                        <td className="py-3 px-4 text-center font-mono text-xs">-</td>
                        {currentDataset.totals.map((tot, idx) => (
                          <td key={idx} className={`py-3 px-4 ${idx === 0 ? 'text-left' : 'text-right font-mono'}`}>
                            {typeof tot === 'number' ? tot.toLocaleString('id-ID') : tot}
                          </td>
                        ))}
                        <td className="py-3 px-4 text-center text-xs text-slate-400">Total Otomatis</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>
          );
        })()}

            {/* ==================== PANEL: LACAK STATUS PENGADUAN ==================== */}
            {activeAdminTab === 'pengaduan' && (
              <div className="space-y-8" id="panel-pengaduan">
                {/* Search & Track Ticket Form Card */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-2xs space-y-6">
                  <div className="border-b border-gray-100 pb-4 flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h3 className="font-black text-gray-900 text-xl flex items-center gap-2">
                        <Search className="w-5 h-5 text-gov-blue-800" />
                        Cari & Lacak Status Pengaduan Warga
                      </h3>
                      <p className="text-xs text-gray-500 font-medium mt-1">
                        Cari laporan pengaduan berdasarkan Judul Pengaduan.
                      </p>
                    </div>
                    <span className="bg-amber-100 text-amber-900 text-xs font-bold px-3 py-1 rounded-full border border-amber-200">
                      Akses Admin
                    </span>
                  </div>

                  <form onSubmit={handleAdminSearchCode} className="flex flex-col sm:flex-row gap-3 max-w-xl">
                    <input
                      type="text"
                      value={adminSearchCode}
                      onChange={(e) => setAdminSearchCode(e.target.value)}
                      placeholder="Masukkan Judul Pengaduan (misal: Pengurusan Akta)..."
                      className="flex-1 px-4 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-gov-blue-500"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-gov-blue-800 hover:bg-gov-blue-900 text-white font-extrabold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Search className="w-4 h-4" />
                      <span>Cari Laporan</span>
                    </button>
                  </form>

                  {/* Search Result display */}
                  {adminSearchResult === 'not_found' && (
                    <div className="p-4 bg-rose-50 text-rose-700 border border-rose-200 rounded-2xl text-xs font-bold flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      Pengaduan dengan judul tersebut tidak ditemukan. Periksa kembali penulisan judul pengaduan Anda.
                    </div>
                  )}

                  {typeof adminSearchResult === 'object' && adminSearchResult !== null && (
                    <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-4 animate-in fade-in">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                        <div className="flex items-center gap-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase ${
                            adminSearchResult.status === 'Selesai' ? 'bg-emerald-100 text-emerald-800' :
                            adminSearchResult.status === 'Diproses' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'
                          }`}>
                            Status: {adminSearchResult.status}
                          </span>
                          <span className="text-xs font-bold text-slate-600">
                            {adminSearchResult.category}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleOpenEditComplaint(adminSearchResult)}
                          className="px-3 py-1.5 bg-gov-blue-700 hover:bg-gov-blue-800 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
                        >
                          <FileEdit className="w-3.5 h-3.5" />
                          <span>Update Status & Catatan</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700 font-medium">
                        <div><strong>Pelapor:</strong> {adminSearchResult.fullName}</div>
                        <div><strong>Email:</strong> {adminSearchResult.email}</div>
                        <div><strong>No. HP / WA:</strong> <span className="font-mono font-bold">{adminSearchResult.phone}</span></div>
                        <div><strong>Kategori:</strong> {adminSearchResult.category}</div>
                        <div className="md:col-span-2"><strong>Alamat:</strong> {adminSearchResult.address}</div>
                        <div className="md:col-span-2"><strong>Tanggal Kirim:</strong> {adminSearchResult.createdAt}</div>
                      </div>

                      <div className="pt-2 border-t border-slate-200 space-y-1">
                        <h4 className="font-extrabold text-slate-900 text-sm">{adminSearchResult.title}</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">{adminSearchResult.description}</p>
                      </div>

                      {adminSearchResult.attachmentUrl && (
                        <div className="pt-2">
                          <span className="text-[11px] font-bold text-slate-500 block mb-1">Lampiran Foto Bukti:</span>
                          <img src={adminSearchResult.attachmentUrl} alt="Bukti Pengaduan" className="max-h-48 rounded-xl border border-slate-300 object-cover" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&auto=format&fit=crop&q=80"; }} />
                        </div>
                      )}

                      {adminSearchResult.adminNote && (
                        <div className="p-3.5 bg-white rounded-xl border border-amber-200 text-xs text-gov-blue-900 font-medium space-y-1">
                          <strong className="block text-[10px] uppercase font-extrabold text-amber-700">Catatan Tindak Lanjut Kelurahan:</strong>
                          <p>{adminSearchResult.adminNote}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Complaints List Table/Cards */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-2xs space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
                    <div>
                      <h3 className="font-black text-gray-900 text-lg flex items-center gap-2">
                        <MessageSquareText className="w-5 h-5 text-gov-blue-800" />
                        Daftar Pengaduan Warga ({complaintsList.length})
                      </h3>
                      <p className="text-xs text-gray-500 font-medium mt-1">
                        Kelola seluruh data laporan aspirasi dan pengaduan dari masyarakat.
                      </p>
                    </div>

                    {/* Filter Status */}
                    <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                      {(['Semua', 'Pending', 'Diproses', 'Selesai'] as const).map((st) => (
                        <button
                          key={st}
                          onClick={() => setComplaintStatusFilter(st)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            complaintStatusFilter === st
                              ? 'bg-gov-blue-900 text-white shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* List items */}
                  {(() => {
                    const filtered = complaintsList.filter(c => {
                      if (complaintStatusFilter === 'Semua') return true;
                      return c.status === complaintStatusFilter;
                    });

                    if (filtered.length === 0) {
                      return (
                        <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-500 font-bold">
                          Tidak ada pengaduan dengan status "{complaintStatusFilter}".
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-4">
                        {filtered.map((item) => (
                          <div key={item.id} className="bg-slate-50/70 hover:bg-slate-50 p-5 rounded-2xl border border-gray-200/80 transition-all space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                                  item.status === 'Selesai' ? 'bg-emerald-100 text-emerald-800' :
                                  item.status === 'Diproses' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'
                                }`}>
                                  {item.status}
                                </span>
                                <span className="text-[11px] font-semibold text-slate-500">
                                  {item.category}
                                </span>
                              </div>

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditComplaint(item)}
                                  className="px-3 py-1.5 bg-gov-blue-700 hover:bg-gov-blue-800 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                                >
                                  <FileEdit className="w-3.5 h-3.5" />
                                  <span>Edit Status</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteComplaintItem(item.id)}
                                  className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-xl transition-colors cursor-pointer"
                                  title="Hapus Pengaduan"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            <div>
                              <h4 className="font-extrabold text-slate-900 text-sm">{item.title}</h4>
                              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.description}</p>
                            </div>

                            <div className="pt-2 border-t border-slate-200/60 flex flex-wrap items-center justify-between text-[11px] text-slate-500 font-medium gap-2">
                              <div>
                                <strong>Pelapor:</strong> {item.fullName} ({item.phone}) • {item.address}
                              </div>
                              <div>
                                <strong>Diterima:</strong> {item.createdAt}
                              </div>
                            </div>

                            {item.adminNote && (
                              <div className="p-3 bg-amber-50/80 rounded-xl border border-amber-200 text-xs text-gov-blue-950 font-medium">
                                <strong className="text-[10px] uppercase font-extrabold text-amber-800 block">Catatan Kelurahan:</strong>
                                <p>{item.adminNote}</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>

                {/* Modal Edit Status & Note */}
                {editingComplaint && (
                  <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
                    <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-gray-100 space-y-5">
                      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                        <h3 className="font-extrabold text-gray-900 text-base flex items-center gap-2">
                          <FileEdit className="w-5 h-5 text-gov-blue-700" />
                          Update Status Pengaduan
                        </h3>
                        <button
                          type="button"
                          onClick={() => setEditingComplaint(null)}
                          className="p-1 text-gray-400 hover:text-gray-600 rounded-lg cursor-pointer"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="text-xs space-y-1 text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
                        <div className="font-bold text-slate-900">{editingComplaint.title}</div>
                        <div>Pelapor: {editingComplaint.fullName}</div>
                      </div>

                      <form onSubmit={handleSaveComplaintEdit} className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-700">Status Laporan *</label>
                          <select
                            value={editStatusInput}
                            onChange={(e) => setEditStatusInput(e.target.value as any)}
                            className="w-full px-4 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-900 focus:ring-2 focus:ring-gov-blue-500 outline-none"
                          >
                            <option value="Pending">Pending (Belum Diproses)</option>
                            <option value="Diproses">Diproses (Sedang Ditindaklanjuti)</option>
                            <option value="Selesai">Selesai (Telah Ditindaklanjuti)</option>
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-700">Catatan Tindak Lanjut Admin / Kelurahan</label>
                          <textarea
                            rows={3}
                            value={editNoteInput}
                            onChange={(e) => setEditNoteInput(e.target.value)}
                            placeholder="Contoh: Laporan telah diteruskan ke Dinas Perhubungan Maros / Tim Satgas telah membersihkan lokasi..."
                            className="w-full px-4 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-900 focus:ring-2 focus:ring-gov-blue-500 outline-none"
                          />
                        </div>

                        <div className="pt-2 flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingComplaint(null)}
                            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                          >
                            Batal
                          </button>
                          <button
                            type="submit"
                            className="px-5 py-2 bg-gov-blue-800 hover:bg-gov-blue-900 text-white font-extrabold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                          >
                            <Save className="w-4 h-4" />
                            <span>Simpan Perubahan</span>
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ==================== PANEL: KELOLA NOMOR PELAYANAN & WHATSAPP ==================== */}
            {activeAdminTab === 'kontak' && (
              <div className="space-y-8" id="panel-kontak">
                
                {/* 1. Card: Kelola WhatsApp Layanan Publik */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-2xs space-y-6">
                  <div className="border-b border-gray-100 pb-4 flex items-center justify-between flex-wrap gap-4">
                    <div>
                      <h3 className="font-black text-gray-900 text-xl flex items-center gap-2">
                        <Phone className="w-5 h-5 text-emerald-600" />
                        Kelola WhatsApp Layanan Publik
                      </h3>
                      <p className="text-xs text-gray-500 font-medium mt-1">
                        Atur nomor HP / WhatsApp yang terhubung langsung pada tombol "Layanan Publik Via Whatsapp" di bagian footer.
                      </p>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="space-y-1">
                        <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider block">Nomor WhatsApp Aktif Saat Ini</span>
                        <div className="font-mono text-base font-black text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 inline-flex items-center gap-2">
                          <Phone className="w-4 h-4 text-emerald-600 fill-emerald-600" />
                          <span>{publicWhatsapp && publicWhatsapp.trim() !== '' ? publicWhatsapp : '(Kosong / Belum Diatur)'}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setWaInput(publicWhatsapp || '');
                            setIsEditingWa(!isEditingWa);
                          }}
                          className="px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>{isEditingWa ? 'Tutup Form' : 'Edit Nomor WhatsApp'}</span>
                        </button>
                        {publicWhatsapp && publicWhatsapp.trim() !== '' && (
                          <button
                            type="button"
                            onClick={handleDeleteWa}
                            className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus WhatsApp</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {isEditingWa && (
                      <form onSubmit={handleSaveWa} className="pt-3 border-t border-slate-200 space-y-3">
                        <div className="space-y-1.5 max-w-md">
                          <label className="text-xs font-bold text-gray-700">Nomor HP / WhatsApp Publik Baru *</label>
                          <input
                            type="text"
                            required
                            value={waInput}
                            onChange={(e) => setWaInput(e.target.value)}
                            placeholder="Misal: 081234567890 / 6281234567890"
                            className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-mono font-bold text-gray-900 focus:ring-2 focus:ring-gov-blue-500 outline-none"
                          />
                          <p className="text-[11px] text-slate-500 font-medium">
                            Gunakan format nomor HP biasa (contoh: 081234567890) atau format internasional (6281234567890).
                          </p>
                        </div>
                        <div className="flex gap-2 pt-1">
                          <button
                            type="submit"
                            className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                          >
                            <Save className="w-4 h-4" />
                            <span>Simpan Nomor WhatsApp</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsEditingWa(false)}
                            className="px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                </div>

                {/* 2. Card: Kelola Daftar Nomor Pelayanan */}
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-2xs space-y-6">
                  <div className="border-b border-gray-100 pb-4 flex items-center justify-between flex-wrap gap-4">
                    <div>
                      <h3 className="font-black text-gray-900 text-xl flex items-center gap-2">
                        <PhoneCall className="w-5 h-5 text-gov-blue-800" />
                        Kelola Nomor Pelayanan & Kontak Darurat
                      </h3>
                      <p className="text-xs text-gray-500 font-medium mt-1">
                        Ubah judul, nomor telepon, dan deskripsi singkat pada daftar kontak pelayanan publik Kelurahan Taroada.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleResetContacts}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 border border-slate-200"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                      <span>Reset Ke Default</span>
                    </button>
                  </div>

                  {/* Edit Form Card - Hanya muncul ketika admin memilih Edit pada salah satu kontak */}
                  {editingContactId && (
                    <form onSubmit={handleSaveContact} className="bg-amber-50/60 p-5 rounded-2xl border-2 border-amber-300 space-y-4">
                      <div className="flex items-center justify-between border-b border-amber-200 pb-3">
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-gov-blue-900 flex items-center gap-2">
                          <Edit3 className="w-4 h-4 text-amber-600" />
                          <span>Edit Nomor Pelayanan</span>
                        </h4>
                        <button
                          type="button"
                          onClick={handleCancelContactEdit}
                          className="text-xs font-bold text-rose-600 hover:text-rose-700 cursor-pointer flex items-center gap-1"
                        >
                          <X className="w-3.5 h-3.5" /> Batal Edit
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-700">Judul Nomor Pelayanan *</label>
                          <input
                            type="text"
                            required
                            value={contactTitle}
                            onChange={(e) => setContactTitle(e.target.value)}
                            placeholder="Misal: Puskesmas Turikale, Ambulans, Bhabinkamtibmas..."
                            className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-900 focus:ring-2 focus:ring-gov-blue-500 outline-none"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-700">Nomor Telepon / HP *</label>
                          <input
                            type="text"
                            required
                            value={contactPhone}
                            onChange={(e) => setContactPhone(e.target.value)}
                            placeholder="Misal: 0811-444-3711 / 119 / (0411) 371110..."
                            className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-mono font-bold text-gray-900 focus:ring-2 focus:ring-gov-blue-500 outline-none"
                          />
                        </div>

                        <div className="sm:col-span-2 space-y-1.5">
                          <label className="text-xs font-bold text-gray-700">Deskripsi / Keterangan Singkat</label>
                          <input
                            type="text"
                            value={contactDescription}
                            onChange={(e) => setContactDescription(e.target.value)}
                            placeholder="Misal: Puskesmas Kecamatan Turikale / Layanan Siaga 24 Jam..."
                            className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-medium text-gray-900 focus:ring-2 focus:ring-gov-blue-500 outline-none"
                          />
                        </div>
                      </div>

                      <div className="pt-2 flex justify-end gap-2">
                        <button
                          type="submit"
                          className="px-5 py-2.5 bg-gov-blue-800 hover:bg-gov-blue-900 text-white font-extrabold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                        >
                          <Save className="w-4 h-4" />
                          <span>Simpan Perubahan Kontak</span>
                        </button>
                      </div>
                    </form>
                  )}

                  {/* List of Contacts */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-extrabold text-gray-900 flex items-center justify-between border-b border-gray-100 pb-2">
                      <span>Daftar Nomor Pelayanan Aktif ({serviceContacts.length})</span>
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {serviceContacts.map((c) => (
                        <div key={c.id} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col justify-between space-y-3 hover:border-gov-blue-300 transition-all">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-extrabold text-gov-blue-950 block">{c.title}</span>
                            </div>
                            <div className="font-mono text-sm font-black text-amber-600 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 inline-block">
                              {c.phone}
                            </div>
                            {c.description && (
                              <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                                {c.description}
                              </p>
                            )}
                          </div>

                          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200/80">
                            <button
                              type="button"
                              onClick={() => handleStartEditContact(c)}
                              className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1"
                            >
                              <Edit3 className="w-3.5 h-3.5" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteContact(c.id)}
                              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Hapus
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}


          </div> {/* End of lg:col-span-9 */}
        </div> {/* End of grid grid-cols-12 */}

      </div>
    </div>
  );
}
