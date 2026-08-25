import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Key,
  Phone,
  Send,
  CheckCircle2,
  AlertCircle,
  Settings as SettingsIcon,
  HelpCircle,
  ExternalLink,
  Sparkles,
  Building,
  Clock,
  Trash2,
  RefreshCw,
  Info,
  Check,
  Shield,
  Eye,
  EyeOff
} from 'lucide-react';
import { PesantrenSettings, WALog } from '../types';

interface Props {
  settings: PesantrenSettings;
  onSaveSettings: (newSettings: Partial<PesantrenSettings>) => Promise<boolean>;
}

export const SettingsAndFonnte: React.FC<Props> = ({ settings, onSaveSettings }) => {
  const [formData, setFormData] = useState<PesantrenSettings>({ ...settings });
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [showToken, setShowToken] = useState(false);
  const [activeTab, setActiveTab] = useState<'fonnte' | 'templates' | 'pesantren' | 'logs'>('fonnte');

  // Test send state
  const [testTargetPhone, setTestTargetPhone] = useState(settings.adminPhone || '');
  const [testMessage, setTestMessage] = useState('');
  const [testLoading, setTestLoading] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string; mode?: string } | null>(null);

  // Logs state
  const [logs, setLogs] = useState<WALog[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);

  useEffect(() => {
    setFormData({ ...settings });
    if (!testTargetPhone && settings.adminPhone) {
      setTestTargetPhone(settings.adminPhone);
    }
  }, [settings]);

  // Fetch WhatsApp logs
  const fetchLogs = async () => {
    setLogsLoading(true);
    try {
      const res = await fetch('/api/fonnte/logs');
      const data = await res.json();
      if (data.logs) {
        setLogs(data.logs);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLogsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'logs') {
      fetchLogs();
    }
  }, [activeTab]);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);
    try {
      const success = await onSaveSettings(formData);
      if (success) {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleTestSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testTargetPhone) return;

    setTestLoading(true);
    setTestResult(null);

    try {
      const res = await fetch('/api/fonnte/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetPhone: testTargetPhone,
          message: testMessage || undefined,
          token: formData.fonnteToken || undefined
        })
      });

      const data = await res.json();
      setTestResult({
        success: res.ok && data.success,
        message: data.message || 'Pesan berhasil diproses.',
        mode: data.mode
      });

      // Refresh logs
      fetchLogs();
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err.message || 'Gagal mengirim pesan uji coba.'
      });
    } finally {
      setTestLoading(false);
    }
  };

  const handleClearLogs = async () => {
    if (!window.confirm('Yakin ingin membersihkan riwayat log WhatsApp?')) return;
    try {
      await fetch('/api/fonnte/logs', { method: 'DELETE' });
      setLogs([]);
    } catch (err) {
      console.error(err);
    }
  };

  const insertVariable = (field: 'adminTemplate' | 'guestTemplate' | 'statusUpdateTemplate', variable: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field] + ' ' + variable
    }));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-emerald-700" />
            Pengaturan & Integrasi Fonnte WhatsApp
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Konfigurasi API Key Fonnte, nomor WhatsApp admin, template pesan notifikasi otomatis, dan profil pesantren.
          </p>
        </div>

        <button
          onClick={() => handleSave()}
          disabled={saving}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-all shadow-xs disabled:opacity-50 cursor-pointer"
        >
          {saving ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Menyimpan...
            </>
          ) : savedSuccess ? (
            <>
              <Check className="w-4 h-4 text-emerald-200" />
              Tersimpan!
            </>
          ) : (
            <>
              <Check className="w-4 h-4" />
              Simpan Pengaturan
            </>
          )}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-1 bg-white px-3 rounded-xl border border-slate-200 shadow-2xs">
        <button
          onClick={() => setActiveTab('fonnte')}
          className={`py-3 px-3.5 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'fonnte'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          Fonnte WhatsApp API
        </button>

        <button
          onClick={() => setActiveTab('templates')}
          className={`py-3 px-3.5 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'templates'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          Template Notifikasi WA
        </button>

        <button
          onClick={() => setActiveTab('pesantren')}
          className={`py-3 px-3.5 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'pesantren'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building className="w-4 h-4" />
          Profil Pesantren
        </button>

        <button
          onClick={() => setActiveTab('logs')}
          className={`py-3 px-3.5 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'logs'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Clock className="w-4 h-4" />
          Riwayat Pengiriman WA
        </button>
      </div>

      {/* Tab 1: Fonnte WhatsApp API Settings & Test */}
      {activeTab === 'fonnte' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Token & Configuration */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Key className="w-4 h-4 text-emerald-700" />
                  <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Konfigurasi Fonnte API
                  </h2>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    formData.fonnteToken && formData.fonnteToken.trim().length > 5
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  {formData.fonnteToken && formData.fonnteToken.trim().length > 5
                    ? 'API Token Terpasang (Live)'
                    : 'Mode Simulasi (Demo)'}
                </span>
              </div>

              {/* Token Input */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Fonnte API Token / Device Key
                  </label>
                  <span className="text-[11px] text-emerald-700 font-semibold">
                    {formData.fonnteToken === 'KgvMFHcJtLUWpC4PH6yq' ? 'Token Aktif' : ''}
                  </span>
                </div>
                <div className="relative">
                  <input
                    type={showToken ? 'text' : 'password'}
                    placeholder="Masukkan token dari https://fonnte.com"
                    value={formData.fonnteToken}
                    onChange={e => setFormData({ ...formData, fonnteToken: e.target.value })}
                    className="w-full pl-3 pr-10 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowToken(!showToken)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                    title={showToken ? 'Sembunyikan Token' : 'Lihat Token'}
                  >
                    {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="flex items-center justify-between mt-1 text-[11px] text-slate-500">
                  <span>Token terhubung ke perangkat WhatsApp Fonnte Anda.</span>
                  <a
                    href="https://fonnte.com"
                    target="_blank"
                    rel="noreferrer"
                    className="text-emerald-700 hover:underline inline-flex items-center gap-1 font-semibold"
                  >
                    Buka Fonnte.com <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              {/* Admin Phone */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nomor WhatsApp Handphone Anda (Penerima Notifikasi Tamu) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Phone className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="text"
                    placeholder="Contoh: 081234567890 atau 6281234567890"
                    value={formData.adminPhone}
                    onChange={e => {
                      setFormData({ ...formData, adminPhone: e.target.value });
                      setTestTargetPhone(e.target.value);
                    }}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 font-mono"
                  />
                </div>
                <p className="text-[11px] text-emerald-800 font-medium mt-1">
                  📲 Setiap kali ada tamu yang mengisi formulir buku tamu di gerbang/pos, rincian tamu akan otomatis dikirimkan ke nomor WhatsApp ini.
                </p>
              </div>

              {/* Satpam Phone */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nomor WhatsApp Pos Satpam / Keamanan (Opsional)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Shield className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="text"
                    placeholder="Contoh: 6281298765432"
                    value={formData.satpamPhone}
                    onChange={e => setFormData({ ...formData, satpamPhone: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 font-mono"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="pt-3 border-t border-slate-100 space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.autoSendAdminWA}
                    onChange={e => setFormData({ ...formData, autoSendAdminWA: e.target.checked })}
                    className="w-4 h-4 text-emerald-600 rounded-sm focus:ring-emerald-500"
                  />
                  <div>
                    <span className="text-xs font-semibold text-slate-800">Kirim Notifikasi Otomatis ke Admin saat Tamu Mendaftar</span>
                    <p className="text-[11px] text-slate-500">Kirim detail tamu (nama, asal, santri yang dituju, keperluan) ke WA Admin.</p>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.autoSendGuestWA}
                    onChange={e => setFormData({ ...formData, autoSendGuestWA: e.target.checked })}
                    className="w-4 h-4 text-emerald-600 rounded-sm focus:ring-emerald-500"
                  />
                  <div>
                    <span className="text-xs font-semibold text-slate-800">Kirim Konfirmasi Tiket Kunjungan ke WhatsApp Tamu</span>
                    <p className="text-[11px] text-slate-500">Tamu akan menerima nomor tiket digital dan panduan kunjungan di WhatsApp mereka.</p>
                  </div>
                </label>
              </div>
            </div>

            {/* Fonnte Explanation Box */}
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-2">
              <div className="font-bold flex items-center gap-1.5 text-emerald-900">
                <Info className="w-4 h-4 text-emerald-700" />
                Cara Kerja Fonnte API di Sistem Pesantren:
              </div>
              <ol className="list-decimal list-inside space-y-1 text-emerald-800/90 text-[11px] pl-1">
                <li>Buku tamu mengirim request HTTP POST ke backend server secara aman.</li>
                <li>Backend server memanggil API Fonnte (<code>https://api.fonnte.com/send</code>) menggunakan token yang Anda pasang.</li>
                <li>Pesan terkirim dalam 1-3 detik langsung ke HP Admin & Wali Santri/Tamu.</li>
                <li>Jika token belum diisi, sistem berjalan dalam <strong>Mode Simulasi</strong> sehingga Anda tetap dapat mendemokan dan melihat log notifikasi.</li>
              </ol>
            </div>
          </div>

          {/* Right: Live WhatsApp Test Sender */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <Send className="w-4 h-4 text-emerald-700" />
                <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Uji Kirim Pesan WhatsApp
                </h2>
              </div>
              <p className="text-xs text-slate-500">
                Kirim pesan uji coba untuk memverifikasi bahwa token Fonnte dan nomor WhatsApp tujuan berfungsi dengan baik.
              </p>

              <form onSubmit={handleTestSend} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nomor WhatsApp Tujuan Uji Coba <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: 6281234567890"
                    value={testTargetPhone}
                    onChange={e => setTestTargetPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Isi Pesan Uji Coba <span className="text-slate-400 font-normal">(Opsional)</span>
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Pesan default akan dikirim jika dikosongkan..."
                    value={testMessage}
                    onChange={e => setTestMessage(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                {testResult && (
                  <div
                    className={`p-3.5 rounded-lg text-xs flex items-start gap-2.5 ${
                      testResult.success
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                        : 'bg-rose-50 border border-rose-200 text-rose-900'
                    }`}
                  >
                    {testResult.success ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="font-bold">{testResult.success ? 'Berhasil' : 'Gagal'}</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed">{testResult.message}</p>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={testLoading}
                  className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-all shadow-xs flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {testLoading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Mengirim ke Fonnte...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Kirim Pesan Uji Coba Sekarang</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Template Messages */}
      {activeTab === 'templates' && (
        <div className="space-y-6">
          {/* Variables Reference */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Daftar Variabel yang Bisa Dipakai di Template:
            </h3>
            <div className="flex flex-wrap gap-1.5 text-xs font-mono">
              {[
                '{pesantren}',
                '{nama}',
                '{asal}',
                '{wa}',
                '{keperluan}',
                '{yang_ditemui}',
                '{peran_host}',
                '{detail_santri}',
                '{hubungan}',
                '{rombongan}',
                '{kendaraan}',
                '{tiket}',
                '{tanggal}',
                '{waktu}',
                '{status}',
                '{catatan}',
                '{app_url}'
              ].map(v => (
                <span
                  key={v}
                  className="px-2 py-1 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px]"
                >
                  {v}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Template 1: Admin Notification */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                  1. Template Notifikasi WhatsApp ke Admin
                </h3>
              </div>
              <textarea
                rows={12}
                value={formData.adminTemplate}
                onChange={e => setFormData({ ...formData, adminTemplate: e.target.value })}
                className="w-full p-3 text-xs rounded-lg border border-slate-300 font-mono leading-relaxed focus:ring-2 focus:ring-emerald-600 bg-slate-50"
              />
              <p className="text-[11px] text-slate-500">
                Pesan ini otomatis dikirim ke nomor Admin/Pengasuh setiap ada pendaftaran tamu baru.
              </p>
            </div>

            {/* Template 2: Guest Confirmation */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                  2. Template Konfirmasi Tiket ke Tamu
                </h3>
              </div>
              <textarea
                rows={12}
                value={formData.guestTemplate}
                onChange={e => setFormData({ ...formData, guestTemplate: e.target.value })}
                className="w-full p-3 text-xs rounded-lg border border-slate-300 font-mono leading-relaxed focus:ring-2 focus:ring-emerald-600 bg-slate-50"
              />
              <p className="text-[11px] text-slate-500">
                Pesan ini dikirimkan ke nomor WhatsApp milik tamu sebagai tiket tanda bukti registrasi.
              </p>
            </div>

            {/* Template 3: Status Update Notification */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                  3. Template Update Status Kunjungan ke Tamu
                </h3>
              </div>
              <textarea
                rows={6}
                value={formData.statusUpdateTemplate}
                onChange={e => setFormData({ ...formData, statusUpdateTemplate: e.target.value })}
                className="w-full p-3 text-xs rounded-lg border border-slate-300 font-mono leading-relaxed focus:ring-2 focus:ring-emerald-600 bg-slate-50"
              />
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Profil Pesantren */}
      {activeTab === 'pesantren' && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm max-w-3xl space-y-4">
          <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider pb-3 border-b border-slate-100">
            Identitas & Profil Pondok Pesantren
          </h2>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nama Pondok Pesantren
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Slogan / Visi Singkat
            </label>
            <input
              type="text"
              value={formData.tagline}
              onChange={e => setFormData({ ...formData, tagline: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Alamat Lengkap & Kota
            </label>
            <textarea
              rows={2}
              value={formData.address}
              onChange={e => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Jam Pelayanan / Jam Kunjungan
            </label>
            <input
              type="text"
              value={formData.operatingHours}
              onChange={e => setFormData({ ...formData, operatingHours: e.target.value })}
              placeholder="Contoh: 07.30 - 17.30 WIB"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600"
            />
          </div>
        </div>
      )}

      {/* Tab 4: Logs */}
      {activeTab === 'logs' && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Log Riwayat Pesan WhatsApp
              </h2>
              <p className="text-xs text-slate-500">Catatan pengiriman pesan otomatis via Fonnte API</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={fetchLogs}
                disabled={logsLoading}
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${logsLoading ? 'animate-spin' : ''}`} />
                Muat Ulang
              </button>
              <button
                onClick={handleClearLogs}
                className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Bersihkan Log
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200">
                  <th className="py-2.5 px-3">Waktu</th>
                  <th className="py-2.5 px-3">Tujuan</th>
                  <th className="py-2.5 px-3">Tipe</th>
                  <th className="py-2.5 px-3">Isi Pesan</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      Belum ada riwayat pengiriman pesan WhatsApp.
                    </td>
                  </tr>
                ) : (
                  logs.map(log => (
                    <tr key={log.id} className="hover:bg-slate-50/60">
                      <td className="py-2.5 px-3 whitespace-nowrap text-slate-500 font-mono text-[11px]">
                        {new Date(log.timestamp).toLocaleString('id-ID')}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                        {log.target}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700">
                          {log.type}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 max-w-md truncate text-slate-700">
                        {log.message}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            log.status === 'success'
                              ? 'bg-emerald-100 text-emerald-800'
                              : log.status === 'simulated'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {log.status === 'success' ? 'TERKIRIM' : log.status === 'simulated' ? 'SIMULASI' : 'GAGAL'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
