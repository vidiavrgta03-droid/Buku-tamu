import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { QrCode, Printer, Download, Sparkles, Copy, Check, Shield, MapPin, Smartphone, Share2 } from 'lucide-react';
import { PesantrenSettings } from '../types';

interface Props {
  settings: PesantrenSettings;
}

export const QRGenerator: React.FC<Props> = ({ settings }) => {
  const [targetUrl, setTargetUrl] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [standeeTitle, setStandeeTitle] = useState('BUKU TAMU DIGITAL');
  const [instructionText, setInstructionText] = useState('Silakan scan QR code ini menggunakan kamera HP Anda untuk mengisi data kunjungan.');
  const [locationLabel, setLocationLabel] = useState('POS KEAMANAN / LOBI RESEPSIONIS');
  const [copied, setCopied] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Default to current web URL root
    const currentOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://pesantren.id';
    setTargetUrl(currentOrigin);
  }, []);

  useEffect(() => {
    if (targetUrl) {
      QRCode.toDataURL(targetUrl, {
        width: 320,
        margin: 1,
        color: {
          dark: '#064e3b',
          light: '#ffffff'
        }
      })
        .then(url => setQrDataUrl(url))
        .catch(err => console.error(err));
    }
  }, [targetUrl]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(targetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadQR = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `QR_Buku_Tamu_${settings.name.replace(/\s+/g, '_')}.png`;
    link.click();
  };

  const handlePrintStandee = () => {
    const win = window.open('', '_blank');
    if (!win) return;

    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Standee QR Buku Tamu - ${settings.name}</title>
          <style>
            @page { size: A4 portrait; margin: 15mm; }
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
              margin: 0;
              padding: 0;
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 100vh;
              background-color: #f3f4f6;
              color: #111827;
            }
            .poster {
              width: 100%;
              max-width: 500px;
              background: #ffffff;
              border: 8px solid #065f46;
              border-radius: 24px;
              padding: 32px 24px;
              text-align: center;
              box-shadow: 0 10px 25px rgba(0,0,0,0.1);
              box-sizing: border-box;
            }
            .arabic {
              font-size: 18px;
              color: #047857;
              font-weight: bold;
              margin-bottom: 8px;
            }
            .pesantren-title {
              font-size: 20px;
              font-weight: 800;
              color: #064e3b;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              margin: 0;
            }
            .pesantren-address {
              font-size: 11px;
              color: #4b5563;
              margin-top: 4px;
            }
            .divider {
              height: 2px;
              background: linear-gradient(90deg, transparent, #059669, transparent);
              margin: 16px auto;
              width: 80%;
            }
            .badge-loc {
              display: inline-block;
              background: #ecfdf5;
              border: 1px solid #10b981;
              color: #065f46;
              font-size: 12px;
              font-weight: bold;
              padding: 4px 12px;
              border-radius: 9999px;
              margin-bottom: 16px;
            }
            .main-title {
              font-size: 26px;
              font-weight: 900;
              color: #111827;
              margin: 0 0 12px 0;
              letter-spacing: 1px;
            }
            .qr-wrapper {
              background: #ffffff;
              padding: 16px;
              border-radius: 20px;
              border: 3px dashed #059669;
              display: inline-block;
              margin: 10px auto;
            }
            .qr-img {
              width: 240px;
              height: 240px;
              display: block;
            }
            .scan-badge {
              margin-top: 14px;
              font-size: 14px;
              font-weight: 700;
              color: #065f46;
            }
            .instructions {
              font-size: 12px;
              color: #374151;
              margin-top: 8px;
              line-height: 1.5;
              padding: 0 10px;
            }
            .rules-box {
              background: #fef3c7;
              border: 1px solid #f59e0b;
              border-radius: 12px;
              padding: 10px;
              margin-top: 20px;
              font-size: 11px;
              color: #92400e;
              text-align: left;
            }
            .footer-info {
              margin-top: 20px;
              font-size: 10px;
              color: #9ca3af;
            }
            @media print {
              body { background: transparent; }
              .poster { box-shadow: none; border-color: #065f46; }
            }
          </style>
        </head>
        <body>
          <div class="poster">
            <div class="arabic">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>
            <h1 class="pesantren-title">${settings.name}</h1>
            <div class="pesantren-address">${settings.address}</div>
            
            <div class="divider"></div>

            <div class="badge-loc">📍 ${locationLabel}</div>
            <div class="main-title">${standeeTitle}</div>

            <div class="qr-wrapper">
              <img src="${qrDataUrl}" class="qr-img" />
            </div>

            <div class="scan-badge">📱 SCAN QR CODE DENGAN KAMERA HP</div>
            <div class="instructions">${instructionText}</div>

            <div class="rules-box">
              <strong>⚠️ Tata Tertib Tamu Pesantren:</strong>
              <ul style="margin: 4px 0 0 0; padding-left: 16px;">
                <li>Berbusana muslim/muslimah rapi & sopan.</li>
                <li>Wajib melapor dan menunjukkan tiket ke pos keamanan.</li>
                <li>Menjaga ketenangan dan kebersihan pondok.</li>
              </ul>
            </div>

            <div class="footer-info">
              Didukung oleh Sistem Buku Tamu Digital & Notifikasi WhatsApp via Fonnte
            </div>
          </div>
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <QrCode className="w-5 h-5 text-emerald-700" />
            Cetak Standee & Banner QR Gerbang
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Buat dan cetak poster QR Code untuk ditempel di Pos Satpam, Gerbang Masuk, atau Resepsionis Pesantren.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => {
              const shareText = `*POSTER QR KUNJUNGAN BUKU TAMU*\n*${settings.name}*\n\nLokasi: *${locationLabel}*\n\nSilakan scan QR code atau buka tautan di bawah ini untuk mengisi formulir buku tamu dan check-in kunjungan pesantren:\n${targetUrl}`;
              window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`, '_blank');
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold transition-all shadow-xs cursor-pointer"
            title="Kirim ke WhatsApp"
          >
            <Share2 className="w-4 h-4 text-emerald-200" />
            Kirim ke WhatsApp
          </button>
          <button
            onClick={handlePrintStandee}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-all shadow-xs cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Cetak Standee
          </button>
          <button
            onClick={handleDownloadQR}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-emerald-700" />
            Download Gambar QR
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Customization Form */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider pb-2 border-b border-slate-100">
              Kustomisasi Poster QR
            </h2>

            {/* Target URL */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                URL Halaman Buku Tamu
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={targetUrl}
                  onChange={e => setTargetUrl(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 font-mono"
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold shrink-0 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Location Label */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Lokasi Penempatan
              </label>
              <input
                type="text"
                value={locationLabel}
                onChange={e => setLocationLabel(e.target.value)}
                placeholder="Contoh: POS SATPAM GERBANG UTAMA"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            {/* Title */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Judul Utama Poster
              </label>
              <input
                type="text"
                value={standeeTitle}
                onChange={e => setStandeeTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            {/* Instruction */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Petunjuk untuk Tamu
              </label>
              <textarea
                rows={3}
                value={instructionText}
                onChange={e => setInstructionText(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          {/* Quick Info Box */}
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-2">
            <div className="font-bold flex items-center gap-1.5 text-emerald-950">
              <Sparkles className="w-4 h-4 text-emerald-700" />
              Saran Penerapan & PWA di Pesantren:
            </div>
            <ul className="list-disc list-inside space-y-1 text-emerald-800 text-[11px]">
              <li>Cetak dalam ukuran <strong>A5 atau A4</strong> kemudian masukkan ke standing acrylic di meja resepsionis/pos satpam.</li>
              <li><strong>PWA Siap Pakai:</strong> Tamu dapat memindai QR lalu meng-install/download aplikasi ini langsung ke layar utama smartphone tanpa lewat Play Store.</li>
              <li>Data yang diisi tamu langsung masuk ke sistem dan memicu notifikasi WhatsApp instan via Fonnte.</li>
            </ul>
          </div>
        </div>

        {/* Right: Live Preview of Standee Banner */}
        <div className="lg:col-span-7 flex justify-center">
          <div
            ref={printRef}
            className="w-full max-w-md bg-white rounded-2xl border-4 border-emerald-800 shadow-md p-6 sm:p-8 text-center space-y-4 relative overflow-hidden"
          >
            {/* Corner Arabic Ornaments */}
            <div className="text-emerald-800 text-sm font-bold tracking-wide">
              بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
            </div>

            <div>
              <h3 className="text-lg font-black uppercase text-emerald-900 tracking-tight">
                {settings.name}
              </h3>
              <p className="text-[11px] text-slate-500 max-w-xs mx-auto mt-0.5">
                {settings.address}
              </p>
            </div>

            <div className="w-2/3 h-0.5 bg-gradient-to-r from-transparent via-emerald-600 to-transparent mx-auto" />

            <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-[11px] font-bold">
              <MapPin className="w-3 h-3 text-emerald-600" />
              {locationLabel}
            </div>

            <h2 className="text-2xl font-black tracking-wide text-slate-900">
              {standeeTitle}
            </h2>

            {/* QR Code Container */}
            <div className="p-3 bg-white border-2 border-dashed border-emerald-600 rounded-xl inline-block shadow-inner">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="QR Tamu" className="w-48 h-48 mx-auto" />
              ) : (
                <div className="w-48 h-48 bg-slate-100 flex items-center justify-center text-xs text-slate-400">
                  Membuat QR...
                </div>
              )}
            </div>

            <div className="space-y-1">
              <div className="text-xs font-bold text-emerald-800 flex items-center justify-center gap-1.5">
                <Smartphone className="w-4 h-4 text-emerald-600" />
                SCAN DENGAN KAMERA SMARTPHONE
              </div>
              <p className="text-xs text-slate-600 max-w-xs mx-auto leading-relaxed">
                {instructionText}
              </p>
            </div>

            {/* Bottom rule */}
            <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[10px] text-amber-900 text-left">
              <strong>Adab Bertamu:</strong> Harap berbusana muslim/muslimah rapi & menutup aurat serta mematuhi arahan petugas pos keamanan.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
