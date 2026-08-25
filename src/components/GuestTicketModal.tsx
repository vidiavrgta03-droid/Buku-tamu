import React, { useEffect, useState, useRef } from 'react';
import QRCode from 'qrcode';
import { CheckCircle2, QrCode, Printer, Share2, X, Clock, MapPin, User, ShieldCheck, PhoneCall } from 'lucide-react';
import { Guest, PesantrenSettings } from '../types';

interface Props {
  guest: Guest | null;
  settings: PesantrenSettings;
  onClose: () => void;
}

export const GuestTicketModal: React.FC<Props> = ({ guest, settings, onClose }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (guest) {
      // Generate QR Code containing the ticket verification URL or ticket payload
      const qrPayload = JSON.stringify({
        ticket: guest.ticketCode,
        name: guest.name,
        host: guest.hostName,
        time: guest.checkInTime
      });

      QRCode.toDataURL(qrPayload, {
        width: 240,
        margin: 1,
        color: {
          dark: '#064e3b',
          light: '#ffffff'
        }
      }).then(url => setQrDataUrl(url)).catch(err => console.error(err));
    }
  }, [guest]);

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

  const handleShareWA = () => {
    const text = `*KARTU KUNJUNGAN TAMU*\n*${settings.name}*\n\nKode Tiket: *${guest.ticketCode}*\nNama: ${guest.name}\nKeperluan: ${guest.purpose}\nMenemui: ${guest.hostName}\nWaktu: ${timeFormatted} WIB\n\nTunjukkan kode tiket ini kepada petugas di Pos Keamanan/Resepsionis.`;
    const url = `https://api.whatsapp.com/send?phone=${guest.phone.replace(/[^0-9]/g, '')}&text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-md bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header Ribbon - Geometric Balance */}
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

        {/* Card Content Ready for Print/Screenshot */}
        <div className="p-6" ref={printRef}>
          {/* Badge Code */}
          <div className="text-center pb-4 border-b border-slate-200">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Nomor Registrasi Tamu</span>
            <div className="mt-1.5 inline-flex items-center gap-2 px-4 py-1.5 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-900 font-mono text-lg font-bold tracking-wider">
              <QrCode className="w-4 h-4 text-emerald-700" />
              {guest.ticketCode}
            </div>
            
            {/* QR Code graphic */}
            <div className="mt-3 flex justify-center">
              {qrDataUrl ? (
                <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-2xs inline-block">
                  <img src={qrDataUrl} alt="QR Tiket Tamu" className="w-32 h-32 object-contain" />
                </div>
              ) : (
                <div className="w-32 h-32 bg-slate-100 animate-pulse rounded-lg flex items-center justify-center text-xs text-slate-400">
                  Membuat QR...
                </div>
              )}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Scan QR ini di Pos Satpam / Resepsionis saat masuk & keluar</p>
          </div>

          {/* Details */}
          <div className="py-4 space-y-2.5 text-xs">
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

            {/* WA Notification Status Badge */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-slate-500">Status Notifikasi WA:</span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                {guest.waNotificationStatus === 'sent' ? 'Terkirim ke Admin & Tamu' : 'Terkirim (Simulasi Fonnte)'}
              </span>
            </div>
          </div>

          {/* Guidelines Box */}
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-[11px] text-slate-700 leading-relaxed">
            <p className="font-semibold flex items-center gap-1 text-slate-900 mb-0.5">
              📌 Petunjuk Kunjungan:
            </p>
            <ul className="list-disc list-inside space-y-0.5 text-slate-600 pl-1">
              <li>Silakan menunggu dengan tertib di Ruang Tamu / Lobi Utama.</li>
              <li>Wajib berbusana rapi dan menutup aurat sesuai adab pesantren.</li>
              <li>Tunjukkan kode tiket ini kepada petugas saat keluar.</li>
            </ul>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 grid grid-cols-2 gap-3">
          <button
            onClick={handlePrint}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors shadow-2xs cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            Cetak Kartu
          </button>
          <button
            onClick={handleShareWA}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors shadow-sm cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            Kirim ke WA Tamu
          </button>
        </div>
      </div>
    </div>
  );
};
