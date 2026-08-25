import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  LayoutDashboard,
  QrCode,
  Settings,
  ShieldCheck,
  PhoneCall,
  Bell,
  RefreshCw,
  Lock,
  LogOut,
  ExternalLink,
  MessageSquare,
  Sparkles,
  Ticket,
  Smartphone,
  Download
} from 'lucide-react';
import { Guest, PesantrenSettings, DashboardStats } from './types';
import { GuestForm } from './components/GuestForm';
import { AdminDashboard } from './components/AdminDashboard';
import { GuestTicketModal } from './components/GuestTicketModal';
import { QRGenerator } from './components/QRGenerator';
import { SettingsAndFonnte } from './components/SettingsAndFonnte';
import { QuickCheckInOut } from './components/QuickCheckInOut';
import { PwaInstallModal } from './components/PwaInstallModal';

export default function App() {
  const [currentView, setCurrentView] = useState<'form' | 'dashboard' | 'qr' | 'gate' | 'settings'>('form');
  const [guests, setGuests] = useState<Guest[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [settings, setSettings] = useState<PesantrenSettings>({
    name: 'Pondok Pesantren Raudhatul Hasanah',
    tagline: 'Mencetak Generasi Qurani, Berakhlakul Karimah, & Berwawasan Global',
    address: 'Jl. Pesantren No. 45, Kompleks Islamic Center, Jambi',
    adminPhone: '6281234567890',
    satpamPhone: '6281298765432',
    fonnteToken: 'KgvMFHcJtLUWpC4PH6yq',
    autoSendAdminWA: true,
    autoSendGuestWA: true,
    adminTemplate: '',
    guestTemplate: '',
    statusUpdateTemplate: '',
    operatingHours: '07.30 - 17.30 WIB'
  });

  const [activeTicketGuest, setActiveTicketGuest] = useState<Guest | null>(null);
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // PWA States
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [pwaModalOpen, setPwaModalOpen] = useState(false);

  // Listen for PWA Install Prompt & Shortcuts
  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      showToast('Aplikasi Buku Tamu berhasil dipasang di HP Anda!');
    };

    // Check if launched in standalone PWA mode
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone === true) {
      setIsInstalled(true);
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    // Handle initial tab from URL param (e.g. ?tab=gate or ?tab=qr)
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'guest' || tabParam === 'form') setCurrentView('form');
    else if (tabParam === 'dashboard' || tabParam === 'admin') setCurrentView('dashboard');
    else if (tabParam === 'gate' || tabParam === 'quick') setCurrentView('gate');
    else if (tabParam === 'qr') setCurrentView('qr');
    else if (tabParam === 'settings') setCurrentView('settings');

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  // Fetch initial data
  const fetchData = async () => {
    try {
      const [resGuests, resStats, resSettings] = await Promise.all([
        fetch('/api/guests'),
        fetch('/api/stats'),
        fetch('/api/settings')
      ]);

      if (resGuests.ok) {
        const data = await resGuests.json();
        setGuests(data.guests || []);
      }

      if (resStats.ok) {
        const data = await resStats.json();
        setStats(data);
      }

      if (resSettings.ok) {
        const data = await resSettings.json();
        setSettings(data);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  };

  useEffect(() => {
    fetchData();

    // Auto-refresh interval (every 10s)
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Status update handler
  const handleUpdateStatus = async (
    id: string,
    newStatus: 'menunggu' | 'berkunjung' | 'selesai' | 'ditolak',
    notes?: string,
    notifyGuest?: boolean
  ) => {
    try {
      const res = await fetch(`/api/guests/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, notes, notifyGuest })
      });

      const result = await res.json();
      if (res.ok && result.success) {
        showToast(`Status tamu diperbarui menjadi: ${newStatus.toUpperCase()}`);
        fetchData();
      } else {
        showToast(result.message || 'Gagal mengubah status');
      }
    } catch (err: any) {
      showToast(err.message || 'Terjadi kesalahan sistem');
    }
  };

  // Delete guest handler
  const handleDeleteGuest = async (id: string) => {
    try {
      const res = await fetch(`/api/guests/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast('Data kunjungan berhasil dihapus');
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Save settings handler
  const handleSaveSettings = async (newSettings: Partial<PesantrenSettings>) => {
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings)
      });

      const result = await res.json();
      if (res.ok && result.success) {
        setSettings(result.settings);
        showToast('Pengaturan sistem berhasil disimpan');
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const handleGuestSubmitted = (newGuest: Guest) => {
    setActiveTicketGuest(newGuest);
    fetchData();
    showToast(`Pendaftaran berhasil! Kode Tiket: ${newGuest.ticketCode}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-gray-800 flex flex-col antialiased font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-gray-900 text-white text-xs px-4 py-3 rounded-2xl shadow-xl border border-gray-700 flex items-center gap-2.5 animate-in slide-in-from-bottom-5 duration-200">
          <Bell className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Top Navigation - Geometric Balance Theme */}
      <header className="sticky top-0 z-40 bg-emerald-900 border-b border-emerald-800 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-18">
            {/* Brand Logo & Name */}
            <div
              onClick={() => setCurrentView('form')}
              className="flex items-center gap-3.5 cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-950 border border-emerald-700/60 text-emerald-300 flex items-center justify-center text-xl shadow-inner group-hover:border-emerald-500 transition-all">
                🕌
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest text-emerald-300 font-bold opacity-80">
                  DIGITAL GUESTBOOK
                </div>
                <h1 className="text-sm sm:text-base font-bold text-white tracking-tight leading-tight flex items-center gap-1.5">
                  <span>PESANTREN</span>
                  <span className="text-emerald-400 font-extrabold">{settings.name.replace(/^(Pondok Pesantren|Pesantren)\s+/i, '') || settings.name}</span>
                </h1>
              </div>
            </div>

            {/* Navigation Tabs */}
            <nav className="flex items-center gap-1.5 sm:gap-2">
              {/* Tab: Form Tamu (Public) */}
              <button
                onClick={() => setCurrentView('form')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 ${
                  currentView === 'form'
                    ? 'bg-emerald-800 text-white border border-emerald-700 shadow-xs'
                    : 'text-emerald-200/70 hover:text-white hover:bg-emerald-800/50'
                }`}
              >
                <BookOpen className="w-4 h-4 text-emerald-400" />
                <span className="hidden sm:inline">Halaman Tamu</span>
                <span className="sm:hidden">Form</span>
              </button>

              {/* Tab: Dashboard Admin */}
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 ${
                  currentView === 'dashboard'
                    ? 'bg-emerald-800 text-white border border-emerald-700 shadow-xs'
                    : 'text-emerald-200/70 hover:text-white hover:bg-emerald-800/50'
                }`}
              >
                <LayoutDashboard className="w-4 h-4 text-emerald-400" />
                <span className="hidden sm:inline">Dashboard Admin</span>
                <span className="sm:hidden">Admin</span>
                {stats?.waitingCount && stats.waitingCount > 0 ? (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500 text-white font-mono font-bold animate-pulse">
                    {stats.waitingCount}
                  </span>
                ) : null}
              </button>

              {/* Tab: Pos Satpam / Quick Check */}
              <button
                onClick={() => setCurrentView('gate')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 ${
                  currentView === 'gate'
                    ? 'bg-emerald-800 text-white border border-emerald-700 shadow-xs'
                    : 'text-emerald-200/70 hover:text-white hover:bg-emerald-800/50'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span className="hidden sm:inline">Pos Satpam</span>
                <span className="sm:hidden">Satpam</span>
              </button>

              {/* Tab: Standee QR */}
              <button
                onClick={() => setCurrentView('qr')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 ${
                  currentView === 'qr'
                    ? 'bg-emerald-800 text-white border border-emerald-700 shadow-xs'
                    : 'text-emerald-200/70 hover:text-white hover:bg-emerald-800/50'
                }`}
              >
                <QrCode className="w-4 h-4 text-emerald-400" />
                <span className="hidden md:inline">Standee QR</span>
                <span className="md:hidden">QR</span>
              </button>

              {/* Action: Download / Install PWA di HP */}
              <button
                onClick={() => setPwaModalOpen(true)}
                className="px-3.5 py-2 rounded-lg text-xs font-bold transition-all bg-emerald-600/90 hover:bg-emerald-500 text-white border border-emerald-400/40 shadow-xs flex items-center gap-2 cursor-pointer group"
                title="Download Aplikasi di HP (PWA)"
              >
                <Smartphone className="w-4 h-4 text-emerald-100 group-hover:scale-110 transition-transform" />
                <span className="hidden lg:inline">Download di HP</span>
                <span className="lg:hidden text-[11px]">App</span>
              </button>

              {/* Tab: Pengaturan & Fonnte WA */}
              <button
                onClick={() => setCurrentView('settings')}
                className={`p-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  currentView === 'settings'
                    ? 'bg-emerald-800 text-white border border-emerald-700 shadow-xs'
                    : 'text-emerald-200/70 hover:text-white hover:bg-emerald-800/50'
                }`}
                title="Pengaturan Fonnte WhatsApp & Profil Pesantren"
              >
                <Settings className="w-4 h-4 text-emerald-400" />
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Subheader Bar with Live Breadcrumb & Fonnte Status */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-bold text-slate-800 tracking-tight">
              {currentView === 'form' && 'Form Registrasi Kunjungan Tamu'}
              {currentView === 'dashboard' && 'Ringkasan & Manajemen Kunjungan'}
              {currentView === 'gate' && 'Pos Satpam & Verifikasi Tiket'}
              {currentView === 'qr' && 'Generator Cetak Standee QR Gerbang'}
              {currentView === 'settings' && 'Pengaturan Sistem & Gateway WhatsApp'}
            </h2>
            <span className="text-slate-300">|</span>
            <p className="text-xs text-slate-500 hidden sm:inline">
              {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 bg-emerald-50 border border-emerald-100 rounded-md flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs font-medium text-emerald-700">
                {settings.fonnteToken && settings.fonnteToken.trim().length > 5 ? 'Fonnte API: Connected' : 'Fonnte: Demo Mode'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 pb-16">
        {currentView === 'form' && (
          <GuestForm
            settings={settings}
            onGuestSubmitted={handleGuestSubmitted}
            onOpenPwaModal={() => setPwaModalOpen(true)}
          />
        )}

        {currentView === 'dashboard' && (
          <AdminDashboard
            guests={guests}
            stats={stats}
            settings={settings}
            onRefresh={fetchData}
            onUpdateStatus={handleUpdateStatus}
            onDeleteGuest={handleDeleteGuest}
            onViewTicket={guest => setActiveTicketGuest(guest)}
          />
        )}

        {currentView === 'gate' && (
          <QuickCheckInOut
            guests={guests}
            onUpdateStatus={handleUpdateStatus}
            onViewTicket={guest => setActiveTicketGuest(guest)}
          />
        )}

        {currentView === 'qr' && (
          <QRGenerator settings={settings} />
        )}

        {currentView === 'settings' && (
          <SettingsAndFonnte
            settings={settings}
            onSaveSettings={handleSaveSettings}
          />
        )}
      </main>

      {/* Floating Ticket Shortcut if available */}
      {guests.length > 0 && currentView !== 'form' && (
        <div className="fixed bottom-5 left-5 z-40">
          <button
            onClick={() => setActiveTicketGuest(guests[0])}
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 shadow-md text-xs font-semibold text-slate-800 hover:text-emerald-700 transition-all flex items-center gap-2 group cursor-pointer"
          >
            <Ticket className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition-transform" />
            <span>Tiket Terakhir ({guests[0].ticketCode})</span>
          </button>
        </div>
      )}

      {/* Floating PWA Install button for quick download on mobile */}
      {!isInstalled && (
        <div className="fixed bottom-5 right-5 z-40">
          <button
            onClick={() => setPwaModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-emerald-900 text-white hover:bg-emerald-800 shadow-lg border border-emerald-700 text-xs font-bold transition-all flex items-center gap-2 group cursor-pointer"
          >
            <Smartphone className="w-4 h-4 text-emerald-300 group-hover:scale-110 transition-transform" />
            <span className="hidden sm:inline">Install di HP (PWA)</span>
            <span className="sm:hidden">Install App</span>
          </button>
        </div>
      )}

      {/* PWA Download / Installation Guide Modal */}
      <PwaInstallModal
        isOpen={pwaModalOpen}
        onClose={() => setPwaModalOpen(false)}
        deferredPrompt={deferredPrompt}
        isInstalled={isInstalled}
      />

      {/* Digital Guest Pass Modal */}
      {activeTicketGuest && (
        <GuestTicketModal
          guest={activeTicketGuest}
          settings={settings}
          onClose={() => setActiveTicketGuest(null)}
        />
      )}

      {/* Footer with Geometric Balance Indicators */}
      <footer className="mt-auto p-6 flex flex-col sm:flex-row justify-between items-center text-[11px] text-slate-400 border-t border-slate-200 bg-white gap-3">
        <div>&copy; {new Date().getFullYear()} {settings.name} • Sistem Buku Tamu Digital Terintegrasi Fonnte WhatsApp API</div>
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5 text-slate-500">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div> Database Online
          </span>
          <span className="flex items-center gap-1.5 text-slate-500">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div> QR Scanner Active
          </span>
          <span className="flex items-center gap-1.5 text-slate-500">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div> Fonnte Gateway Ready
          </span>
        </div>
      </footer>
    </div>
  );
}
