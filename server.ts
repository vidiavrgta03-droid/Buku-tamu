import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

// Types
export interface Guest {
  id: string;
  ticketCode: string;
  name: string;
  phone: string;
  origin: string;
  purpose: string;
  purposeDetail?: string;
  hostName: string;
  hostRole: string;
  santriClass?: string;
  relation: string;
  guestCount: number;
  vehiclePlate?: string;
  vehicleType?: string;
  photoUrl?: string;
  checkInTime: string;
  checkOutTime?: string;
  status: 'menunggu' | 'berkunjung' | 'selesai' | 'ditolak';
  notes?: string;
  waNotificationSent: boolean;
  waNotificationStatus: 'sent' | 'simulated' | 'failed' | 'not_configured';
  createdAt: string;
}

export interface PesantrenSettings {
  name: string;
  tagline: string;
  address: string;
  adminPhone: string;
  satpamPhone: string;
  fonnteToken: string;
  autoSendAdminWA: boolean;
  autoSendGuestWA: boolean;
  adminTemplate: string;
  guestTemplate: string;
  statusUpdateTemplate: string;
  operatingHours: string;
}

export interface WALog {
  id: string;
  timestamp: string;
  target: string;
  type: 'admin_notification' | 'guest_confirmation' | 'status_update' | 'test';
  message: string;
  status: 'success' | 'simulated' | 'failed';
  responseDetail?: string;
}

// In-Memory Database Store (Initialized with realistic pesantren data)
const defaultSettings: PesantrenSettings = {
  name: process.env.PESANTREN_NAME || 'Pondok Pesantren Raudhatul Hasanah',
  tagline: 'Mencetak Generasi Qurani, Berakhlakul Karimah, & Berwawasan Global',
  address: 'Jl. Pesantren No. 45, Kompleks Islamic Center, Jambi',
  adminPhone: process.env.ADMIN_WHATSAPP || '6281234567890',
  satpamPhone: '6281298765432',
  fonnteToken: process.env.FONNTE_TOKEN || 'KgvMFHcJtLUWpC4PH6yq',
  autoSendAdminWA: true,
  autoSendGuestWA: true,
  adminTemplate: `🔔 *NOTIFIKASI TAMU BARU - {pesantren}*

📅 Tanggal: {tanggal}
⏰ Waktu: {waktu} WIB
🎫 Kode Tiket: {tiket}

👤 *Nama Tamu:* {nama} ({rombongan} orang)
🏢 *Asal / Instansi:* {asal}
📱 *WhatsApp:* {wa}
🤝 *Hubungan:* {hubungan}

🎯 *Keperluan:* {keperluan}
👨‍💼 *Yang Ditemui:* {yang_ditemui} ({peran_host})
{detail_santri}
🚗 *Kendaraan:* {kendaraan}

📍 *Status Saat Ini:* {status}
Mohon konfirmasi dan persilakan tamu menuju ruang tunggu.
Dashboard: {app_url}`,
  guestTemplate: `Assalamu'alaikum Wr. Wb.
Yth. Bpk/Ibu *{nama}*,

Terima kasih telah mengisi Buku Tamu Digital *{pesantren}*.

🎫 *KODE KUNJUNGAN:* *{tiket}*
⏰ Waktu Masuk: {waktu} WIB
👨‍💼 Yang Ditemui: {yang_ditemui}
🎯 Keperluan: {keperluan}

Silakan menuju pos pelayanan / ruang tunggu tamu. Tunjukkan pesan ini atau kode tiket kepada petugas keamanan di lokasi.

Wassalamu'alaikum Wr. Wb.`,
  statusUpdateTemplate: `🔔 *UPDATE STATUS KUNJUNGAN - {pesantren}*

Yth. Bpk/Ibu *{nama}*,
Status kunjungan Anda (Tiket: *{tiket}*) telah diperbarui:
👉 *Status: {status}*

Catatan Petugas: {catatan}
Terima kasih atas kunjungannya.`,
  operatingHours: '07.30 - 17.30 WIB'
};

let settings: PesantrenSettings = { ...defaultSettings };

