import React, { useState, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  User,
  Phone,
  Building,
  HeartHandshake,
  Calendar,
  Clock,
  Car,
  Camera,
  Upload,
  Send,
  Sparkles,
  Users,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  BookOpen,
  MessageSquare,
  Smartphone,
  Download,
  QrCode
} from 'lucide-react';
import { Guest, PesantrenSettings } from '../types';

interface Props {
  settings: PesantrenSettings;
  onGuestSubmitted: (guest: Guest) => void;
  onOpenPwaModal?: () => void;
}

const PURPOSE_OPTIONS = [
  { id: 'Menjenguk Santri', label: 'Menjenguk Santri', icon: '👦', desc: 'Kunjungan keluarga / wali santri', role: 'santri' },
  { id: 'Silaturahmi Pengasuh / Kyai', label: 'Silaturahmi Pengasuh / Kyai', icon: '🕌', desc: 'Sowan pengasuh, kyai, atau ustadz', role: 'pengasuh' },
  { id: 'Administrasi & Tata Usaha', label: 'Administrasi & Tata Usaha', icon: '📑', desc: 'Pembayaran, surat menyurat, berkas', role: 'tata_usaha' },
  { id: 'Pendaftaran Santri Baru (PSB)', label: 'Pendaftaran Santri Baru', icon: '🎓', desc: 'Pendaftaran & informasi santri baru', role: 'tata_usaha' },
  { id: 'Urusan Kedinasan / Kemenag', label: 'Urusan Kedinasan / Instansi', icon: '🏛️', desc: 'Kemenag, Pemda, aparat, dinas terkait', role: 'pimpinan' },
  { id: 'Pengiriman Barang / Paket', label: 'Pengiriman Paket / Ekspedisi', icon: '📦', desc: 'Kurir barang / logistik pesantren', role: 'tata_usaha' },
  { id: 'Lainnya', label: 'Keperluan Lainnya', icon: '📌', desc: 'Keperluan silaturahmi umum', role: 'lainnya' }
];

const RELATION_OPTIONS = [
  'Wali Santri / Orang Tua',
  'Alumni Pesantren',
  'Tamu Kedinasan / Instansi',
  'Kerabat / Saudara',
  'Vendor / Rekanan / Kurir',
  'Masyarakat Umum'
];

