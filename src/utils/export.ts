import * as XLSX from 'xlsx';
import { Guest } from '../types';

export function exportGuestsToExcel(guests: Guest[], filename = 'Laporan_Buku_Tamu_Pesantren.xlsx') {
  const data = guests.map((g, index) => {
    const checkIn = new Date(g.checkInTime).toLocaleString('id-ID');
    const checkOut = g.checkOutTime ? new Date(g.checkOutTime).toLocaleString('id-ID') : '-';
    
    return {
      'No': index + 1,
      'Kode Tiket': g.ticketCode,
      'Waktu Masuk': checkIn,
      'Waktu Keluar': checkOut,
      'Nama Lengkap': g.name,
      'No. WhatsApp': g.phone,
      'Asal / Instansi': g.origin,
      'Hubungan': g.relation,
      'Keperluan': g.purpose,
      'Detail Keperluan': g.purposeDetail || '-',
      'Yang Ditemui': g.hostName,
      'Peran / Jabatan': g.hostRole.toUpperCase(),
      'Kelas / Asrama Santri': g.santriClass || '-',
      'Jumlah Rombongan': g.guestCount,
      'Kendaraan': g.vehiclePlate ? `${g.vehicleType || 'Kendaraan'} (${g.vehiclePlate})` : (g.vehicleType || '-'),
      'Status Kunjungan': g.status.toUpperCase(),
      'Status WA Fonnte': g.waNotificationStatus === 'sent' ? 'Terkirim (Live)' : g.waNotificationStatus === 'simulated' ? 'Terkirim (Simulasi)' : g.waNotificationStatus === 'failed' ? 'Gagal' : 'Belum Terkirim',
      'Catatan Petugas': g.notes || '-'
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(data);
  
  // Set column widths
  const colWidths = [
    { wch: 5 },  // No
    { wch: 16 }, // Kode Tiket
    { wch: 18 }, // Waktu Masuk
    { wch: 18 }, // Waktu Keluar
    { wch: 22 }, // Nama
    { wch: 15 }, // WA
    { wch: 20 }, // Asal
    { wch: 15 }, // Hubungan
    { wch: 20 }, // Keperluan
    { wch: 25 }, // Detail
    { wch: 22 }, // Yang Ditemui
    { wch: 15 }, // Jabatan
    { wch: 20 }, // Kelas
    { wch: 10 }, // Rombongan
    { wch: 18 }, // Kendaraan
    { wch: 15 }, // Status
    { wch: 18 }, // Status WA
    { wch: 25 }  // Catatan
  ];
  worksheet['!cols'] = colWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Data Tamu');
  XLSX.writeFile(workbook, filename);
}

export function printGuestReport(guests: Guest[], pesantrenName: string, dateRangeText = 'Semua Periode') {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const rows = guests.map((g, idx) => `
    <tr style="border-bottom: 1px solid #e5e7eb;">
      <td style="padding: 8px; text-align: center; font-size: 11px;">${idx + 1}</td>
      <td style="padding: 8px; font-size: 11px; font-weight: bold; color: #065f46;">${g.ticketCode}</td>
      <td style="padding: 8px; font-size: 11px;">${new Date(g.checkInTime).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB<br/><span style="color:#6b7280; font-size:9px;">${new Date(g.checkInTime).toLocaleDateString('id-ID')}</span></td>
      <td style="padding: 8px; font-size: 11px; font-weight: 600;">${g.name}<br/><span style="font-weight: normal; color: #4b5563; font-size: 10px;">${g.phone}</span></td>
      <td style="padding: 8px; font-size: 11px;">${g.origin}<br/><span style="color:#059669; font-size: 10px;">(${g.relation})</span></td>
      <td style="padding: 8px; font-size: 11px;"><strong>${g.purpose}</strong>${g.purposeDetail ? `<br/><span style="color:#4b5563; font-size:10px;">${g.purposeDetail}</span>` : ''}</td>
      <td style="padding: 8px; font-size: 11px;"><strong>${g.hostName}</strong>${g.santriClass ? `<br/><span style="color:#047857; font-size:9px;">${g.santriClass}</span>` : ''}</td>
      <td style="padding: 8px; font-size: 11px; text-align: center;">${g.guestCount} org<br/><span style="font-size:9px; color:#6b7280;">${g.vehiclePlate || '-'}</span></td>
      <td style="padding: 8px; font-size: 11px; text-align: center;">
        <span style="display:inline-block; padding: 2px 6px; border-radius: 9999px; font-size: 9px; font-weight: bold; background-color: ${
          g.status === 'selesai' ? '#d1fae5; color: #065f46;' :
          g.status === 'berkunjung' ? '#dbeafe; color: #1e40af;' :
          '#fef3c7; color: #92400e;'
        }">
          ${g.status.toUpperCase()}
        </span>
      </td>
    </tr>
  `).join('');

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Laporan Kunjungan Tamu - ${pesantrenName}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; padding: 20px; color: #111827; }
          .header { text-align: center; border-bottom: 2px solid #065f46; padding-bottom: 12px; margin-bottom: 20px; }
          .title { font-size: 18px; font-weight: bold; color: #065f46; margin: 0; text-transform: uppercase; }
          .subtitle { font-size: 12px; color: #4b5563; margin-top: 4px; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          th { background-color: #f3f4f6; padding: 8px; font-size: 11px; text-align: left; border-bottom: 1px solid #d1d5db; }
          .footer { margin-top: 30px; display: flex; justify-content: space-between; font-size: 11px; }
          @media print {
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div style="font-size: 14px; font-weight: bold; color: #047857; margin-bottom: 2px;">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>
          <h1 class="title">REKAPITULASI BUKU TAMU DIGITAL</h1>
          <div class="title" style="font-size: 15px; font-weight: 600; color: #1f2937;">${pesantrenName}</div>
          <div class="subtitle">Periode: ${dateRangeText} | Dicetak pada: ${new Date().toLocaleString('id-ID')} | Total Tamu: ${guests.length} orang</div>
        </div>

        <div style="margin-bottom: 15px; display: flex; gap: 10px;">
          <button onclick="window.print()" style="background:#065f46; color:white; border:none; padding:8px 16px; border-radius:4px; font-weight:bold; cursor:pointer;">Cetak Sekarang (Print)</button>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 4%;">No</th>
              <th style="width: 12%;">Tiket</th>
              <th style="width: 10%;">Waktu</th>
              <th style="width: 15%;">Nama Tamu</th>
              <th style="width: 15%;">Asal & Hubungan</th>
              <th style="width: 18%;">Keperluan</th>
              <th style="width: 14%;">Yang Ditemui</th>
              <th style="width: 6%; text-align:center;">Jml</th>
              <th style="width: 6%; text-align:center;">Status</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>

        <div class="footer">
          <div>
            <p>Mengetahui,<br/><strong>Kepala Keamanan / Satpam</strong></p>
            <br/><br/><br/>
            <p>( ........................................ )</p>
          </div>
          <div style="text-align: right;">
            <p>${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}<br/><strong>Petugas Penerima Tamu</strong></p>
            <br/><br/><br/>
            <p>( ........................................ )</p>
          </div>
        </div>
      </body>
    </html>
  `);

  printWindow.document.close();
}
