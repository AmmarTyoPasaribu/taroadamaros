/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, Search, PlusCircle, CheckCircle, Clock, AlertTriangle, 
  HelpCircle, ChevronRight, User, Hash, Phone, MessageSquare, Info 
} from 'lucide-react';
import { LetterRequest } from '../types';
import { getSupabase } from '../lib/supabaseClient';
import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
// @ts-ignore
import sktmTemplateUrl from '../assets/docx_tempt/sktm2.docx';
// @ts-ignore
import skuTemplateUrl from '../assets/docx_tempt/sku.docx';
// @ts-ignore
import skematianTemplateUrl from '../assets/docx_tempt/skematian.docx';
// @ts-ignore
import skdomTemplateUrl from '../assets/docx_tempt/skdom.docx';
// @ts-ignore
import nikahTemplateUrl from '../assets/docx_tempt/nikah.docx';

interface LayananSuratPageProps {
  onAddRequest: (req: LetterRequest) => void;
}

export default function LayananSuratPage({ onAddRequest }: LayananSuratPageProps) {
  // Tracking search tab
  const [activeSubTab, setActiveSubTab] = useState<'form' | 'lacak'>('form');

  // Form input states (matching requested image fields)
  const [letterType, setLetterType] = useState<string>('Surat Keterangan Tidak Mampu (SKTM)');
  const [applicantName, setApplicantName] = useState('');
  const [applicantNik, setApplicantNik] = useState('');
  const [birthPlace, setBirthPlace] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState('Pilih');
  const [job, setJob] = useState('');
  const [address, setAddress] = useState('');
  const [rtRw, setRtRw] = useState('');
  const [kelDesa, setKelDesa] = useState('Taroada');
  const [kecamatan, setKecamatan] = useState('Taroada');
  const [kabupaten, setKabupaten] = useState('Maros');
  const [applicantPhone, setApplicantPhone] = useState('');
  const [email, setEmail] = useState('');
  const [keperluan, setKeperluan] = useState('');
  const [asalSuratPengantar, setAsalSuratPengantar] = useState('');
  const [nomorSuratPengantar, setNomorSuratPengantar] = useState('');
  const [tanggalSuratPengantar, setTanggalSuratPengantar] = useState('');

  // Conditional dynamic form states
  const [religion, setReligion] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessActivity, setBusinessActivity] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [businessYear, setBusinessYear] = useState('');
  const [businessOwnerPhone, setBusinessOwnerPhone] = useState('');
  const [domisiliKkNumber, setDomisiliKkNumber] = useState('');
  const [domisiliKepalaKeluarga, setDomisiliKepalaKeluarga] = useState('');
  const [domisiliAddress, setDomisiliAddress] = useState('');
  const [kkNumber, setKkNumber] = useState('');
  const [nationality, setNationality] = useState('WNI');
  const [maritalStatus, setMaritalStatus] = useState('Belum Kawin');
  const [deathDay, setDeathDay] = useState('');
  const [deathDate, setDeathDate] = useState('');
  const [deathDayDate, setDeathDayDate] = useState('');
  const [burialDayDate, setBurialDayDate] = useState('');
  const [deathPlace, setDeathPlace] = useState('');
  const [deathCause, setDeathCause] = useState('');
  const [burialPlace, setBurialPlace] = useState('');
  const [deathDistrict, setDeathDistrict] = useState('Taroada');
  const [deathRegency, setDeathRegency] = useState('Maros');
  const [deathProvince, setDeathProvince] = useState('Sulawesi Selatan');
  const [deathApplicantName, setDeathApplicantName] = useState('');
  const [deathApplicantNik, setDeathApplicantNik] = useState('');
  const [deathApplicantRelation, setDeathApplicantRelation] = useState('');

  // Surat Pengantar Nikah (Orang Tua) states
  const [fatherName, setFatherName] = useState('');
  const [fatherNik, setFatherNik] = useState('');
  const [fatherBirthPlaceDate, setFatherBirthPlaceDate] = useState('');
  const [fatherNationality, setFatherNationality] = useState('WNI');
  const [fatherReligion, setFatherReligion] = useState('Islam');
  const [fatherJob, setFatherJob] = useState('');
  const [fatherAddress, setFatherAddress] = useState('');

  const [motherName, setMotherName] = useState('');
  const [motherNik, setMotherNik] = useState('');
  const [motherBirthPlaceDate, setMotherBirthPlaceDate] = useState('');
  const [motherNationality, setMotherNationality] = useState('WNI');
  const [motherReligion, setMotherReligion] = useState('Islam');
  const [motherJob, setMotherJob] = useState('');
  const [motherAddress, setMotherAddress] = useState('');

  // Search tracker states
  const [searchQuery, setSearchQuery] = useState('');
  const [searchedRequests, setSearchedRequests] = useState<LetterRequest[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isTracking, setIsTracking] = useState(false);

  const formatDateIndonesian = (dateStr?: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  // Word Document Generator (either .docx from template for SKTM/SKU, or fallback .doc)
  const generateWordDocument = async (req: LetterRequest) => {
    if (req.type === 'Surat Keterangan Usaha (SKU)' || req.type.includes('SKU')) {
      try {
        const response = await fetch(skuTemplateUrl);
        if (!response.ok) {
          throw new Error(`Gagal memuat template surat SKU: ${response.statusText}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        const zip = new PizZip(arrayBuffer);
        const doc = new Docxtemplater(zip, {
          paragraphLoop: true,
          linebreaks: true,
          delimiters: {
            start: '${',
            end: '}',
          },
        });

        // Format tanggal sekarang
        const dateNowFormatted = new Date().toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        });

        doc.render({
          nama_lengkap: req.applicantName || '',
          nik: req.applicantNik || '',
          tempat_lahir: req.birthPlace || '',
          tanggal_lahir: formatDateIndonesian(req.birthDate),
          jenis_kelamin: req.gender || '',
          status_kawin: req.maritalStatus || '',
          pekerjaan: req.job || '',
          alamat: req.address || '',
          rtrw: req.rtRw || '',
          kel_des: req.kelDesa || 'Taroada',
          kec: req.kecamatan || 'Taroada',
          agama: req.religion || '',
          asal_pengantar: req.asalSuratPengantar || '',
          no_pengantar: req.nomorSuratPengantar || '',
          tgl_pengantar: formatDateIndonesian(req.tanggalSuratPengantar),
          keperluan: req.keperluan || '',
          date_now: dateNowFormatted,
          kegiatan_usaha: req.businessActivity || '',
          nama_usaha: req.businessName || '',
          alamat_usaha: req.businessAddress || '',
          tahun_usaha: req.businessYear || '',
          no_hp: req.businessOwnerPhone || req.applicantPhone || '',
        });

        const out = doc.getZip().generate({
          type: 'blob',
          mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        });

        const url = URL.createObjectURL(out);
        const a = document.createElement('a');
        a.href = url;
        const cleanName = req.applicantName.replace(/[^a-zA-Z0-9]/g, '_');
        a.download = `Surat_Keterangan_Usaha_SKU_${cleanName}.docx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error('Error generating document:', error);
        alert('Terjadi kesalahan saat memproses template dokumen SKU. Silakan coba lagi.');
      }
      return;
    }

    if (req.type === 'Surat Keterangan Tidak Mampu (SKTM)' || req.type.includes('SKTM')) {
      try {
        const response = await fetch(sktmTemplateUrl);
        if (!response.ok) {
          throw new Error(`Gagal memuat template surat SKTM: ${response.statusText}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        const zip = new PizZip(arrayBuffer);
        const doc = new Docxtemplater(zip, {
          paragraphLoop: true,
          linebreaks: true,
          delimiters: {
            start: '${',
            end: '}',
          },
        });

        // Format tanggal sekarang
        const dateNowFormatted = new Date().toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        });

        doc.render({
          nama_lengkap: req.applicantName || '',
          nik: req.applicantNik || '',
          tempat_lahir: req.birthPlace || '',
          tanggal_lahir: formatDateIndonesian(req.birthDate),
          jenis_kelamin: req.gender || '',
          status_kawin: req.maritalStatus || '',
          pekerjaan: req.job || '',
          alamat: req.address || '',
          rtrw: req.rtRw || '',
          kel_des: req.kelDesa || 'Taroada',
          kec: req.kecamatan || 'Taroada',
          agama: req.religion || '',
          asal_pengantar: req.asalSuratPengantar || '',
          no_pengantar: req.nomorSuratPengantar || '',
          tgl_pengantar: formatDateIndonesian(req.tanggalSuratPengantar),
          keperluan: req.keperluan || '',
          date_now: dateNowFormatted,
        });

        const out = doc.getZip().generate({
          type: 'blob',
          mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        });

        const url = URL.createObjectURL(out);
        const a = document.createElement('a');
        a.href = url;
        const cleanName = req.applicantName.replace(/[^a-zA-Z0-9]/g, '_');
        a.download = `Surat_Keterangan_Tidak_Mampu_SKTM_${cleanName}.docx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error('Error generating document:', error);
        alert('Terjadi kesalahan saat memproses template dokumen SKTM. Silakan coba lagi.');
      }
      return;
    }

    if (req.type === 'Surat Keterangan Kematian' || req.type.includes('Kematian')) {
      try {
        const response = await fetch(skematianTemplateUrl);
        if (!response.ok) {
          throw new Error(`Gagal memuat template surat Kematian: ${response.statusText}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        const zip = new PizZip(arrayBuffer);
        const doc = new Docxtemplater(zip, {
          paragraphLoop: true,
          linebreaks: true,
          delimiters: {
            start: '${',
            end: '}',
          },
        });

        const dateNowFormatted = new Date().toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        });

        doc.render({
          nama_lengkap: req.applicantName || '',
          nik: req.applicantNik || '',
          tempat_lahir: req.birthPlace || '',
          tanggal_lahir: formatDateIndonesian(req.birthDate),
          jenis_kelamin: req.gender || '',
          status_kawin: req.maritalStatus || '',
          pekerjaan: req.job || '',
          alamat: req.address || '',
          rtrw: req.rtRw || '',
          kel_des: req.kelDesa || 'Taroada',
          kec: req.kecamatan || 'Taroada',
          kab: req.kabupaten || 'Maros',
          agama: req.religion || '',
          asal_pengantar: req.asalSuratPengantar || '',
          no_pengantar: req.nomorSuratPengantar || '',
          tgl_pengantar: formatDateIndonesian(req.tanggalSuratPengantar),
          keperluan: req.keperluan || '',
          date_now: dateNowFormatted,
          hari_tgl_wafat: req.deathDayDate || '',
          hari_tgl_dimakamkan: req.burialDayDate || '',
          tempat_wafat: req.deathPlace || '',
          sebab_meninggal: req.deathCause || '',
          tempat_dimakamkan: req.burialPlace || '',
          nama_pemohon: req.deathApplicantName || '',
          nik_pemohon: req.deathApplicantNik || '',
          hubungan_pemohon: req.deathApplicantRelation || '',
        });

        const out = doc.getZip().generate({
          type: 'blob',
          mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        });

        const url = URL.createObjectURL(out);
        const a = document.createElement('a');
        a.href = url;
        const cleanName = req.applicantName.replace(/[^a-zA-Z0-9]/g, '_');
        a.download = `Surat_Keterangan_Kematian_${cleanName}.docx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error('Error generating document:', error);
        alert('Terjadi kesalahan saat memproses template dokumen Kematian. Silakan coba lagi.');
      }
      return;
    }

    if (req.type === 'Surat Keterangan Domisili' || req.type.includes('Domisili')) {
      try {
        const response = await fetch(skdomTemplateUrl);
        if (!response.ok) {
          throw new Error(`Gagal memuat template surat Domisili: ${response.statusText}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        const zip = new PizZip(arrayBuffer);
        const doc = new Docxtemplater(zip, {
          paragraphLoop: true,
          linebreaks: true,
          delimiters: {
            start: '${',
            end: '}',
          },
        });

        const dateNowFormatted = new Date().toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        });

        doc.render({
          nama_lengkap: req.applicantName || '',
          nik: req.applicantNik || '',
          tempat_lahir: req.birthPlace || '',
          tanggal_lahir: formatDateIndonesian(req.birthDate),
          jenis_kelamin: req.gender || '',
          status_kawin: req.maritalStatus || '',
          pekerjaan: req.job || '',
          alamat: req.address || '',
          rtrw: req.rtRw || '',
          kel_des: req.kelDesa || 'Taroada',
          kec: req.kecamatan || 'Taroada',
          kabkot: req.kabupaten || 'Maros',
          agama: req.religion || '',
          keperluan: req.keperluan || '',
          no_kk: req.domisiliKkNumber || req.kkNumber || '',
          kepala_kel: req.domisiliKepalaKeluarga || '',
          alamat_dom: req.domisiliAddress || req.address || '',
          date_now: dateNowFormatted,
        });

        const out = doc.getZip().generate({
          type: 'blob',
          mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        });

        const url = URL.createObjectURL(out);
        const a = document.createElement('a');
        a.href = url;
        const cleanName = req.applicantName.replace(/[^a-zA-Z0-9]/g, '_');
        a.download = `Surat_Keterangan_Domisili_${cleanName}.docx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error('Error generating document:', error);
        alert('Terjadi kesalahan saat memproses template dokumen Domisili. Silakan coba lagi.');
      }
      return;
    }

    if (req.type === 'Surat Pengantar Nikah' || req.type.includes('Nikah')) {
      try {
        const response = await fetch(nikahTemplateUrl);
        if (!response.ok) {
          throw new Error(`Gagal memuat template surat Nikah: ${response.statusText}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        const zip = new PizZip(arrayBuffer);
        const doc = new Docxtemplater(zip, {
          paragraphLoop: true,
          linebreaks: true,
          delimiters: {
            start: '${',
            end: '}',
          },
        });

        const dateNowFormatted = new Date().toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        });

        const isMale = (req.gender || '').toLowerCase().includes('laki');
        const isFemale = (req.gender || '').toLowerCase().includes('perempuan');

        const statusKawinLk = isMale ? (req.maritalStatus || '') : '';
        const statusKawinPr = isFemale ? (req.maritalStatus || '') : '';

        doc.render({
          nama_lengkap: req.applicantName || '',
          nik: req.applicantNik || '',
          tempat_lahir: req.birthPlace || '',
          tanggal_lahir: formatDateIndonesian(req.birthDate),
          jenis_kelamin: req.gender || '',
          status_kawin: req.maritalStatus || '',
          status_kawin_lk: statusKawinLk,
          status_kawin_pr: statusKawinPr,
          pekerjaan: req.job || '',
          alamat: req.address || '',
          rtrw: req.rtRw || '',
          kel_des: req.kelDesa || 'Taroada',
          kec: req.kecamatan || 'Taroada',
          kab: req.kabupaten || 'Maros',
          warganegara: req.nationality || 'WNI',
          agama: req.religion || '',
          asal_pengantar: req.asalSuratPengantar || '',
          no_pengantar: req.nomorSuratPengantar || '',
          tgl_pengantar: formatDateIndonesian(req.tanggalSuratPengantar),
          keperluan: req.keperluan || '',
          date_now: dateNowFormatted,
          
          // Data Ayah Kandung
          nama_bapak: req.fatherName || '',
          nik_bapak: req.fatherNik || '',
          ttl_bapak: req.fatherBirthPlaceDate || '',
          kewarganegaraan_bapak: req.fatherNationality || 'WNI',
          agama_bapak: req.fatherReligion || '',
          pekerjaan_bapak: req.fatherJob || '',
          alamat_bapak: req.fatherAddress || '',

          // Data Ibu Kandung
          nama_ibu: req.motherName || '',
          nik_ibu: req.motherNik || '',
          ttl_ibu: req.motherBirthPlaceDate || '',
          kewarganegaraan_ibu: req.motherNationality || 'WNI',
          agama_ibu: req.motherReligion || '',
          pekerjaan_ibu: req.motherJob || '',
          alamat_ibu: req.motherAddress || '',
        });

        const out = doc.getZip().generate({
          type: 'blob',
          mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        });

        const url = URL.createObjectURL(out);
        const a = document.createElement('a');
        a.href = url;
        const cleanName = req.applicantName.replace(/[^a-zA-Z0-9]/g, '_');
        a.download = `Surat_Pengantar_Nikah_${cleanName}.docx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error('Error generating document:', error);
        alert('Terjadi kesalahan saat memproses template dokumen Nikah. Silakan coba lagi.');
      }
      return;
    }

    const documentHtml = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <title>${req.type}</title>
        <!--[if gte mso 9]>
        <xml>
          <w:WordDocument>
            <w:View>Print</w:View>
            <w:Zoom>100</w:Zoom>
            <w:DoNotOptimizeForBrowser/>
          </w:WordDocument>
        </xml>
        <![endif]-->
        <style>
          body { font-family: 'Times New Roman', Times, serif; line-height: 1.6; margin: 90px; color: #000000; }
          .kop-surat { text-align: center; border-bottom: 4px double #000000; padding-bottom: 12px; margin-bottom: 25px; }
          .kop-surat h2 { margin: 0; font-size: 14pt; font-weight: bold; text-transform: uppercase; }
          .kop-surat h1 { margin: 0; font-size: 16pt; font-weight: bold; text-transform: uppercase; }
          .kop-surat p { margin: 2px 0; font-size: 10pt; font-style: italic; }
          .nomor-surat { text-align: center; margin-bottom: 30px; }
          .nomor-surat h3 { margin: 0; font-size: 12pt; font-weight: bold; text-decoration: underline; text-transform: uppercase; }
          .nomor-surat p { margin: 5px 0 0 0; font-size: 11pt; }
          .pembuka { text-indent: 40px; text-align: justify; font-size: 11pt; margin-bottom: 15px; }
          .biodata-table { width: 100%; margin-left: 30px; margin-right: 30px; margin-top: 15px; margin-bottom: 15px; border-collapse: collapse; }
          .biodata-table td { padding: 4px 6px; font-size: 11pt; vertical-align: top; }
          .biodata-table td.label { width: 30%; }
          .biodata-table td.col { width: 3%; text-align: center; }
          .biodata-table td.val { width: 67%; }
          .penutup { text-indent: 40px; text-align: justify; font-size: 11pt; margin-top: 15px; margin-bottom: 35px; }
          .ttd-table { width: 100%; margin-top: 40px; }
          .ttd-table td { font-size: 11pt; }
          .signature-space { height: 75px; }
        </style>
      </head>
      <body>
        <div class="kop-surat">
          <h2>PEMERINTAH KABUPATEN MAROS</h2>
          <h2>KECAMATAN TAROADA</h2>
          <h1>KELURAHAN TAROADA</h1>
          <p>Alamat: Jl. Poros Maros-Makassar KM. 24, Taroada, Kec. Turikale, Kab. Maros, Sulawesi Selatan 90516</p>
        </div>

        <div class="nomor-surat">
          <h3>${req.type.toUpperCase()}</h3>
          <p>Nomor: 140 / ${Math.floor(100 + Math.random() * 900)} / TRD / VII / 2026</p>
        </div>

        <p class="pembuka">
          Yang bertanda tangan di bawah ini, Lurah Taroada, Kecamatan Turikale, Kabupaten Maros, menerangkan dengan sebenarnya bahwa:
        </p>

        <table class="biodata-table">
          <tr>
            <td class="label">Nama Lengkap</td>
            <td class="col">:</td>
            <td class="val"><b>${req.applicantName.toUpperCase()}</b></td>
          </tr>
          <tr>
            <td class="label">NIK</td>
            <td class="col">:</td>
            <td class="val">${req.applicantNik}</td>
          </tr>
          ${req.kkNumber ? `
          <tr>
            <td class="label">No. Kartu Keluarga (KK)</td>
            <td class="col">:</td>
            <td class="val">${req.kkNumber}</td>
          </tr>
          ` : ''}
          <tr>
            <td class="label">Tempat, Tanggal Lahir</td>
            <td class="col">:</td>
            <td class="val">${req.birthPlace || '-'}, ${req.birthDate ? new Date(req.birthDate).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' }) : '-'}</td>
          </tr>
          <tr>
            <td class="label">Jenis Kelamin</td>
            <td class="col">:</td>
            <td class="val">${req.gender || '-'}</td>
          </tr>
          ${req.religion ? `
          <tr>
            <td class="label">Agama</td>
            <td class="col">:</td>
            <td class="val">${req.religion}</td>
          </tr>
          ` : ''}
          ${req.nationality ? `
          <tr>
            <td class="label">Kewarganegaraan</td>
            <td class="col">:</td>
            <td class="val">${req.nationality}</td>
          </tr>
          ` : ''}
          ${req.maritalStatus ? `
          <tr>
            <td class="label">Status Perkawinan</td>
            <td class="col">:</td>
            <td class="val">${req.maritalStatus}</td>
          </tr>
          ` : ''}
          <tr>
            <td class="label">Pekerjaan</td>
            <td class="col">:</td>
            <td class="val">${req.job || '-'}</td>
          </tr>
          <tr>
            <td class="label">Alamat</td>
            <td class="col">:</td>
            <td class="val">${req.address || '-'}${req.rtRw ? `, RT/RW ${req.rtRw}` : ''}${req.kelDesa ? `, Kel. ${req.kelDesa}` : ''}${req.kecamatan ? `, Kec. ${req.kecamatan}` : ''}${req.kabupaten ? `, Kab/Kota ${req.kabupaten}` : ''}</td>
          </tr>
          ${req.domisiliKkNumber ? `
          <tr>
            <td class="label">No. KK Domisili</td>
            <td class="col">:</td>
            <td class="val">${req.domisiliKkNumber}</td>
          </tr>
          ` : ''}
          ${req.domisiliKepalaKeluarga ? `
          <tr>
            <td class="label">Nama Kepala Keluarga</td>
            <td class="col">:</td>
            <td class="val">${req.domisiliKepalaKeluarga}</td>
          </tr>
          ` : ''}
          ${req.domisiliAddress ? `
          <tr>
            <td class="label">Alamat Domisili</td>
            <td class="col">:</td>
            <td class="val">${req.domisiliAddress}</td>
          </tr>
          ` : ''}
          ${req.businessName ? `
          <tr>
            <td class="label">Nama Usaha</td>
            <td class="col">:</td>
            <td class="val"><b>${req.businessName}</b></td>
          </tr>
          ` : ''}
          ${req.businessActivity ? `
          <tr>
            <td class="label">Kegiatan Usaha</td>
            <td class="col">:</td>
            <td class="val">${req.businessActivity}</td>
          </tr>
          ` : ''}
          ${req.businessAddress ? `
          <tr>
            <td class="label">Alamat Usaha</td>
            <td class="col">:</td>
            <td class="val">${req.businessAddress}</td>
          </tr>
          ` : ''}
          ${req.businessYear ? `
          <tr>
            <td class="label">Tahun Berdiri Usaha</td>
            <td class="col">:</td>
            <td class="val">${req.businessYear}</td>
          </tr>
          ` : ''}
          ${req.businessOwnerPhone ? `
          <tr>
            <td class="label">No. HP Pemilik Usaha</td>
            <td class="col">:</td>
            <td class="val">${req.businessOwnerPhone}</td>
          </tr>
          ` : ''}
          <tr>
            <td class="label">No. HP / WhatsApp</td>
            <td class="col">:</td>
            <td class="val">${req.applicantPhone}</td>
          </tr>
          <tr>
            <td class="label">Email</td>
            <td class="col">:</td>
            <td class="val">${req.email || '-'}</td>
          </tr>
        </table>

        ${req.type.includes('Kematian') ? `
        <p class="pembuka">Telah dinyatakan meninggal dunia pada:</p>
        <table class="biodata-table">
          <tr>
            <td class="label">Hari Kematian</td>
            <td class="col">:</td>
            <td class="val"><b>${req.deathDay || '-'}</b></td>
          </tr>
          <tr>
            <td class="label">Tanggal Kematian</td>
            <td class="col">:</td>
            <td class="val"><b>${req.deathDate ? new Date(req.deathDate).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' }) : '-'}</b></td>
          </tr>
          <tr>
            <td class="label">Sebab Kematian</td>
            <td class="col">:</td>
            <td class="val">${req.deathCause || '-'}</td>
          </tr>
          <tr>
            <td class="label">Tempat Dikebumikan</td>
            <td class="col">:</td>
            <td class="val">${req.burialPlace || '-'}</td>
          </tr>
          <tr>
            <td class="label">Lokasi Kematian</td>
            <td class="col">:</td>
            <td class="val">Kecamatan ${req.deathDistrict || '-'}, Kabupaten/Kota ${req.deathRegency || '-'}, Provinsi ${req.deathProvince || '-'}</td>
          </tr>
        </table>
        ` : ''}

        ${(req.type.includes('Nikah') || req.fatherName) ? `
        <p class="pembuka" style="font-weight: bold; margin-top: 15px; margin-bottom: 5px;">I. DATA AYAH KANDUNG</p>
        <table class="biodata-table">
          <tr>
            <td class="label">Nama Lengkap Bapak</td>
            <td class="col">:</td>
            <td class="val"><b>${(req.fatherName || '-').toUpperCase()}</b></td>
          </tr>
          <tr>
            <td class="label">NIK Bapak</td>
            <td class="col">:</td>
            <td class="val">${req.fatherNik || '-'}</td>
          </tr>
          <tr>
            <td class="label">Tempat, Tanggal Lahir</td>
            <td class="col">:</td>
            <td class="val">${req.fatherBirthPlaceDate || '-'}</td>
          </tr>
          <tr>
            <td class="label">Kewarganegaraan</td>
            <td class="col">:</td>
            <td class="val">${req.fatherNationality || 'WNI'}</td>
          </tr>
          <tr>
            <td class="label">Agama</td>
            <td class="col">:</td>
            <td class="val">${req.fatherReligion || '-'}</td>
          </tr>
          <tr>
            <td class="label">Pekerjaan</td>
            <td class="col">:</td>
            <td class="val">${req.fatherJob || '-'}</td>
          </tr>
          <tr>
            <td class="label">Alamat</td>
            <td class="col">:</td>
            <td class="val">${req.fatherAddress || '-'}</td>
          </tr>
        </table>

        <p class="pembuka" style="font-weight: bold; margin-top: 15px; margin-bottom: 5px;">II. DATA IBU KANDUNG</p>
        <table class="biodata-table">
          <tr>
            <td class="label">Nama Lengkap Ibu</td>
            <td class="col">:</td>
            <td class="val"><b>${(req.motherName || '-').toUpperCase()}</b></td>
          </tr>
          <tr>
            <td class="label">NIK Ibu</td>
            <td class="col">:</td>
            <td class="val">${req.motherNik || '-'}</td>
          </tr>
          <tr>
            <td class="label">Tempat, Tanggal Lahir</td>
            <td class="col">:</td>
            <td class="val">${req.motherBirthPlaceDate || '-'}</td>
          </tr>
          <tr>
            <td class="label">Kewarganegaraan</td>
            <td class="col">:</td>
            <td class="val">${req.motherNationality || 'WNI'}</td>
          </tr>
          <tr>
            <td class="label">Agama</td>
            <td class="col">:</td>
            <td class="val">${req.motherReligion || '-'}</td>
          </tr>
          <tr>
            <td class="label">Pekerjaan</td>
            <td class="col">:</td>
            <td class="val">${req.motherJob || '-'}</td>
          </tr>
          <tr>
            <td class="label">Alamat</td>
            <td class="col">:</td>
            <td class="val">${req.motherAddress || '-'}</td>
          </tr>
        </table>
        ` : ''}

        <p class="pembuka">
          Berdasarkan berkas administrasi dan data kependudukan yang ada, nama tersebut di atas benar merupakan warga Kelurahan Taroada yang berkelakuan baik serta tertib administrasi. Surat pengantar ini diterbitkan secara mandiri melalui Portal Layanan Digital Kelurahan Taroada untuk dipergunakan sebagaimana mestinya, khususnya untuk kepentingan pengurusan berkas administrasi.
        </p>

        <p class="penutup">
          Demikian surat keterangan pengantar ini dibuat dengan sebenarnya agar dapat dipergunakan dengan penuh tanggung jawab.
        </p>

        <table class="ttd-table">
          <tr>
            <td style="width: 55%;"></td>
            <td style="width: 45%; text-align: center;">
              <p>Taroada, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              <p>An. Lurah Taroada</p>
              <p>Sekretaris Lurah,</p>
              <div class="signature-space"></div>
              <p><b><u>ASRIADI, S.STP.</u></b></p>
              <p>Pangkat: Penata Muda Tk. I</p>
              <p>NIP. 19891204 201101 1 001</p>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + documentHtml], {
      type: 'application/msword'
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const cleanName = req.applicantName.replace(/[^a-zA-Z0-9]/g, '_');
    const cleanType = req.type.includes('SKU') ? 'SKU' : 
                      req.type.includes('SKTM') ? 'SKTM' : 
                      req.type.includes('Domisili') ? 'Domisili' : 
                      req.type.includes('Kematian') ? 'Kematian' : 'Beda_Nama';
    a.download = `Surat_Pengantar_${cleanType}_${cleanName}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Handle Submit Form
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Validations
    if (!applicantName || !applicantNik || !applicantPhone || !address || !rtRw || !kelDesa || !kecamatan || !kabupaten) {
      alert('Mohon isi seluruh kolom formulir pengajuan.');
      return;
    }

    if (applicantNik.length !== 16 || isNaN(Number(applicantNik))) {
      alert('NIK harus berupa 16 digit angka yang valid.');
      return;
    }

    // Create request
    const trackingCode = `TRK-${Math.floor(100000 + Math.random() * 900000)}`;
    const fullAddress = `${address}, RT/RW ${rtRw}, Kel. ${kelDesa}, Kec. ${kecamatan}, Kab/Kota ${kabupaten}`;

    const newRequest: LetterRequest = {
      id: `letter-${Date.now()}`,
      trackingCode,
      type: letterType as any,
      applicantName,
      applicantNik,
      applicantPhone,
      details: `Alamat: ${fullAddress}. Pekerjaan: ${job}. Dipergunakan untuk pengurusan dokumen administrasi ${letterType}.`,
      status: 'Pending',
      createdAt: new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' }),
      birthPlace,
      birthDate,
      gender,
      job,
      address,
      rtRw,
      kelDesa,
      kecamatan,
      kabupaten,
      email,
      keperluan,
      asalSuratPengantar,
      nomorSuratPengantar,
      tanggalSuratPengantar,
      religion: religion || undefined,
      businessName: letterType === 'Surat Keterangan Usaha (SKU)' ? businessName : undefined,
      businessActivity: letterType === 'Surat Keterangan Usaha (SKU)' ? businessActivity : undefined,
      businessAddress: letterType === 'Surat Keterangan Usaha (SKU)' ? businessAddress : undefined,
      businessYear: letterType === 'Surat Keterangan Usaha (SKU)' ? businessYear : undefined,
      businessOwnerPhone: letterType === 'Surat Keterangan Usaha (SKU)' ? businessOwnerPhone : undefined,
      domisiliKkNumber: letterType === 'Surat Keterangan Domisili' ? domisiliKkNumber : undefined,
      domisiliKepalaKeluarga: letterType === 'Surat Keterangan Domisili' ? domisiliKepalaKeluarga : undefined,
      domisiliAddress: letterType === 'Surat Keterangan Domisili' ? domisiliAddress : undefined,
      kkNumber: letterType === 'Surat Keterangan Kematian' ? kkNumber : undefined,
      nationality: letterType === 'Surat Keterangan Kematian' ? nationality : undefined,
      maritalStatus: maritalStatus,
      deathDay: letterType === 'Surat Keterangan Kematian' ? deathDay : undefined,
      deathDate: letterType === 'Surat Keterangan Kematian' ? deathDate : undefined,
      deathDayDate: letterType === 'Surat Keterangan Kematian' ? deathDayDate : undefined,
      burialDayDate: letterType === 'Surat Keterangan Kematian' ? burialDayDate : undefined,
      deathPlace: letterType === 'Surat Keterangan Kematian' ? deathPlace : undefined,
      deathCause: letterType === 'Surat Keterangan Kematian' ? deathCause : undefined,
      burialPlace: letterType === 'Surat Keterangan Kematian' ? burialPlace : undefined,
      deathDistrict: letterType === 'Surat Keterangan Kematian' ? deathDistrict : undefined,
      deathRegency: letterType === 'Surat Keterangan Kematian' ? deathRegency : undefined,
      deathProvince: letterType === 'Surat Keterangan Kematian' ? deathProvince : undefined,
      deathApplicantName: letterType === 'Surat Keterangan Kematian' ? deathApplicantName : undefined,
      deathApplicantNik: letterType === 'Surat Keterangan Kematian' ? deathApplicantNik : undefined,
      deathApplicantRelation: letterType === 'Surat Keterangan Kematian' ? deathApplicantRelation : undefined,
      fatherName: letterType === 'Surat Pengantar Nikah' ? fatherName : undefined,
      fatherNik: letterType === 'Surat Pengantar Nikah' ? fatherNik : undefined,
      fatherBirthPlaceDate: letterType === 'Surat Pengantar Nikah' ? fatherBirthPlaceDate : undefined,
      fatherNationality: letterType === 'Surat Pengantar Nikah' ? fatherNationality : undefined,
      fatherReligion: letterType === 'Surat Pengantar Nikah' ? fatherReligion : undefined,
      fatherJob: letterType === 'Surat Pengantar Nikah' ? fatherJob : undefined,
      fatherAddress: letterType === 'Surat Pengantar Nikah' ? fatherAddress : undefined,
      motherName: letterType === 'Surat Pengantar Nikah' ? motherName : undefined,
      motherNik: letterType === 'Surat Pengantar Nikah' ? motherNik : undefined,
      motherBirthPlaceDate: letterType === 'Surat Pengantar Nikah' ? motherBirthPlaceDate : undefined,
      motherNationality: letterType === 'Surat Pengantar Nikah' ? motherNationality : undefined,
      motherReligion: letterType === 'Surat Pengantar Nikah' ? motherReligion : undefined,
      motherJob: letterType === 'Surat Pengantar Nikah' ? motherJob : undefined,
      motherAddress: letterType === 'Surat Pengantar Nikah' ? motherAddress : undefined,
    };

    onAddRequest(newRequest);

    // Download document automatically
    await generateWordDocument(newRequest);

    // Reset Form
    setApplicantName('');
    setApplicantNik('');
    setBirthPlace('');
    setBirthDate('');
    setGender('Pilih');
    setJob('');
    setAddress('');
    setRtRw('');
    setKelDesa('Taroada');
    setKecamatan('Taroada');
    setKabupaten('Maros');
    setApplicantPhone('');
    setEmail('');
    setKeperluan('');
    setAsalSuratPengantar('');
    setNomorSuratPengantar('');
    setTanggalSuratPengantar('');
    setReligion('');
    setBusinessName('');
    setBusinessActivity('');
    setBusinessAddress('');
    setBusinessYear('');
    setBusinessOwnerPhone('');
    setDomisiliKkNumber('');
    setDomisiliKepalaKeluarga('');
    setDomisiliAddress('');
    setKkNumber('');
    setNationality('WNI');
    setMaritalStatus('Belum Kawin');
    setDeathDay('');
    setDeathDate('');
    setDeathDayDate('');
    setBurialDayDate('');
    setDeathPlace('');
    setDeathCause('');
    setBurialPlace('');
    setDeathDistrict('Taroada');
    setDeathRegency('Maros');
    setDeathProvince('Sulawesi Selatan');
    setDeathApplicantName('');
    setDeathApplicantNik('');
    setDeathApplicantRelation('');
    setFatherName('');
    setFatherNik('');
    setFatherBirthPlaceDate('');
    setFatherNationality('WNI');
    setFatherReligion('Islam');
    setFatherJob('');
    setFatherAddress('');
    setMotherName('');
    setMotherNik('');
    setMotherBirthPlaceDate('');
    setMotherNationality('WNI');
    setMotherReligion('Islam');
    setMotherJob('');
    setMotherAddress('');
  };

  // Handle Track Request — looked up server-side via RPC so the public page
  // never has to load every citizen's letter requests (NIK/phone/address) to
  // filter client-side.
  const handleTrack = async (e: FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      alert('Mohon masukkan NIK atau Kode Pelacakan Anda.');
      return;
    }

    setIsTracking(true);
    const { data, error } = await getSupabase().rpc('get_letter_request_status', {
      p_query: searchQuery.trim(),
    });
    setIsTracking(false);

    if (error) {
      alert(`Gagal melacak permohonan: ${error.message}`);
      return;
    }

    const results = ((data || []) as any[]).map(row => row.data as LetterRequest);
    setSearchedRequests(results);
    setHasSearched(true);
  };

  return (
    <div className="py-12 bg-slate-50 min-h-[600px]" id="layanan-surat-root">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">

        {/* ==================== FORM PENGAJUAN ==================== */}
        <div className="space-y-6" id="form-submission-view">
            {/* Title & Subtitle (outside of the white card as shown in image) */}
            <div className="flex flex-col sm:flex-row items-start gap-3 mb-2 animate-in fade-in slide-in-from-top-4 duration-300">
              {/* Purple/Lavender sheet icon */}
              <div className="p-2.5 bg-purple-50 text-purple-500 rounded-xl shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                  Formulir Permohonan Surat
                </h3>
                <p className="text-sm text-gray-500 font-medium">
                  Silakan isi data dengan lengkap untuk membuat surat pengantar dari desa.
                </p>
              </div>
            </div>

            {/* White Card container */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-6 sm:p-10 rounded-2xl shadow-xs border border-slate-100 space-y-6"
            >
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Jenis Surat Selector */}
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Jenis Surat</label>
                  <div className="relative">
                    <select
                      value={letterType}
                      onChange={(e) => setLetterType(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white font-medium text-gray-800 cursor-pointer appearance-none"
                    >
                      <option value="Surat Keterangan Tidak Mampu (SKTM)">Surat Keterangan Tidak Mampu (SKTM)</option>
                      <option value="Surat Keterangan Usaha (SKU)">Surat Keterangan Usaha (SKU)</option>
                      <option value="Surat Keterangan Domisili">Surat Keterangan Domisili</option>
                      <option value="Surat Keterangan Kematian">Surat Keterangan Kematian</option>
                      <option value="Surat Pengantar Nikah">Surat Pengantar Nikah</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                        <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Grid Inputs */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Nama Lengkap */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Nama Lengkap {letterType === 'Surat Keterangan Kematian' ? 'Alm.' : ''}
                    </label>
                    <input
                      type="text"
                      placeholder={letterType === 'Surat Keterangan Kematian' ? "Masukkan nama lengkap Alm. sesuai KTP..." : "Masukkan nama lengkap sesuai KTP..."}
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                      required
                    />
                  </div>

                  {/* NIK */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      NIK {letterType === 'Surat Keterangan Kematian' ? 'Alm.' : ''}
                    </label>
                    <input
                      type="text"
                      maxLength={16}
                      placeholder={letterType === 'Surat Keterangan Kematian' ? "Masukkan 16 digit NIK Alm...." : "Masukkan 16 digit NIK..."}
                      value={applicantNik}
                      onChange={(e) => setApplicantNik(e.target.value.replace(/\D/g, ''))}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                      required
                    />
                  </div>

                  {/* Tempat Lahir */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Tempat Lahir {letterType === 'Surat Keterangan Kematian' ? 'Alm.' : ''}
                    </label>
                    <input
                      type="text"
                      placeholder={letterType === 'Surat Keterangan Kematian' ? "Masukkan tempat lahir Alm...." : "Masukkan tempat lahir..."}
                      value={birthPlace}
                      onChange={(e) => setBirthPlace(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                      required
                    />
                  </div>

                  {/* Tanggal Lahir */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Tanggal Lahir {letterType === 'Surat Keterangan Kematian' ? 'Alm.' : ''}
                    </label>
                    <input
                      type="date"
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                      required
                    />
                  </div>

                  {/* Jenis Kelamin */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Jenis Kelamin {letterType === 'Surat Keterangan Kematian' ? 'Alm.' : ''}
                    </label>
                    <div className="relative">
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800 cursor-pointer appearance-none"
                      >
                        <option value="Pilih">Pilih</option>
                        <option value="Laki-laki">Laki-laki</option>
                        <option value="Perempuan">Perempuan</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                          <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Status Perkawinan */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Status Perkawinan {letterType === 'Surat Keterangan Kematian' ? 'Alm.' : ''}
                    </label>
                    <div className="relative">
                      <select
                        value={maritalStatus}
                        onChange={(e) => setMaritalStatus(e.target.value)}
                        className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800 cursor-pointer appearance-none"
                        required
                      >
                        <option value="Belum Kawin">Belum Kawin</option>
                        <option value="Cerai Hidup">Cerai Hidup</option>
                        <option value="Cerai Mati">Cerai Mati</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                          <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Pekerjaan */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Pekerjaan {letterType === 'Surat Keterangan Kematian' ? 'Alm.' : ''}
                    </label>
                    <input
                      type="text"
                      placeholder={letterType === 'Surat Keterangan Kematian' ? "Masukkan pekerjaan Alm...." : "Masukkan pekerjaan..."}
                      value={job}
                      onChange={(e) => setJob(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                      required
                    />
                  </div>

                  {/* Agama */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Agama {letterType === 'Surat Keterangan Kematian' ? 'Alm.' : ''}
                    </label>
                    <div className="relative">
                      <select
                        value={religion}
                        onChange={(e) => setReligion(e.target.value)}
                        className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800 cursor-pointer appearance-none"
                        required
                      >
                        <option value="">-- Pilih Agama --</option>
                        <option value="Islam">Islam</option>
                        <option value="Kristen Protestan">Kristen Protestan</option>
                        <option value="Kristen Katolik">Kristen Katolik</option>
                        <option value="Hindu">Hindu</option>
                        <option value="Buddha">Buddha</option>
                        <option value="Khonghucu">Khonghucu</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                          <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Alamat (restructured with sub-details) */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Alamat (Nama Jalan / No. Rumah / Dusun)</label>
                    <input
                      type="text"
                      placeholder="Contoh: Jl. Poros Maros, No. 24"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                      required
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">RT/RW</label>
                      <input
                        type="text"
                        placeholder="Contoh: 002/001"
                        value={rtRw}
                        onChange={(e) => setRtRw(e.target.value)}
                        className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Kelurahan / Desa</label>
                      <input
                        type="text"
                        placeholder="Contoh: Taroada"
                        value={kelDesa}
                        onChange={(e) => setKelDesa(e.target.value)}
                        className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Kecamatan</label>
                      <input
                        type="text"
                        placeholder="Contoh: Taroada"
                        value={kecamatan}
                        onChange={(e) => setKecamatan(e.target.value)}
                        className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Kabupaten / Kota</label>
                      <input
                        type="text"
                        placeholder="Contoh: Maros"
                        value={kabupaten}
                        onChange={(e) => setKabupaten(e.target.value)}
                        className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Asal, Nomor & Tanggal Surat Pengantar */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Asal Surat Pengantar</label>
                    <input
                      type="text"
                      placeholder="Ketua RT 02 RW 03"
                      value={asalSuratPengantar}
                      onChange={(e) => setAsalSuratPengantar(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nomor Surat Pengantar</label>
                    <input
                      type="text"
                      placeholder="001/RT.01/VII/2026"
                      value={nomorSuratPengantar}
                      onChange={(e) => setNomorSuratPengantar(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Tanggal Surat Pengantar</label>
                    <input
                      type="date"
                      value={tanggalSuratPengantar}
                      onChange={(e) => setTanggalSuratPengantar(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                    />
                  </div>
                </div>

                {/* DYNAMIC ADDITIONAL FIELDS SECTION */}
                {(letterType === 'Surat Keterangan Usaha (SKU)' ||
                  letterType === 'Surat Keterangan Domisili' ||
                  letterType === 'Surat Keterangan Kematian' ||
                  letterType === 'Surat Pengantar Nikah') && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-6 bg-slate-50 border border-slate-200 rounded-xl space-y-4 shadow-xs"
                  >
                    <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-200 pb-2">
                      <span>📝</span> Informasi Tambahan Khusus{letterType === 'Surat Pengantar Nikah' ? '' : ` ${letterType === 'Surat Keterangan Usaha (SKU)' ? 'SKU' : letterType === 'Surat Keterangan Domisili' ? 'Domisili' : 'Surat Kematian'}`}
                    </h4>

                    {letterType === 'Surat Pengantar Nikah' && (
                      <div className="space-y-6">
                        {/* ================= DATA BAPAK ================= */}
                        <div className="p-5 sm:p-6 bg-blue-50/70 border border-blue-200 rounded-xl space-y-4">
                          <div className="flex items-center justify-between border-b border-blue-200 pb-2.5">
                            <h4 className="text-sm font-bold text-blue-900 flex items-center gap-2">
                              <span>👨</span>
                              Data Ayah Kandung
                            </h4>
                            <span className="text-xs font-semibold text-blue-700 bg-blue-100 px-2.5 py-1 rounded-full">
                              Surat Pengantar Nikah
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Nama Lengkap Bapak */}
                            <div>
                              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1">
                                Nama Lengkap Bapak
                              </label>
                              <input
                                type="text"
                                placeholder="Masukkan nama lengkap bapak..."
                                value={fatherName}
                                onChange={(e) => setFatherName(e.target.value)}
                                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                                required={letterType === 'Surat Pengantar Nikah'}
                              />
                            </div>

                            {/* NIK Bapak */}
                            <div>
                              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1">
                                NIK
                              </label>
                              <input
                                type="text"
                                maxLength={16}
                                placeholder="16 digit NIK bapak..."
                                value={fatherNik}
                                onChange={(e) => setFatherNik(e.target.value.replace(/\D/g, ''))}
                                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                                required={letterType === 'Surat Pengantar Nikah'}
                              />
                            </div>

                            {/* Tempat Tanggal Lahir Bapak */}
                            <div>
                              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1">
                                Tempat Tanggal Lahir
                              </label>
                              <input
                                type="text"
                                placeholder="Contoh: Maros, 12 Mei 1970"
                                value={fatherBirthPlaceDate}
                                onChange={(e) => setFatherBirthPlaceDate(e.target.value)}
                                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                                required={letterType === 'Surat Pengantar Nikah'}
                              />
                            </div>

                            {/* Kewarganegaraan Bapak */}
                            <div>
                              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1">
                                Kewarganegaraan
                              </label>
                              <input
                                type="text"
                                placeholder="Contoh: WNI"
                                value={fatherNationality}
                                onChange={(e) => setFatherNationality(e.target.value)}
                                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                                required={letterType === 'Surat Pengantar Nikah'}
                              />
                            </div>

                            {/* Agama Bapak */}
                            <div>
                              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1">
                                Agama
                              </label>
                              <select
                                value={fatherReligion}
                                onChange={(e) => setFatherReligion(e.target.value)}
                                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800 cursor-pointer"
                                required={letterType === 'Surat Pengantar Nikah'}
                              >
                                <option value="Islam">Islam</option>
                                <option value="Kristen Protestan">Kristen Protestan</option>
                                <option value="Kristen Katolik">Kristen Katolik</option>
                                <option value="Hindu">Hindu</option>
                                <option value="Buddha">Buddha</option>
                                <option value="Khonghucu">Khonghucu</option>
                              </select>
                            </div>

                            {/* Pekerjaan Bapak */}
                            <div>
                              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1">
                                Pekerjaan
                              </label>
                              <input
                                type="text"
                                placeholder="Contoh: Wiraswasta / PNS..."
                                value={fatherJob}
                                onChange={(e) => setFatherJob(e.target.value)}
                                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                                required={letterType === 'Surat Pengantar Nikah'}
                              />
                            </div>

                            {/* Alamat Bapak */}
                            <div className="md:col-span-2">
                              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1">
                                Alamat
                              </label>
                              <input
                                type="text"
                                placeholder="Masukkan alamat lengkap bapak..."
                                value={fatherAddress}
                                onChange={(e) => setFatherAddress(e.target.value)}
                                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                                required={letterType === 'Surat Pengantar Nikah'}
                              />
                            </div>
                          </div>
                        </div>

                        {/* ================= DATA IBU ================= */}
                        <div className="p-5 sm:p-6 bg-pink-50/70 border border-pink-200 rounded-xl space-y-4">
                          <div className="flex items-center justify-between border-b border-pink-200 pb-2.5">
                            <h4 className="text-sm font-bold text-pink-900 flex items-center gap-2">
                              <span>👩</span>
                              Data Ibu Kandung
                            </h4>
                            <span className="text-xs font-semibold text-pink-700 bg-pink-100 px-2.5 py-1 rounded-full">
                              Surat Pengantar Nikah
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Nama Lengkap Ibu */}
                            <div>
                              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1">
                                Nama Lengkap Ibu
                              </label>
                              <input
                                type="text"
                                placeholder="Masukkan nama lengkap ibu..."
                                value={motherName}
                                onChange={(e) => setMotherName(e.target.value)}
                                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                                required={letterType === 'Surat Pengantar Nikah'}
                              />
                            </div>

                            {/* NIK Ibu */}
                            <div>
                              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1">
                                NIK
                              </label>
                              <input
                                type="text"
                                maxLength={16}
                                placeholder="16 digit NIK ibu..."
                                value={motherNik}
                                onChange={(e) => setMotherNik(e.target.value.replace(/\D/g, ''))}
                                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                                required={letterType === 'Surat Pengantar Nikah'}
                              />
                            </div>

                            {/* Tempat Tanggal Lahir Ibu */}
                            <div>
                              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1">
                                Tempat Tanggal Lahir
                              </label>
                              <input
                                type="text"
                                placeholder="Contoh: Maros, 15 Agustus 1974"
                                value={motherBirthPlaceDate}
                                onChange={(e) => setMotherBirthPlaceDate(e.target.value)}
                                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                                required={letterType === 'Surat Pengantar Nikah'}
                              />
                            </div>

                            {/* Kewarganegaraan Ibu */}
                            <div>
                              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1">
                                Kewarganegaraan
                              </label>
                              <input
                                type="text"
                                placeholder="Contoh: WNI"
                                value={motherNationality}
                                onChange={(e) => setMotherNationality(e.target.value)}
                                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                                required={letterType === 'Surat Pengantar Nikah'}
                              />
                            </div>

                            {/* Agama Ibu */}
                            <div>
                              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1">
                                Agama
                              </label>
                              <select
                                value={motherReligion}
                                onChange={(e) => setMotherReligion(e.target.value)}
                                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800 cursor-pointer"
                                required={letterType === 'Surat Pengantar Nikah'}
                              >
                                <option value="Islam">Islam</option>
                                <option value="Kristen Protestan">Kristen Protestan</option>
                                <option value="Kristen Katolik">Kristen Katolik</option>
                                <option value="Hindu">Hindu</option>
                                <option value="Buddha">Buddha</option>
                                <option value="Khonghucu">Khonghucu</option>
                              </select>
                            </div>

                            {/* Pekerjaan Ibu */}
                            <div>
                              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1">
                                Pekerjaan
                              </label>
                              <input
                                type="text"
                                placeholder="Contoh: Ibu Rumah Tangga / PNS..."
                                value={motherJob}
                                onChange={(e) => setMotherJob(e.target.value)}
                                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                                required={letterType === 'Surat Pengantar Nikah'}
                              />
                            </div>

                            {/* Alamat Ibu */}
                            <div className="md:col-span-2">
                              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1">
                                Alamat
                              </label>
                              <input
                                type="text"
                                placeholder="Masukkan alamat lengkap ibu..."
                                value={motherAddress}
                                onChange={(e) => setMotherAddress(e.target.value)}
                                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                                required={letterType === 'Surat Pengantar Nikah'}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {letterType === 'Surat Keterangan Domisili' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nomor Kartu Keluarga Domisili</label>
                          <input
                            type="text"
                            placeholder="Masukkan Nomor KK Domisili..."
                            value={domisiliKkNumber}
                            onChange={(e) => setDomisiliKkNumber(e.target.value)}
                            className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nama Kepala Keluarga</label>
                          <input
                            type="text"
                            placeholder="Masukkan Nama Kepala Keluarga..."
                            value={domisiliKepalaKeluarga}
                            onChange={(e) => setDomisiliKepalaKeluarga(e.target.value)}
                            className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                            required
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Alamat Domisili</label>
                          <input
                            type="text"
                            placeholder="Masukkan Alamat Lengkap Domisili..."
                            value={domisiliAddress}
                            onChange={(e) => setDomisiliAddress(e.target.value)}
                            className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                            required
                          />
                        </div>
                      </div>
                    )}

                    {letterType === 'Surat Keterangan Usaha (SKU)' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nama Usaha</label>
                          <input
                            type="text"
                            placeholder="Contoh: Toko Sembako Berkah..."
                            value={businessName}
                            onChange={(e) => setBusinessName(e.target.value)}
                            className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Kegiatan Usaha</label>
                          <input
                            type="text"
                            placeholder="Contoh: Perdagangan Sembako / Jasa..."
                            value={businessActivity}
                            onChange={(e) => setBusinessActivity(e.target.value)}
                            className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Alamat Usaha</label>
                          <input
                            type="text"
                            placeholder="Masukkan alamat lokasi usaha..."
                            value={businessAddress}
                            onChange={(e) => setBusinessAddress(e.target.value)}
                            className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Tahun Berdirinya Usaha</label>
                          <input
                            type="text"
                            placeholder="Contoh: 2020"
                            value={businessYear}
                            onChange={(e) => setBusinessYear(e.target.value)}
                            className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nomor HP Pemilik Usaha</label>
                          <input
                            type="text"
                            placeholder="Contoh: 081234567890..."
                            value={businessOwnerPhone}
                            onChange={(e) => setBusinessOwnerPhone(e.target.value)}
                            className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                          />
                        </div>
                      </div>
                    )}

                    {letterType === 'Surat Keterangan Kematian' && (
                      <div className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {/* Hari/Tanggal Wafat */}
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Hari/Tanggal Wafat</label>
                            <input
                              type="text"
                              placeholder="Contoh: Senin, 12 Mei 2024"
                              value={deathDayDate}
                              onChange={(e) => setDeathDayDate(e.target.value)}
                              className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                              required
                            />
                          </div>

                          {/* Hari/Tanggal Dimakamkan */}
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Hari/Tanggal Dimakamkan</label>
                            <input
                              type="text"
                              placeholder="Contoh: Selasa, 13 Mei 2024"
                              value={burialDayDate}
                              onChange={(e) => setBurialDayDate(e.target.value)}
                              className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                              required
                            />
                          </div>

                          {/* Tempat Wafat */}
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Tempat Wafat</label>
                            <input
                              type="text"
                              placeholder="Contoh: RSUD Salewangang / Rumah Duka"
                              value={deathPlace}
                              onChange={(e) => setDeathPlace(e.target.value)}
                              className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                              required
                            />
                          </div>

                          {/* Sebab Meninggal */}
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Sebab Meninggal</label>
                            <input
                              type="text"
                              placeholder="Contoh: Sakit biasa / Usia lanjut..."
                              value={deathCause}
                              onChange={(e) => setDeathCause(e.target.value)}
                              className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                              required
                            />
                          </div>

                          {/* Tempat Dimakamkan */}
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Tempat Dimakamkan</label>
                            <input
                              type="text"
                              placeholder="Contoh: TPU Maccopa..."
                              value={burialPlace}
                              onChange={(e) => setBurialPlace(e.target.value)}
                              className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                              required
                            />
                          </div>
                        </div>

                        {/* Garis tipis pemisah */}
                        <div className="border-t border-slate-200 pt-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {/* Nama Pemohon */}
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nama Pemohon</label>
                              <input
                                type="text"
                                placeholder="Masukkan nama pemohon..."
                                value={deathApplicantName}
                                onChange={(e) => setDeathApplicantName(e.target.value)}
                                className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                                required
                              />
                            </div>

                            {/* NIK Pemohon */}
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-1.5">NIK Pemohon</label>
                              <input
                                type="text"
                                maxLength={16}
                                placeholder="16 digit NIK pemohon..."
                                value={deathApplicantNik}
                                onChange={(e) => setDeathApplicantNik(e.target.value.replace(/\D/g, ''))}
                                className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                                required
                              />
                            </div>

                            {/* Hubungan Alm. dengan Pemohon */}
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Hubungan Alm. dengan Pemohon</label>
                              <input
                                type="text"
                                placeholder="Contoh: Anak / Suami / Istri / Sdr..."
                                value={deathApplicantRelation}
                                onChange={(e) => setDeathApplicantRelation(e.target.value)}
                                className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                                required
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* Keperluan */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Keperluan</label>
                  <input
                    type="text"
                    placeholder="Kelengkapan Berkas"
                    value={keperluan}
                    onChange={(e) => setKeperluan(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                  />
                </div>

                {/* Grid Inputs: No HP Pemohon and Email Pemohon */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* No HP Pemohon */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">No HP Pemohon</label>
                    <input
                      type="text"
                      placeholder="Contoh: 081234567890..."
                      value={applicantPhone}
                      onChange={(e) => setApplicantPhone(e.target.value.replace(/\D/g, ''))}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                      required
                    />
                  </div>

                  {/* Email Pemohon */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Pemohon</label>
                    <input
                      type="email"
                      placeholder="Masukkan alamat email..."
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-gray-800"
                    />
                  </div>
                </div>

                {/* Submit Action: Simpan & Cetak */}
                <div className="flex justify-end pt-4">
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-6 py-2.5 bg-[#1d63eb] hover:bg-blue-700 text-white font-semibold text-sm rounded-lg shadow-sm transition-all active:scale-95 cursor-pointer"
                  >
                    <span>💾</span>
                    Simpan & Cetak
                  </button>
                </div>
              </form>
            </motion.div>
          </div>

      </div>

    </div>
  );
}