export const GuestForm: React.FC<Props> = ({ settings, onGuestSubmitted, onOpenPwaModal }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    origin: '',
    relation: 'Wali Santri / Orang Tua',
    purpose: 'Menjenguk Santri',
    purposeDetail: '',
    hostName: '',
    hostRole: 'santri',
    santriClass: '',
    guestCount: 1,
    vehicleType: 'Sepeda Motor',
    vehiclePlate: '',
    notes: '',
    photoUrl: ''
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle purpose select change
  const handlePurposeChange = (selectedPurpose: string) => {
    const found = PURPOSE_OPTIONS.find(p => p.id === selectedPurpose);
    setFormData(prev => ({
      ...prev,
      purpose: selectedPurpose,
      hostRole: found ? found.role : 'santri'
    }));
  };

  // Camera capture handlers
  const startCamera = async () => {
    try {
      setErrorMsg(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }
      });
      streamRef.current = stream;
      setCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err: any) {
      console.error('Camera access error:', err);
      setErrorMsg('Tidak dapat mengakses kamera. Anda dapat mengunggah foto melalui tombol Upload Foto.');
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      setFormData(prev => ({ ...prev, photoUrl: dataUrl }));
    }
    stopCamera();
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Ukuran file maksimal 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFormData(prev => ({ ...prev, photoUrl: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Form validations
    if (!formData.name.trim()) {
      setErrorMsg('Mohon isi nama lengkap Anda.');
      return;
    }
    if (!formData.phone.trim() || formData.phone.length < 8) {
      setErrorMsg('Mohon isi nomor WhatsApp yang valid.');
      return;
    }
    if (!formData.origin.trim()) {
      setErrorMsg('Mohon isi asal kota atau instansi Anda.');
      return;
    }
    if (!formData.hostName.trim()) {
      setErrorMsg('Mohon isi nama orang/santri/ustadz yang ingin ditemui.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/guests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        // Confetti effect
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });

        onGuestSubmitted(result.guest);
        // Reset form
        setFormData({
          name: '',
          phone: '',
          origin: '',
          relation: 'Wali Santri / Orang Tua',
          purpose: 'Menjenguk Santri',
          purposeDetail: '',
          hostName: '',
          hostRole: 'santri',
          santriClass: '',
          guestCount: 1,
          vehicleType: 'Sepeda Motor',
          vehiclePlate: '',
          notes: '',
          photoUrl: ''
        });
      } else {
        setErrorMsg(result.message || 'Terjadi kesalahan saat menyimpan data tamu.');
      }
    } catch (err: any) {
      console.error('Submit error:', err);
      setErrorMsg('Koneksi server terganggu. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 sm:py-8">
      {/* Islamic & Branding Hero Card - Geometric Balance Theme */}
      <div className="rounded-xl bg-emerald-900 text-white p-6 sm:p-7 shadow-sm border border-emerald-800 relative overflow-hidden mb-6">
        <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-emerald-950 border border-emerald-700/60 text-emerald-300 flex items-center justify-center text-2xl shadow-inner shrink-0">
            🕌
          </div>
          <div className="flex-1">
            <div className="text-emerald-300 text-xs font-semibold tracking-wide flex items-center justify-center sm:justify-start gap-1.5 mb-1 opacity-90">
              <span>بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              Buku Tamu Digital
            </h1>
            <p className="text-emerald-300 text-sm font-semibold mt-0.5">
              {settings.name}
            </p>
            <p className="text-xs text-emerald-200/70 mt-1 max-w-xl">
              {settings.tagline || 'Selamat datang di lingkungan pesantren kami. Mohon mengisi form registrasi berikut demi keamanan dan ketertiban bersama.'}
            </p>
          </div>
        </div>

        {/* Live WA Indicator pill */}
        <div className="mt-5 pt-3.5 border-t border-emerald-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-200/80">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-emerald-300 font-medium">Notifikasi Otomatis WhatsApp (Fonnte API Terhubung)</span>
          </div>
          <div className="text-emerald-300/70 font-mono text-[11px]">
            Jam Layanan: {settings.operatingHours || '07.30 - 17.30 WIB'}
          </div>
        </div>
      </div>

      {/* PWA Download Banner for Smartphone Guests */}
      {onOpenPwaModal && (
        <div className="mb-6 p-3.5 sm:p-4 bg-white border border-emerald-200 rounded-xl shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <span>Pasang Aplikasi di HP Anda (PWA)</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-100 text-emerald-800 font-bold">Gratis</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Akses cepat buku tamu langsung dari layar utama smartphone tanpa lewat browser.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenPwaModal}
            className="w-full sm:w-auto px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-all flex items-center justify-center gap-2 shrink-0 shadow-xs cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download di HP</span>
          </button>
        </div>
      )}

      {/* Form Card - Geometric Balance */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Form Title Banner */}
        <div className="bg-slate-50/70 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-700" />
            <h2 className="font-bold text-slate-800 text-sm sm:text-base">Formulir Kunjungan Tamu</h2>
          </div>
          <span className="text-[10px] px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-bold uppercase tracking-wider">
            Wajib Diisi
          </span>
        </div>

        {errorMsg && (
          <div className="m-6 p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Perhatian</p>
              <p className="text-rose-700 mt-0.5">{errorMsg}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-7">
          {/* SECTION 1: Identitas Tamu */}
          <div>
            <div className="flex items-center gap-2 pb-2 mb-4 border-b border-slate-100">
              <div className="w-6 h-6 rounded-md bg-emerald-900 text-white flex items-center justify-center text-xs font-bold">1</div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">Identitas Diri Tamu</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {/* Nama Lengkap */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Nama Lengkap <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Ahmad Fauzi / Hj. Siti Aisyah"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 transition-colors"
                  />
                </div>
              </div>

              {/* No. WhatsApp */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Nomor WhatsApp <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Phone className="w-4 h-4" />
                  </div>
                  <input
                    type="tel"
                    required
                    placeholder="08xxxxxxxxxx atau 628xxxxxxxx"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 transition-colors font-mono"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">Kode tiket kunjungan akan dikirimkan ke nomor ini via WhatsApp.</p>
              </div>

              {/* Asal / Instansi / Kota */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Asal / Instansi / Kota <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Building className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Jambi / Muara Bulian / Kemenag"
                    value={formData.origin}
                    onChange={e => setFormData({ ...formData, origin: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 transition-colors"
                  />
                </div>
              </div>

              {/* Hubungan dengan Pesantren */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Hubungan dengan Pesantren
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {RELATION_OPTIONS.map(rel => (
                    <button
                      key={rel}
                      type="button"
                      onClick={() => setFormData({ ...formData, relation: rel })}
                      className={`px-3 py-2 text-xs rounded-lg font-medium border text-left transition-all flex items-center gap-2 ${
                        formData.relation === rel
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold shadow-xs ring-1 ring-emerald-600'
                          : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${formData.relation === rel ? 'bg-emerald-600' : 'bg-slate-300'}`} />
                      <span className="truncate">{rel}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: Keperluan Kunjungan */}
          <div>
            <div className="flex items-center gap-2 pb-2 mb-4 border-b border-slate-100">
              <div className="w-6 h-6 rounded-md bg-emerald-900 text-white flex items-center justify-center text-xs font-bold">2</div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">Keperluan Kunjungan</h3>
            </div>

            {/* Purpose Grid Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              {PURPOSE_OPTIONS.map(item => {
                const isSelected = formData.purpose === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => handlePurposeChange(item.id)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/70 ring-1.5 ring-emerald-600 shadow-xs'
                        : 'border-slate-200 hover:border-emerald-300 hover:bg-slate-50/50 bg-white'
                    }`}
                  >
                    <span className="text-2xl select-none">{item.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className={`text-xs font-bold ${isSelected ? 'text-emerald-900' : 'text-slate-800'}`}>
                          {item.label}
                        </h4>
                        {isSelected && <CheckCircle className="w-4 h-4 text-emerald-600" />}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Detail Keperluan / Deskripsi Singkat */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Keterangan Keperluan Tambahan <span className="text-slate-400 font-normal">(Opsional)</span>
              </label>
              <textarea
                rows={2}
                placeholder="Contoh: Mengantarkan vitamin santri, konsultasi pendaftaran, atau berkas mutasi..."
                value={formData.purposeDetail}
                onChange={e => setFormData({ ...formData, purposeDetail: e.target.value })}
                className="w-full px-4 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 transition-colors"
              />
            </div>
          </div>

          {/* SECTION 3: Orang yang Ditemui */}
          <div>
            <div className="flex items-center gap-2 pb-2 mb-4 border-b border-slate-100">
              <div className="w-6 h-6 rounded-md bg-emerald-900 text-white flex items-center justify-center text-xs font-bold">3</div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">Orang / Santri yang Ditemui</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {/* Nama yang ditemui */}
              <div className={formData.purpose === 'Menjenguk Santri' ? 'sm:col-span-1' : 'sm:col-span-2'}>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {formData.purpose === 'Menjenguk Santri' ? 'Nama Santri' : 'Nama Orang / Ustadz / Bagian'} <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder={formData.purpose === 'Menjenguk Santri' ? 'Nama santri yang dijenguk' : 'Contoh: Ustadz Ahmad Fauzi / Bagian TU'}
                    value={formData.hostName}
                    onChange={e => setFormData({ ...formData, hostName: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 transition-colors"
                  />
                </div>
              </div>

              {/* Jika menjenguk santri: Kelas / Kamar Asrama */}
              {formData.purpose === 'Menjenguk Santri' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Kelas / Kamar Asrama <span className="text-slate-400 font-normal">(Jika tahu)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Kelas 2 Tsanawiyah / Asrama Umar 12"
                    value={formData.santriClass}
                    onChange={e => setFormData({ ...formData, santriClass: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 transition-colors"
                  />
                </div>
              )}
            </div>
          </div>

          {/* SECTION 4: Rombongan & Kendaraan */}
          <div>
            <div className="flex items-center gap-2 pb-2 mb-4 border-b border-slate-100">
              <div className="w-6 h-6 rounded-md bg-emerald-900 text-white flex items-center justify-center text-xs font-bold">4</div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">Rombongan & Kendaraan</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Jumlah Orang */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Jumlah Orang
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Users className="w-4 h-4" />
                  </div>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={formData.guestCount}
                    onChange={e => setFormData({ ...formData, guestCount: parseInt(e.target.value) || 1 })}
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 transition-colors font-mono"
                  />
                </div>
              </div>

              {/* Jenis Kendaraan */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Jenis Kendaraan
                </label>
                <select
                  value={formData.vehicleType}
                  onChange={e => setFormData({ ...formData, vehicleType: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 transition-colors bg-white text-slate-700"
                >
                  <option value="Sepeda Motor">Sepeda Motor</option>
                  <option value="Mobil Pribadi">Mobil Pribadi</option>
                  <option value="Mobil Dinas">Mobil Dinas / Instansi</option>
                  <option value="Bus / Elf Rombongan">Bus / Elf Rombongan</option>
                  <option value="Jalan Kaki / Ojek">Jalan Kaki / Ojek Online</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              {/* Nomor Polisi Plat */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Nomor Polisi / Plat
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Car className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    placeholder="Contoh: BH 1234 XY"
                    value={formData.vehiclePlate}
                    onChange={e => setFormData({ ...formData, vehiclePlate: e.target.value.toUpperCase() })}
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 transition-colors uppercase font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 5: Foto Selfie / KTP (Opsional) */}
          <div>
            <div className="flex items-center gap-2 pb-2 mb-4 border-b border-slate-100">
              <div className="w-6 h-6 rounded-md bg-emerald-900 text-white flex items-center justify-center text-xs font-bold">5</div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">Foto Selfie / Kartu Identitas <span className="text-slate-400 font-normal lowercase">(opsional)</span></h3>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              {cameraActive ? (
                <div className="space-y-3">
                  <div className="relative rounded-lg overflow-hidden bg-black max-w-sm mx-auto aspect-video">
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                  </div>
                  <div className="flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={capturePhoto}
                      className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 transition-colors shadow-xs"
                    >
                      Ambil Foto Sekarang
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="px-4 py-2 rounded-lg bg-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-300 transition-colors"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              ) : formData.photoUrl ? (
                <div className="flex items-center gap-4">
                  <img
                    src={formData.photoUrl}
                    alt="Foto Tamu"
                    className="w-20 h-20 rounded-lg object-cover border border-emerald-300 shadow-xs"
                  />
                  <div className="space-y-2">
                    <p className="text-xs text-emerald-800 font-semibold">Foto berhasil dilampirkan</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, photoUrl: '' })}
                        className="text-xs text-rose-600 hover:text-rose-800 underline font-medium"
                      >
                        Hapus Foto
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={startCamera}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors shadow-2xs"
                  >
                    <Camera className="w-4 h-4 text-emerald-700" />
                    Ambil Foto Kamera
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors shadow-2xs"
                  >
                    <Upload className="w-4 h-4 text-emerald-700" />
                    Upload Foto / File
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                  <span className="text-[11px] text-slate-500">Membantu pos satpam memverifikasi identitas tamu.</span>
                </div>
              )}
            </div>
          </div>

          {/* WhatsApp Notification Info Banner */}
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-3">
            <MessageSquare className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold">Pengiriman Notifikasi Otomatis</p>
              <p className="text-emerald-800 leading-relaxed">
                Setelah tombol <strong>"KIRIM DATA KUNJUNGAN"</strong> ditekan, data tamu akan otomatis tersimpan dan sistem akan mengirimkan pesan WhatsApp ke nomor Admin Pesantren via <strong>Fonnte API</strong>.
              </p>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-6 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm transition-all flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Menyimpan & Mengirim Notifikasi WhatsApp...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                <span>KIRIM DATA KUNJUNGAN BUKU TAMU</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
