import React, { useState, useEffect } from 'react';
import {
  Download,
  Smartphone,
  CheckCircle2,
  X,
  Share,
  PlusSquare,
  QrCode,
  Sparkles,
  Zap,
  WifiOff,
  ShieldCheck,
  ExternalLink,
  Copy,
  Check
} from 'lucide-react';
import QRCode from 'qrcode';

interface PwaInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  deferredPrompt: any;
  isInstalled: boolean;
}

export const PwaInstallModal: React.FC<PwaInstallModalProps> = ({
  isOpen,
  onClose,
  deferredPrompt,
  isInstalled
}) => {
  const [platform, setPlatform] = useState<'android' | 'ios' | 'desktop'>('android');
  const [qrUrl, setQrUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    // Detect device OS
    const userAgent = window.navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(userAgent)) {
      setPlatform('ios');
    } else if (/android/.test(userAgent)) {
      setPlatform('android');
    } else {
      setPlatform('desktop');
    }

    // Generate QR Code for current app URL
    const currentUrl = window.location.origin;
    QRCode.toDataURL(currentUrl, {
      width: 260,
      margin: 1.5,
      color: {
        dark: '#065f46',
        light: '#ffffff'
      }
    }).then(setQrUrl).catch(console.error);
  }, []);

  if (!isOpen) return null;

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    setInstalling(true);
    try {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        onClose();
      }
    } catch (err) {
      console.error('Install prompt error:', err);
    } finally {
      setInstalling(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.origin);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-200">
        {/* Header Ribbon */}
        <div className="bg-emerald-900 text-white p-5 text-center relative border-b border-emerald-800">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg bg-emerald-950/60 hover:bg-emerald-800 text-emerald-200 hover:text-white transition-colors cursor-pointer"
            title="Tutup"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-950 border border-emerald-700/60 text-emerald-300 mb-2 shadow-inner">
            <Smartphone className="w-6 h-6" />
          </div>

          <h3 className="text-base font-bold tracking-tight text-white">
            Download Aplikasi Buku Tamu di HP (PWA)
          </h3>
          <p className="text-xs text-emerald-200/80 mt-0.5">
            Aplikasi web ringan langsung terpasang di layar utama smartphone Anda
          </p>
        </div>

        <div className="p-5 space-y-5">
          {/* Status Badge if already installed */}
          {isInstalled && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2.5 text-xs text-emerald-900">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <div>
                <strong className="block">Aplikasi Telah Terpasang!</strong>
                <span>Anda sedang menggunakan aplikasi dalam mode mandiri (Standalone PWA).</span>
              </div>
            </div>
          )}

          {/* Key Advantages */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <Zap className="w-4 h-4 text-amber-600 mx-auto" />
              <div className="text-[11px] font-bold text-slate-800">Tanpa Play Store</div>
              <p className="text-[10px] text-slate-500">Hemat memori & kuota HP</p>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <WifiOff className="w-4 h-4 text-emerald-600 mx-auto" />
              <div className="text-[11px] font-bold text-slate-800">Akses Cepat</div>
              <p className="text-[10px] text-slate-500">Buka langsung di gerbang</p>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <ShieldCheck className="w-4 h-4 text-indigo-600 mx-auto" />
              <div className="text-[11px] font-bold text-slate-800">Notifikasi WA</div>
              <p className="text-[10px] text-slate-500">Tiket digital otomatis</p>
            </div>
          </div>

          {/* Platform Selector Tabs */}
          <div className="flex border-b border-slate-200 gap-1 bg-slate-50 p-1 rounded-xl">
            <button
              onClick={() => setPlatform('android')}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                platform === 'android'
                  ? 'bg-white text-emerald-800 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Android (Chrome)</span>
            </button>
            <button
              onClick={() => setPlatform('ios')}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                platform === 'ios'
                  ? 'bg-white text-emerald-800 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>iPhone / iPad (iOS)</span>
            </button>
            <button
              onClick={() => setPlatform('desktop')}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                platform === 'desktop'
                  ? 'bg-white text-emerald-800 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Scan QR HP</span>
            </button>
          </div>

          {/* Android Guide */}
          {platform === 'android' && (
            <div className="space-y-3">
              {deferredPrompt ? (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-3">
                  <div className="text-xs font-bold text-emerald-950">
                    Tombol download langsung siap digunakan:
                  </div>
                  <button
                    onClick={handleInstallClick}
                    disabled={installing}
                    className="w-full py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    {installing ? 'Memproses Instalasi...' : 'Install Aplikasi Sekarang'}
                  </button>
                  <p className="text-[11px] text-emerald-700">
                    Ikon "Buku Tamu" akan otomatis muncul di menu aplikasi & layar depan smartphone.
                  </p>
                </div>
              ) : (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                  <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    Cara Manual di Google Chrome / Browser Android:
                  </h4>
                  <ol className="list-decimal list-inside text-xs text-slate-600 space-y-2 leading-relaxed">
                    <li>
                      Buka halaman ini di browser <strong>Google Chrome</strong> pada HP Anda.
                    </li>
                    <li>
                      Ketuk tombol <strong>Menu Titik Tiga (⋮)</strong> di pojok kanan atas browser.
                    </li>
                    <li>
                      Pilih menu <strong>"Install Aplikasi"</strong> atau <strong>"Tambahkan ke Layar Utama" (Add to Home screen)</strong>.
                    </li>
                    <li>
                      Ketuk <strong>"Install"</strong>. Aplikasi langsung siap dibuka kapan saja!
                    </li>
                  </ol>
                </div>
              )}
            </div>
          )}

          {/* iOS Guide */}
          {platform === 'ios' && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-emerald-600" />
                Cara Install di iPhone / iPad (Safari):
              </h4>
              <ol className="list-decimal list-inside text-xs text-slate-600 space-y-2.5 leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-slate-800">1.</span>
                  <span>Buka halaman ini menggunakan browser <strong>Safari</strong>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-slate-800">2.</span>
                  <span>
                    Ketuk tombol <strong>Bagikan (Share)</strong> <Share className="w-3.5 h-3.5 inline text-sky-600 mx-1" /> di bilah bawah Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-slate-800">3.</span>
                  <span>
                    Gulir ke bawah dan pilih <strong>"Tambahkan ke Layar Utama"</strong> (Add to Home Screen <PlusSquare className="w-3.5 h-3.5 inline text-emerald-600 mx-1" />).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-slate-800">4.</span>
                  <span>
                    Ketuk <strong>"Tambah" (Add)</strong> di pojok kanan atas. Ikon aplikasi langsung ada di layar depan iPhone Anda!
                  </span>
                </li>
              </ol>
            </div>
          )}

          {/* Desktop & QR Guide */}
          {platform === 'desktop' && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center space-y-3">
              <div className="text-xs font-bold text-slate-800">
                Scan QR Code ini dengan Kamera Smartphone Anda:
              </div>
              {qrUrl ? (
                <div className="p-2 bg-white rounded-xl border border-slate-200 inline-block shadow-2xs">
                  <img src={qrUrl} alt="QR Code PWA Install" className="w-36 h-36 mx-auto" />
                </div>
              ) : (
                <div className="w-36 h-36 bg-slate-200 animate-pulse rounded-xl mx-auto flex items-center justify-center text-xs text-slate-400">
                  Memuat QR...
                </div>
              )}
              <p className="text-[11px] text-slate-500">
                Setelah terbuka di HP, pilih menu <strong>"Install Aplikasi"</strong> atau <strong>"Tambahkan ke Layar Utama"</strong>.
              </p>
            </div>
          )}

          {/* Copy URL & WhatsApp Share Box */}
          <div className="space-y-3 pt-3 border-t border-slate-200">
            <div className="text-xs font-bold text-slate-800 flex items-center justify-between">
              <span>Bagikan & Hubungkan ke WhatsApp:</span>
              <button
                onClick={() => {
                  const shareText = `*Buku Tamu Digital Pesantren*\nSilakan buka atau pasang (install) aplikasi buku tamu digital ini di HP Anda untuk registrasi kunjungan santri & tamu resmi:\n${window.location.origin}`;
                  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`, '_blank');
                }}
                className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <span>Bagikan ke Grup / Kontak WA</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={typeof window !== 'undefined' ? window.location.origin : ''}
                className="w-full px-3 py-1.5 text-xs bg-slate-100 rounded-lg border border-slate-200 text-slate-600 font-mono"
              />
              <button
                onClick={handleCopyLink}
                className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-semibold transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Tersalin' : 'Salin Link'}
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 text-center">
          <button
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