let guests: Guest[] = [
  {
    id: 'gst-1',
    ticketCode: 'T-20260825-001',
    name: 'H. Syarifuddin, S.Ag',
    phone: '081234567890',
    origin: 'Kementerian Agama Kota Jambi',
    purpose: 'Urusan Kedinasan / Kemenag',
    purposeDetail: 'Koordinasi Akreditasi Madrasah Tsanawiyah',
    hostName: 'KH. Abdullah Maksum (Pimpinan Pondok)',
    hostRole: 'pimpinan',
    relation: 'Tamu Kedinasan',
    guestCount: 2,
    vehiclePlate: 'BH 1234 AA',
    vehicleType: 'Mobil Dinas',
    checkInTime: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    checkOutTime: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
    status: 'selesai',
    notes: 'Pertemuan di ruang pimpinan selesai dengan lancar.',
    waNotificationSent: true,
    waNotificationStatus: 'sent',
    createdAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString()
  },
  {
    id: 'gst-2',
    ticketCode: 'T-20260825-002',
    name: 'Ibu Fatimah Zahra',
    phone: '085277889900',
    origin: 'Muara Bulian, Batanghari',
    purpose: 'Menjenguk Santri',
    purposeDetail: 'Mengantarkan perlengkapan & vitamin santri',
    hostName: 'Muhammad Farhan (Santri Kelas 2 Tsanawiyah)',
    hostRole: 'santri',
    santriClass: 'Kelas 2A - Asrama Umar bin Khattab (Kamar 12)',
    relation: 'Wali Santri',
    guestCount: 3,
    vehiclePlate: 'BH 5678 XY',
    vehicleType: 'Mobil Pribadi',
    checkInTime: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
    status: 'berkunjung',
    notes: 'Tamu berada di Gazebo Kunjungan Wali Santri.',
    waNotificationSent: true,
    waNotificationStatus: 'sent',
    createdAt: new Date(Date.now() - 90 * 60 * 1000).toISOString()
  },
  {
    id: 'gst-3',
    ticketCode: 'T-20260825-003',
    name: 'Ustadz Ridwan Al-Bantani',
    phone: '081399887766',
    origin: 'Alumni Angkatan 2018 - Serang Banten',
    purpose: 'Silaturahmi Pengasuh / Kyai',
    purposeDetail: 'Silaturahmi menjelang pernikahan & mohon doa restu',
    hostName: 'Ustadz Ahmad Fauzan, Lc. (Kepala Asrama)',
    hostRole: 'ustadz',
    relation: 'Alumni Pesantren',
    guestCount: 1,
    vehiclePlate: 'B 4321 CDE',
    vehicleType: 'Sepeda Motor',
    checkInTime: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    status: 'menunggu',
    notes: 'Menunggu di Ruang Tamu Utama / Lobi Kantor.',
    waNotificationSent: true,
    waNotificationStatus: 'sent',
    createdAt: new Date(Date.now() - 25 * 60 * 1000).toISOString()
  },
  {
    id: 'gst-4',
    ticketCode: 'T-20260825-004',
    name: 'Budi Santoso (Kurir JNE Express)',
    phone: '087811223344',
    origin: 'JNE Express Cabang Jambi',
    purpose: 'Pengiriman Barang / Paket',
    purposeDetail: 'Drop 4 paket kiriman untuk santri putri & administrasi',
    hostName: 'Bagian Tata Usaha / Penerimaan Paket',
    hostRole: 'tata_usaha',
    relation: 'Vendor / Ekspedisi',
    guestCount: 1,
    vehiclePlate: 'BH 8899 JNE',
    vehicleType: 'Sepeda Motor Box',
    checkInTime: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    checkOutTime: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    status: 'selesai',
    notes: 'Paket telah diterima dan diserahkan ke pos satpam.',
    waNotificationSent: true,
    waNotificationStatus: 'sent',
    createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString()
  }
];

let waLogs: WALog[] = [
  {
    id: 'walog-1',
    timestamp: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
    target: settings.adminPhone,
    type: 'admin_notification',
    message: 'Notifikasi Tamu Baru: Ibu Fatimah Zahra (Menjenguk Santri Farhan)',
    status: 'success',
    responseDetail: 'Delivered via Fonnte WhatsApp API (Simulated / Gateway ready)'
  },
  {
    id: 'walog-2',
    timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    target: settings.adminPhone,
    type: 'admin_notification',
    message: 'Notifikasi Tamu Baru: Ustadz Ridwan Al-Bantani (Silaturahmi)',
    status: 'success',
    responseDetail: 'Delivered via Fonnte WhatsApp API'
  }
];

