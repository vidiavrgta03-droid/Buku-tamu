import React, { useEffect, useState, useRef } from 'react';
import QRCode from 'qrcode';
import {
  CheckCircle2,
  QrCode,
  Printer,
  Share2,
  X,
  Clock,
  MapPin,
  User,
  ShieldCheck,
  PhoneCall,
  Download,
  Send,
  Sparkles,
  Check,
  Copy,
  ExternalLink,
  MessageSquare,
  Smartphone
} from 'lucide-react';
import { Guest, PesantrenSettings } from '../types';

interface Props {
  guest: Guest | null;
  settings: PesantrenSettings;
  onClose: () => void;
}

export const GuestTicketModal: React.FC<Props> = ({ guest, settings, onClose }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [downloadingImg, setDownloadingImg] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [sendingWA, setSendingWA] = useState(false);
  const [waSendResult, setWaSendResult] = useState<{ success: boolean; message: string } | null>(null);
  const [customPhone, setCustomPhone] = useState('');
  const [showCustomPhone, setShowCustomPhone] = useState(false);
  const [copied, setCopied] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (guest) {
      // Generate QR Code containing the ticket verification payload
      const qrPayload = JSON.stringify({
        ticket: guest.ticketCode,
        name: guest.name,
        host: guest.hostName,
        time: guest.checkInTime,
        pesantren: settings.name
      });

      QRCode.toDataURL(qrPayload, {
        width: 280,
        margin: 1,
        color: {
          dark: '#064e3b',
          light: '#ffffff'
        }
      }).then(url => setQrDataUrl(url)).catch(err => console.error(err));
    }
  }, [guest, settings]);

  if (!guest) return null;

  const dateFormatted = new Date(guest.checkInTime).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  const timeFormatted = new Date(guest.checkInTime).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit'
  });

  // Generate and Download Card as PNG Image
  const handleDownloadImage = async () => {
    if (!guest) return;
    setDownloadingImg(true);

    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas not supported');

      // Set high resolution for clear print & mobile viewing
      const width = 800;
      const height = 1150;
      canvas.width = width;
      canvas.height = height;

      // Background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);

      // Top Emerald Header
      ctx.fillStyle = '#064e3b';
      ctx.fillRect(0, 0, width, 220);

      // Gold accent bar
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, 220, width, 8);

      // Header Arabic Greeting
      ctx.fillStyle = '#a7f3d0';
      ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', width / 2, 55);

      // Header Pesantren Name
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 30px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(settings.name.toUpperCase(), width / 2, 105);

      // Tagline / Official Pass
      ctx.fillStyle = '#6ee7b7';
      ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('KARTU RESMI IZIN KUNJUNGAN TAMU / WALI SANTRI', width / 2, 140);

      ctx.fillStyle = '#ecfdf5';
      ctx.font = '14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(settings.address || 'Pondok Pesantren', width / 2, 175);

      // Ticket Badge Box
      ctx.fillStyle = '#ecfdf5';
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 3;
      const badgeY = 260;
      ctx.beginPath();
      ctx.roundRect(width / 2 - 190, badgeY, 380, 60, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#064e3b';
      ctx.font = 'bold 26px "Courier New", monospace';
      ctx.fillText(guest.ticketCode, width / 2, badgeY + 40);

      // Draw QR Code
      if (qrDataUrl) {
        const qrImage = new Image();
        qrImage.src = qrDataUrl;
        await new Promise((resolve) => {
          qrImage.onload = () => {
            const qrSize = 220;
            const qrX = (width - qrSize) / 2;
            const qrY = 345;

            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = '#e2e8f0';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20, 16);
            ctx.fill();
            ctx.stroke();

            ctx.drawImage(qrImage, qrX, qrY, qrSize, qrSize);
            resolve(true);
          };
        });
      }

      ctx.fillStyle = '#64748b';
      ctx.font = '14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Scan QR ini di Pos Satpam / Resepsionis Pesantren', width / 2, 605);

      // Divider line
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(60, 630);
      ctx.lineTo(width - 60, 630);
      ctx.stroke();

      // Guest Details Table Box
      let startY = 670;
      const rowGap = 42;
      const leftCol = 80;
      const rightCol = width - 80;

      const drawDetailRow = (label: string, value: string, isHighlight = false) => {
        ctx.fillStyle = '#64748b';
        ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(label, leftCol, startY);

        ctx.fillStyle = isHighlight ? '#064e3b' : '#0f172a';
        ctx.font = isHighlight ? 'bold 18px "Plus Jakarta Sans", sans-serif' : '600 17px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(value, rightCol, startY);

        // light dot divider
        ctx.strokeStyle = '#f1f5f9';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(leftCol, startY + 12);
        ctx.lineTo(rightCol, startY + 12);
        ctx.stroke();

        startY += rowGap;
      };

      drawDetailRow('Nama Lengkap Tamu:', `${guest.name} (${guest.guestCount} Org)`, true);
      drawDetailRow('Asal / Instansi:', guest.origin);
      drawDetailRow('Yang Ditemui:', guest.hostName, true);
      if (guest.santriClass) {
        drawDetailRow('Kamar / Kelas Santri:', guest.santriClass);
      }
      drawDetailRow('Keperluan:', guest.purpose);
      drawDetailRow('Waktu Masuk:', `${timeFormatted} WIB • ${dateFormatted}`);
      if (guest.vehiclePlate) {
        drawDetailRow('Kendaraan:', `${guest.vehicleType || 'Kendaraan'} (${guest.vehiclePlate})`);
      }

      // Footer Notice
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, height - 120, width, 120);

      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, height - 120);
      ctx.lineTo(width, height - 120);
      ctx.stroke();

      ctx.fillStyle = '#334155';
      ctx.font = 'bold 14px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TATA TERTIB KUNJUNGAN PESANTREN', width / 2, height - 80);

      ctx.fillStyle = '#64748b';
      ctx.font = '13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('1. Berpakaian sopan & menutup aurat • 2. Tunjukkan kartu ini saat check-out di pos keamanan', width / 2, height - 55);
      ctx.fillText(`Layanan Informasi & Notifikasi WhatsApp: ${settings.adminPhone || 'Admin Pesantren'}`, width / 2, height - 30);

      // Trigger download
      const imageURL = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.href = imageURL;
      downloadLink.download = `Tiket-Kunjungan-${guest.ticketCode}-${guest.name.replace(/\s+/g, '_')}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);

      setDownloadSuccess(true);
    } catch (err) {
      console.error('Error generating card image:', err);
    } finally {
      setDownloadingImg(false);
    }
  };

  // Send WhatsApp via Backend API (Fonnte)
  const handleSendViaApi = async (type: 'guest' | 'admin' | 'custom', customNum?: string) => {
    setSendingWA(true);
    setWaSendResult(null);

    const target = type === 'guest' ? guest.phone : type === 'admin' ? settings.adminPhone : customNum;

    try {
      const response = await fetch(`/api/guests/${guest.id}/send-whatsapp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetPhone: target,
          messageType: type === 'admin' ? 'admin' : 'guest'
        })
      });

      const resData = await response.json();
      if (resData.success) {
        setWaSendResult({
          success: true,
          message: resData.mode === 'simulated'
            ? `Tiket terkirim ke ${target} (Mode Simulasi Fonnte)`
            : `Tiket WhatsApp berhasil dikirim ke ${target}!`
        });
      } else {
        setWaSendResult({
          success: false,
          message: resData.message || 'Gagal mengirim pesan WhatsApp via Fonnte.'
        });
      }
    } catch (err: any) {
      setWaSendResult({
        success: false,
        message: err.message || 'Gagal menghubungi server pengirim WhatsApp.'
      });
    } finally {
      setSendingWA(false);
    }
  };

  // Direct WhatsApp Web / Mobile Launcher
  const handleDirectWhatsApp = (targetPhoneNum?: string) => {
    const rawTarget = targetPhoneNum || guest.phone;
    let cleanPhone = rawTarget.replace(/[^0-9]/g, '');
    if (cleanPhone.startsWith('0')) cleanPhone = '62' + cleanPhone.substring(1);
    else if (!cleanPhone.startsWith('62')) cleanPhone = '62' + cleanPhone;

    const shareText = `*KARTU IZIN KUNJUNGAN RESMI*\n*${settings.name}*\n\n` +
      `🎫 *Kode Tiket:* ${guest.ticketCode}\n` +
      `👤 *Nama Tamu:* ${guest.name} (${guest.guestCount} Orang)\n` +
      `🏢 *Asal:* ${guest.origin}\n` +
      `🎯 *Keperluan:* ${guest.purpose}\n` +
      `👨‍💼 *Yang Ditemui:* ${guest.hostName} ${guest.santriClass ? `(Kelas/Kamar: ${guest.santriClass})` : ''}\n` +
      `⏰ *Waktu Masuk:* ${timeFormatted} WIB • ${dateFormatted}\n\n` +
      `📌 *Petunjuk:* Tunjukkan kode tiket ini kepada petugas di Pos Keamanan / Resepsionis saat masuk dan keluar.`;

    const waUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(shareText)}`;
    window.open(waUrl, '_blank');
  };

  // Native Web Share (if supported on mobile)
  const handleNativeShare = async () => {
    const shareText = `Tiket Kunjungan Resmi Pesantren (${guest.ticketCode}) untuk ${guest.name}. Tunjukkan kode ini di Pos Satpam.`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Tiket Tamu - ${guest.ticketCode}`,
          text: shareText,
          url: window.location.origin
        });
      } catch (err) {
        // Fallback to direct WA
        handleDirectWhatsApp();
      }
    } else {
      handleDirectWhatsApp();
    }
  };

  const handleCopyTicketInfo = () => {
    const shareText = `[TIKET TAMU PESANTREN]\nNomor: ${guest.ticketCode}\nNama: ${guest.name}\nMenemui: ${guest.hostName}\nKeperluan: ${guest.purpose}\nWaktu: ${timeFormatted} WIB (${dateFormatted})`;
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) return;

    const win = window.open('', '_blank');
    if (!win) return;

    win.document.write(`
      <html>
        <head>
          <title>Kartu Tamu - ${guest.ticketCode}</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; display: flex; justify-content: center; padding: 20px; color: #1f2937; }
            .card { width: 340px; border: 2px solid #065f46; border-radius: 12px; padding: 16px; text-align: center; background: #fff; }
            .header { border-bottom: 2px dashed #059669; padding-bottom: 8px; margin-bottom: 12px; }
            .title { font-size: 14px; font-weight: bold; color: #065f46; text-transform: uppercase; margin: 0; }
            .subtitle { font-size: 11px; color: #4b5563; }
            .ticket-badge { background: #ecfdf5; border: 1px solid #059669; color: #065f46; font-size: 16px; font-weight: bold; padding: 4px 10px; border-radius: 6px; display: inline-block; margin: 8px 0; }
            .qr-img { width: 150px; height: 150px; margin: 8px auto; }
            .row { display: flex; justify-content: space-between; font-size: 11px; margin: 4px 0; text-align: left; }
            .label { color: #6b7280; font-weight: 500; }
            .val { font-weight: bold; color: #111827; }
            .footer { margin-top: 12px; border-top: 1px dashed #d1d5db; padding-top: 8px; font-size: 9px; color: #6b7280; }
            @media print {
              button { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="header">
              <div style="font-size: 11px; color: #047857; font-weight: bold;">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>
              <div class="title">${settings.name}</div>
              <div class="subtitle">KARTU IZIN KUNJUNGAN RESMI</div>
            </div>
            <div class="ticket-badge">${guest.ticketCode}</div>
            ${qrDataUrl ? `<img src="${qrDataUrl}" class="qr-img" />` : ''}
            <div style="margin-top: 6px;">
              <div class="row"><span class="label">Nama Tamu:</span><span class="val">${guest.name}</span></div>
              <div class="row"><span class="label">Asal / Instansi:</span><span class="val">${guest.origin}</span></div>
              <div class="row"><span class="label">Yang Ditemui:</span><span class="val">${guest.hostName}</span></div>
              ${guest.santriClass ? `<div class="row"><span class="label">Kamar/Kelas:</span><span class="val">${guest.santriClass}</span></div>` : ''}
              <div class="row"><span class="label">Keperluan:</span><span class="val">${guest.purpose}</span></div>
              <div class="row"><span class="label">Waktu Masuk:</span><span class="val">${timeFormatted} WIB (${dateFormatted})</span></div>
              <div class="row"><span class="label">Rombongan:</span><span class="val">${guest.guestCount} Orang</span></div>
            </div>
            <div class="footer">
              Harap kenakan kartu ini selama berada di lingkungan pondok pesantren.<br/>
              Kembalikan kartu ke Pos Keamanan saat keluar.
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
          
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-emerald-950 border border-emerald-700/60 text-emerald-300 mb-2 shadow-inner">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          
          <div className="text-[11px] text-emerald-300 font-arabic">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</div>
          <h3 className="text-base font-bold tracking-tight text-white">Kunjungan Berhasil Terdaftar</h3>
          <p className="text-xs text-emerald-200/80 mt-0.5">{settings.name}</p>
        </div>

        <div className="p-5 space-y-4">
          {/* Post-Download / WhatsApp Alert Banner */}
          {downloadSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl flex items-start gap-2.5 text-xs text-emerald-900 animate-in fade-in duration-200">
              <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-emerald-950 font-bold">Kartu Izin Berhasil Di-download!</strong>
                <span>Gambar kartu telah disimpan di perangkat Anda. Kirimkan juga rincian tiket ini ke WhatsApp tamu atau satpam di bawah ini.</span>
              </div>
            </div>
          )}

          {/* WA Send Result Feedback */}
          {waSendResult && (
            <div className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
              waSendResult.success ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-rose-50 border-rose-300 text-rose-900'
            }`}>
              {waSendResult.success ? <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" /> : <X className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />}
              <div className="flex-1 font-medium">{waSendResult.message}</div>
            </div>
          )}

          {/* Card Content Ready for Print/Screenshot */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3" ref={printRef}>
            {/* Badge Code */}
            <div className="text-center pb-3 border-b border-slate-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Nomor Registrasi Tamu</span>
              <div className="mt-1 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-900 font-mono text-base font-bold tracking-wider">
                <QrCode className="w-4 h-4 text-emerald-700" />
                {guest.ticketCode}
              </div>
              
              {/* QR Code graphic */}
              <div className="mt-2.5 flex justify-center">
                {qrDataUrl ? (
                  <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-2xs inline-block">
                    <img src={qrDataUrl} alt="QR Tiket Tamu" className="w-28 h-28 object-contain" />
                  </div>
                ) : (
                  <div className="w-28 h-28 bg-slate-100 animate-pulse rounded-lg flex items-center justify-center text-xs text-slate-400">
                    Membuat QR...
                  </div>
                )}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Scan QR ini di Pos Satpam / Resepsionis saat masuk & keluar</p>
            </div>

            {/* Details */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-start">
                <span className="text-slate-500 flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-emerald-700" /> Nama Tamu:</span>
                <span className="font-semibold text-slate-900 text-right">{guest.name} <span className="text-slate-500 font-normal">({guest.guestCount} org)</span></span>
              </div>

              <div className="flex justify-between items-start">
                <span className="text-slate-500 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-emerald-700" /> Asal / Instansi:</span>
                <span className="font-medium text-slate-800 text-right">{guest.origin}</span>
              </div>

              <div className="flex justify-between items-start">
                <span className="text-slate-500 flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-emerald-700" /> Yang Ditemui:</span>
                <span className="font-semibold text-emerald-800 text-right">{guest.hostName}</span>
              </div>

              {guest.santriClass && (
                <div className="flex justify-between items-start">
                  <span className="text-slate-500 flex items-center gap-1.5">📚 Kamar / Asrama:</span>
                  <span className="font-medium text-slate-800 text-right">{guest.santriClass}</span>
                </div>
              )}

              <div className="flex justify-between items-start">
                <span className="text-slate-500 flex items-center gap-1.5">🎯 Keperluan:</span>
                <span className="font-medium text-slate-800 text-right">{guest.purpose}</span>
              </div>

              <div className="flex justify-between items-start">
                <span className="text-slate-500 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-emerald-700" /> Waktu Masuk:</span>
                <span className="font-medium text-slate-800 text-right">{timeFormatted} WIB • {dateFormatted}</span>
              </div>

              {guest.vehiclePlate && (
                <div className="flex justify-between items-start">
                  <span className="text-slate-500">🚗 Kendaraan:</span>
                  <span className="font-medium text-slate-800 text-right">{guest.vehicleType || 'Kendaraan'} ({guest.vehiclePlate})</span>
                </div>
              )}
            </div>
          </div>

          {/* Section: Download & WhatsApp Hub Integration */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-emerald-700" />
                Hubungkan & Kirim ke WhatsApp:
              </span>
              <button
                onClick={handleCopyTicketInfo}
                className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                {copied ? 'Teks Tersalin!' : 'Salin Teks Tiket'}
              </button>
            </div>

            {/* Primary Action Buttons: Download Image & Direct WA Send */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Button 1: Download PNG Image */}
              <button
                onClick={handleDownloadImage}
                disabled={downloadingImg}
                className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 text-emerald-400" />
                <span>{downloadingImg ? 'Membuat Gambar...' : 'Download Kartu (PNG)'}</span>
              </button>

              {/* Button 2: Direct WhatsApp to Guest */}
              <button
                onClick={() => handleDirectWhatsApp(guest.phone)}
                className="py-2.5 px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-emerald-200" />
                <span>Buka & Kirim WhatsApp</span>
              </button>
            </div>

            {/* Secondary Fonnte Automated Senders */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
              <div className="text-[11px] font-bold text-slate-700">
                Kirim Notifikasi Otomatis (Fonnte API Gateway):
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleSendViaApi('guest')}
                  disabled={sendingWA}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-emerald-50 hover:border-emerald-300 text-slate-700 text-[11px] font-semibold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
                >
                  <Send className="w-3 h-3 text-emerald-600" />
                  Kirim ke HP Tamu ({guest.phone})
                </button>

                {settings.adminPhone && (
                  <button
                    type="button"
                    onClick={() => handleSendViaApi('admin')}
                    disabled={sendingWA}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-emerald-50 hover:border-emerald-300 text-slate-700 text-[11px] font-semibold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
                  >
                    <Send className="w-3 h-3 text-emerald-600" />
                    Kirim ke Admin / Satpam
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowCustomPhone(!showCustomPhone)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-[11px] font-semibold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
                >
                  <PhoneCall className="w-3 h-3 text-slate-500" />
                  Nomor Lain...
                </button>
              </div>

              {/* Expandable Custom Phone Input */}
              {showCustomPhone && (
                <div className="pt-2 flex items-center gap-2 animate-in fade-in duration-150">
                  <input
                    type="text"
                    placeholder="Masukkan No. WhatsApp (cth: 081234567890)"
                    value={customPhone}
                    onChange={e => setCustomPhone(e.target.value)}
                    className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (customPhone.trim()) {
                        handleDirectWhatsApp(customPhone.trim());
                      }
                    }}
                    disabled={!customPhone.trim()}
                    className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-semibold transition-all flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Kirim
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            Cetak Fisik
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Selesai / Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