// Helper: Normalize Indonesian phone numbers to 628xxx format
function formatWhatsAppNumber(phone: string): string {
  let cleaned = phone.replace(/[^0-9]/g, '');
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.substring(1);
  } else if (cleaned.startsWith('+62')) {
    cleaned = cleaned.substring(1);
  } else if (!cleaned.startsWith('62') && cleaned.length >= 9) {
    cleaned = '62' + cleaned;
  }
  return cleaned;
}

// Function to send message via Fonnte API
async function sendFonnteWhatsApp(target: string, message: string, tokenOverride?: string): Promise<{ success: boolean; data?: any; error?: string; mode: 'live' | 'simulated' }> {
  const token = tokenOverride || settings.fonnteToken || process.env.FONNTE_TOKEN;
  const formattedTarget = formatWhatsAppNumber(target);

  if (!token || token.trim() === '') {
    // Simulated Mode: Token not provided yet. Record successful simulation log
    console.log(`[Fonnte Simulated WA to ${formattedTarget}]:\n${message}`);
    return {
      success: true,
      mode: 'simulated',
      data: {
        status: true,
        message: 'Pesan berhasil disimulasikan (Token Fonnte belum dimasukkan di pengaturan). Tambahkan Token Fonnte untuk pengiriman live WhatsApp.'
      }
    };
  }

  try {
    const formData = new URLSearchParams();
    formData.append('target', formattedTarget);
    formData.append('message', message);
    formData.append('countryCode', '62'); // Default Indonesia

    const response = await fetch('https://api.fonnte.com/send', {
      method: 'POST',
      headers: {
        'Authorization': token.trim(),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString()
    });

    const result = await response.json();
    console.log(`[Fonnte API Response]:`, result);

    if (response.ok && (result.status === true || result.status === 'true' || result.target)) {
      return { success: true, mode: 'live', data: result };
    } else {
      return {
        success: false,
        mode: 'live',
        error: result.reason || result.message || 'Gagal mengirim pesan melalui Fonnte API'
      };
    }
  } catch (err: any) {
    console.error('Error calling Fonnte API:', err);
    return {
      success: false,
      mode: 'live',
      error: err.message || 'Terjadi kesalahan jaringan saat menghubungi Fonnte API'
    };
  }
}

// Format template with guest details
function fillTemplate(template: string, guest: Guest, currentSettings: PesantrenSettings): string {
  const dateObj = new Date(guest.checkInTime);
  const tanggal = dateObj.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  const waktu = dateObj.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit'
  });

  const detailSantri = guest.santriClass ? `📚 *Kelas/Kamar Santri:* ${guest.santriClass}` : '';
  const kendaraan = guest.vehiclePlate ? `${guest.vehicleType || 'Kendaraan'} (${guest.vehiclePlate})` : (guest.vehicleType || 'Tidak membawa kendaraan');

  const statusLabel = guest.status === 'menunggu' ? 'MENUNGGU KONFIRMASI'
    : guest.status === 'berkunjung' ? 'SEDANG BERKUNJUNG'
    : guest.status === 'selesai' ? 'SELESAI' : 'DITOLAK';

  return template
    .replace(/{pesantren}/g, currentSettings.name)
    .replace(/{tanggal}/g, tanggal)
    .replace(/{waktu}/g, waktu)
    .replace(/{tiket}/g, guest.ticketCode)
    .replace(/{nama}/g, guest.name)
    .replace(/{asal}/g, guest.origin)
    .replace(/{wa}/g, guest.phone)
    .replace(/{keperluan}/g, guest.purposeDetail ? `${guest.purpose} (${guest.purposeDetail})` : guest.purpose)
    .replace(/{yang_ditemui}/g, guest.hostName)
    .replace(/{peran_host}/g, guest.hostRole.toUpperCase())
    .replace(/{hubungan}/g, guest.relation)
    .replace(/{rombongan}/g, String(guest.guestCount || 1))
    .replace(/{detail_santri}/g, detailSantri)
    .replace(/{kendaraan}/g, kendaraan)
    .replace(/{status}/g, statusLabel)
    .replace(/{catatan}/g, guest.notes || '-')
    .replace(/{app_url}/g, process.env.APP_URL || 'http://localhost:3000');
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // --- API Routes ---

  // Health check
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Get Settings
  app.get('/api/settings', (req: Request, res: Response) => {
    // Mask the token for safety when returning to client, but show status
    const hasToken = Boolean(settings.fonnteToken && settings.fonnteToken.trim().length > 5);
    res.json({
      ...settings,
      fonnteTokenMasked: hasToken ? `${settings.fonnteToken.substring(0, 4)}••••••••` : '',
      isTokenConfigured: hasToken
    });
  });

  // Update Settings
  app.put('/api/settings', (req: Request, res: Response) => {
    const {
      name,
      tagline,
      address,
      adminPhone,
      satpamPhone,
      fonnteToken,
      autoSendAdminWA,
      autoSendGuestWA,
      adminTemplate,
      guestTemplate,
      statusUpdateTemplate,
      operatingHours
    } = req.body;

    if (name) settings.name = name;
    if (tagline !== undefined) settings.tagline = tagline;
    if (address !== undefined) settings.address = address;
    if (adminPhone !== undefined) settings.adminPhone = adminPhone;
    if (satpamPhone !== undefined) settings.satpamPhone = satpamPhone;
    if (fonnteToken !== undefined) settings.fonnteToken = fonnteToken;
    if (autoSendAdminWA !== undefined) settings.autoSendAdminWA = Boolean(autoSendAdminWA);
    if (autoSendGuestWA !== undefined) settings.autoSendGuestWA = Boolean(autoSendGuestWA);
    if (adminTemplate !== undefined) settings.adminTemplate = adminTemplate;
    if (guestTemplate !== undefined) settings.guestTemplate = guestTemplate;
    if (statusUpdateTemplate !== undefined) settings.statusUpdateTemplate = statusUpdateTemplate;
    if (operatingHours !== undefined) settings.operatingHours = operatingHours;

    res.json({ success: true, message: 'Pengaturan berhasil disimpan', settings });
  });

  // Get Summary Statistics
  app.get('/api/stats', (req: Request, res: Response) => {
    const today = new Date().toISOString().split('T')[0];
    const thisMonth = today.substring(0, 7);

    const todayGuests = guests.filter(g => g.checkInTime.startsWith(today));
    const monthGuests = guests.filter(g => g.checkInTime.startsWith(thisMonth));
    const activeGuests = guests.filter(g => g.status === 'berkunjung');
    const waitingGuests = guests.filter(g => g.status === 'menunggu');
    const finishedGuests = guests.filter(g => g.status === 'selesai');

    // Count by purpose
    const purposeCounts: Record<string, number> = {};
    guests.forEach(g => {
      purposeCounts[g.purpose] = (purposeCounts[g.purpose] || 0) + 1;
    });

    res.json({
      totalAllTime: guests.length,
      todayTotal: todayGuests.length,
      monthTotal: monthGuests.length,
      activeCount: activeGuests.length,
      waitingCount: waitingGuests.length,
      finishedCount: finishedGuests.length,
      purposeCounts
    });
  });

  // Get Guests List with Filtering & Search
  app.get('/api/guests', (req: Request, res: Response) => {
    const { status, date, search, relation, purpose } = req.query;

    let filtered = [...guests];

    if (status && status !== 'all') {
      filtered = filtered.filter(g => g.status === status);
    }

    if (date) {
      filtered = filtered.filter(g => g.checkInTime.startsWith(String(date)));
    }

    if (relation && relation !== 'all') {
      filtered = filtered.filter(g => g.relation === relation);
    }

    if (purpose && purpose !== 'all') {
      filtered = filtered.filter(g => g.purpose === purpose);
    }

    if (search) {
      const q = String(search).toLowerCase();
      filtered = filtered.filter(g =>
        g.name.toLowerCase().includes(q) ||
        g.phone.includes(q) ||
        g.origin.toLowerCase().includes(q) ||
        g.hostName.toLowerCase().includes(q) ||
        g.ticketCode.toLowerCase().includes(q) ||
        (g.santriClass && g.santriClass.toLowerCase().includes(q))
      );
    }

    // Sort newest first
    filtered.sort((a, b) => new Date(b.checkInTime).getTime() - new Date(a.checkInTime).getTime());

    res.json({ guests: filtered, total: filtered.length });
  });

  // Get Single Guest by ID or Ticket Code
  app.get('/api/guests/:identifier', (req: Request, res: Response) => {
    const { identifier } = req.params;
    const guest = guests.find(g => g.id === identifier || g.ticketCode.toLowerCase() === identifier.toLowerCase());

    if (!guest) {
      return res.status(404).json({ success: false, message: 'Data tamu tidak ditemukan' });
    }

    res.json({ success: true, guest });
  });

  // Register New Guest
  app.post('/api/guests', async (req: Request, res: Response) => {
    const {
      name,
      phone,
      origin,
      purpose,
      purposeDetail,
      hostName,
      hostRole = 'santri',
      santriClass,
      relation = 'Wali Santri',
      guestCount = 1,
      vehiclePlate,
      vehicleType,
      photoUrl,
      notes
    } = req.body;

    if (!name || !phone || !origin || !purpose || !hostName) {
      return res.status(400).json({
        success: false,
        message: 'Mohon lengkapi semua data wajib (Nama, No. WhatsApp, Asal, Keperluan, dan Yang Ditemui).'
      });
    }

    const todayDateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const todayCount = guests.filter(g => g.checkInTime.startsWith(new Date().toISOString().slice(0, 10))).length + 1;
    const sequenceNum = String(todayCount).padStart(3, '0');
    const ticketCode = `T-${todayDateStr}-${sequenceNum}`;

    const newGuest: Guest = {
      id: `gst-${Date.now()}`,
      ticketCode,
      name: name.trim(),
      phone: phone.trim(),
      origin: origin.trim(),
      purpose: purpose.trim(),
      purposeDetail: purposeDetail?.trim(),
      hostName: hostName.trim(),
      hostRole: hostRole || 'santri',
      santriClass: santriClass?.trim(),
      relation: relation || 'Wali Santri',
      guestCount: Number(guestCount) || 1,
      vehiclePlate: vehiclePlate?.trim()?.toUpperCase(),
      vehicleType: vehicleType?.trim(),
      photoUrl: photoUrl || undefined,
      checkInTime: new Date().toISOString(),
      status: 'menunggu',
      notes: notes?.trim(),
      waNotificationSent: false,
      waNotificationStatus: 'not_configured',
      createdAt: new Date().toISOString()
    };

    // Save to list
    guests.unshift(newGuest);

    // Prepare & Send WhatsApp Notifications
    let waResults = {
      adminNotification: { sent: false, error: null as string | null, mode: 'none' },
      guestNotification: { sent: false, error: null as string | null, mode: 'none' }
    };

    // 1. Send WA to Admin / Satpam
    if (settings.autoSendAdminWA && settings.adminPhone) {
      const adminMsg = fillTemplate(settings.adminTemplate, newGuest, settings);
      const resAdmin = await sendFonnteWhatsApp(settings.adminPhone, adminMsg);

      newGuest.waNotificationSent = resAdmin.success;
      newGuest.waNotificationStatus = resAdmin.mode === 'simulated' ? 'simulated' : resAdmin.success ? 'sent' : 'failed';

      waResults.adminNotification = {
        sent: resAdmin.success,
        error: resAdmin.error || null,
        mode: resAdmin.mode
      };

      // Add to audit logs
      waLogs.unshift({
        id: `walog-${Date.now()}-adm`,
        timestamp: new Date().toISOString(),
        target: settings.adminPhone,
        type: 'admin_notification',
        message: `Notifikasi Tamu Baru: ${newGuest.name} (${newGuest.purpose}) - Tiket: ${newGuest.ticketCode}`,
        status: resAdmin.success ? (resAdmin.mode === 'simulated' ? 'simulated' : 'success') : 'failed',
        responseDetail: resAdmin.success ? (resAdmin.mode === 'simulated' ? 'Terkirim via Simulasi Fonnte (Mode Demo)' : 'Terkirim via Fonnte Gateway') : resAdmin.error
      });
    }

    // 2. Send WA confirmation to Guest
    if (settings.autoSendGuestWA && newGuest.phone) {
      const guestMsg = fillTemplate(settings.guestTemplate, newGuest, settings);
      const resGuest = await sendFonnteWhatsApp(newGuest.phone, guestMsg);

      waResults.guestNotification = {
        sent: resGuest.success,
        error: resGuest.error || null,
        mode: resGuest.mode
      };

      waLogs.unshift({
        id: `walog-${Date.now()}-gst`,
        timestamp: new Date().toISOString(),
        target: newGuest.phone,
        type: 'guest_confirmation',
        message: `Konfirmasi Tiket Tamu: ${newGuest.ticketCode} untuk ${newGuest.name}`,
        status: resGuest.success ? (resGuest.mode === 'simulated' ? 'simulated' : 'success') : 'failed',
        responseDetail: resGuest.success ? (resGuest.mode === 'simulated' ? 'Terkirim via Simulasi' : 'Terkirim via Fonnte') : resGuest.error
      });
    }

    res.status(201).json({
      success: true,
      message: 'Registrasi buku tamu berhasil!',
      guest: newGuest,
      waResults
    });
  });

  // Update Guest Status (e.g. Terima Tamu: menunggu -> berkunjung, Selesaikan Kunjungan: berkunjung -> selesai)
  app.patch('/api/guests/:id/status', async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status, notes, notifyGuest } = req.body;

    const guestIndex = guests.findIndex(g => g.id === id || g.ticketCode.toLowerCase() === id.toLowerCase());
    if (guestIndex === -1) {
      return res.status(404).json({ success: false, message: 'Data tamu tidak ditemukan' });
    }

    const guest = guests[guestIndex];
    guest.status = status;

    if (notes !== undefined) {
      guest.notes = notes;
    }

    if (status === 'selesai' && !guest.checkOutTime) {
      guest.checkOutTime = new Date().toISOString();
    }

    // Optional WA notification on status update
    if (notifyGuest && guest.phone) {
      const statusMsg = fillTemplate(settings.statusUpdateTemplate, guest, settings);
      const waRes = await sendFonnteWhatsApp(guest.phone, statusMsg);

      waLogs.unshift({
        id: `walog-${Date.now()}-status`,
        timestamp: new Date().toISOString(),
        target: guest.phone,
        type: 'status_update',
        message: `Update status tamu ${guest.ticketCode} menjadi: ${status.toUpperCase()}`,
        status: waRes.success ? (waRes.mode === 'simulated' ? 'simulated' : 'success') : 'failed',
        responseDetail: waRes.success ? 'Notifikasi update status terkirim' : waRes.error
      });
    }

    res.json({
      success: true,
      message: `Status tamu berhasil diperbarui menjadi ${status}`,
      guest
    });
  });

  // Send WhatsApp Ticket / Notification to Guest, Admin, or Custom Phone Number
  app.post('/api/guests/:id/send-whatsapp', async (req: Request, res: Response) => {
    const { id } = req.params;
    const { targetPhone, messageType, customMessage } = req.body;

    const guest = guests.find(g => g.id === id || g.ticketCode.toLowerCase() === id.toLowerCase());
    if (!guest) {
      return res.status(404).json({ success: false, message: 'Data tamu tidak ditemukan' });
    }

    let phone = targetPhone || guest.phone;
    let messageToSend = '';

    if (customMessage) {
      messageToSend = customMessage;
    } else if (messageType === 'admin') {
      phone = settings.adminPhone || targetPhone || guest.phone;
      messageToSend = fillTemplate(settings.adminTemplate, guest, settings);
    } else if (messageType === 'status') {
      messageToSend = fillTemplate(settings.statusUpdateTemplate, guest, settings);
    } else {
      // Default: guest ticket invitation confirmation
      messageToSend = fillTemplate(settings.guestTemplate, guest, settings);
    }

    if (!phone) {
      return res.status(400).json({ success: false, message: 'Nomor WhatsApp tujuan tidak valid' });
    }

    const waRes = await sendFonnteWhatsApp(phone, messageToSend);

    waLogs.unshift({
      id: `walog-${Date.now()}-direct`,
      timestamp: new Date().toISOString(),
      target: phone,
      type: messageType === 'admin' ? 'admin_notification' : 'guest_confirmation',
      message: `Kirim WhatsApp (${guest.ticketCode}) ke ${phone}: ${messageToSend.substring(0, 70)}...`,
      status: waRes.success ? (waRes.mode === 'simulated' ? 'simulated' : 'success') : 'failed',
      responseDetail: waRes.success ? (waRes.mode === 'simulated' ? 'Terkirim via Simulasi Fonnte' : 'Terkirim via Fonnte Gateway') : waRes.error
    });

    if (waRes.success) {
      guest.waNotificationSent = true;
      guest.waNotificationStatus = waRes.mode === 'simulated' ? 'simulated' : 'sent';
      res.json({
        success: true,
        mode: waRes.mode,
        targetPhone: phone,
        message: waRes.mode === 'simulated'
          ? `Notifikasi WhatsApp ke ${phone} berhasil diproses dalam Mode Simulasi!`
          : `Notifikasi WhatsApp berhasil dikirim ke ${phone} via Fonnte!`,
        data: waRes.data
      });
    } else {
      res.status(400).json({
        success: false,
        mode: waRes.mode,
        message: waRes.error || 'Gagal mengirim notifikasi WhatsApp'
      });
    }
  });

  // Quick Checkout by QR Code / Ticket Code
  app.post('/api/guests/checkout-by-ticket', (req: Request, res: Response) => {
    const { ticketCode } = req.body;
    if (!ticketCode) {
      return res.status(400).json({ success: false, message: 'Kode tiket tidak disertakan' });
    }

    const guest = guests.find(g => g.ticketCode.toLowerCase() === ticketCode.trim().toLowerCase());
    if (!guest) {
      return res.status(404).json({ success: false, message: `Tiket ${ticketCode} tidak ditemukan.` });
    }

    guest.status = 'selesai';
    guest.checkOutTime = new Date().toISOString();

    res.json({
      success: true,
      message: `Kunjungan ${guest.name} (${guest.ticketCode}) telah diselesaikan.`,
      guest
    });
  });

  // Delete Guest
  app.delete('/api/guests/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const initialLen = guests.length;
    guests = guests.filter(g => g.id !== id);

    if (guests.length === initialLen) {
      return res.status(404).json({ success: false, message: 'Data tamu tidak ditemukan' });
    }

    res.json({ success: true, message: 'Data kunjungan berhasil dihapus' });
  });

  // Fonnte: Test Send WhatsApp Message
  app.post('/api/fonnte/test', async (req: Request, res: Response) => {
    const { targetPhone, message, token } = req.body;

    if (!targetPhone) {
      return res.status(400).json({ success: false, message: 'Nomor WhatsApp tujuan wajib diisi.' });
    }

    const testMessage = message || `Halo! Ini adalah *Pesan Uji Coba WhatsApp* dari Sistem Buku Tamu Digital ${settings.name}.\n\n✅ Sistem notifikasi Fonnte API telah berhasil terhubung dan siap digunakan! 🚀\nWaktu: ${new Date().toLocaleString('id-ID')}`;

    const sendRes = await sendFonnteWhatsApp(targetPhone, testMessage, token);

    waLogs.unshift({
      id: `walog-${Date.now()}-test`,
      timestamp: new Date().toISOString(),
      target: targetPhone,
      type: 'test',
      message: testMessage,
      status: sendRes.success ? (sendRes.mode === 'simulated' ? 'simulated' : 'success') : 'failed',
      responseDetail: sendRes.success ? (sendRes.mode === 'simulated' ? 'Uji coba sukses (Mode Simulasi)' : 'Berhasil terkirim via Fonnte') : sendRes.error
    });

    if (sendRes.success) {
      res.json({
        success: true,
        mode: sendRes.mode,
        message: sendRes.mode === 'simulated'
          ? 'Uji coba berhasil dijalankan dalam Mode Simulasi! (Untuk mengirim pesan WA nyata ke HP, masukkan Token Fonnte Anda pada pengaturan)'
          : 'Pesan WhatsApp berhasil dikirim ke nomor ' + targetPhone + ' via Fonnte API!',
        data: sendRes.data
      });
    } else {
      res.status(400).json({
        success: false,
        mode: sendRes.mode,
        message: sendRes.error || 'Gagal mengirim pesan WhatsApp via Fonnte'
      });
    }
  });

  // Get WhatsApp Logs
  app.get('/api/fonnte/logs', (req: Request, res: Response) => {
    res.json({ logs: waLogs });
  });

  // Clear Logs
  app.delete('/api/fonnte/logs', (req: Request, res: Response) => {
    waLogs = [];
    res.json({ success: true, message: 'Log WhatsApp berhasil dibersihkan' });
  });

  // --- Vite Dev & Production Middleware Setup ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Buku Tamu Pesantren server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
