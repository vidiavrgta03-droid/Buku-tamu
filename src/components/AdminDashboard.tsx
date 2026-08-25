import React, { useState, useMemo } from 'react';
import {
  Users,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
  FileSpreadsheet,
  Printer,
  ChevronRight,
  Eye,
  Trash2,
  MessageSquare,
  ArrowUpDown,
  RefreshCw,
  X,
  ExternalLink,
  ShieldAlert,
  Send,
  Sparkles,
  PhoneCall,
  MapPin,
  Check,
  Building,
  UserCheck
} from 'lucide-react';
import { Guest, PesantrenSettings, DashboardStats } from '../types';
import { exportGuestsToExcel, printGuestReport } from '../utils/export';

interface Props {
  guests: Guest[];
  stats: DashboardStats | null;
  settings: PesantrenSettings;
  onRefresh: () => void;
  onUpdateStatus: (id: string, newStatus: 'menunggu' | 'berkunjung' | 'selesai' | 'ditolak', notes?: string, notifyGuest?: boolean) => Promise<void>;
  onDeleteGuest: (id: string) => Promise<void>;
  onViewTicket: (guest: Guest) => void;
}

export const AdminDashboard: React.FC<Props> = ({
  guests,
  stats,
  settings,
  onRefresh,
  onUpdateStatus,
  onDeleteGuest,
  onViewTicket
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'menunggu' | 'berkunjung' | 'selesai' | 'ditolak'>('all');
  const [purposeFilter, setPurposeFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [notesInput, setNotesInput] = useState('');
  const [notifyGuestOnUpdate, setNotifyGuestOnUpdate] = useState(true);

  // Filtered guests list
  const filteredGuests = useMemo(() => {
    return guests.filter(guest => {
      const matchSearch =
        searchTerm === '' ||
        guest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        guest.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
        guest.phone.includes(searchTerm) ||
        guest.ticketCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        guest.hostName.toLowerCase().includes(searchTerm.toLowerCase());

      const matchStatus = statusFilter === 'all' || guest.status === statusFilter;
      const matchPurpose = purposeFilter === 'all' || guest.purpose === purposeFilter;
      const matchDate = !dateFilter || guest.checkInTime.startsWith(dateFilter);

      return matchSearch && matchStatus && matchPurpose && matchDate;
    });
  }, [guests, searchTerm, statusFilter, purposeFilter, dateFilter]);

  // Unique purposes for filter dropdown
  const uniquePurposes = useMemo(() => {
    const set = new Set(guests.map(g => g.purpose));
    return Array.from(set);
  }, [guests]);

  // Handle status update
  const handleStatusChange = async (guest: Guest, newStatus: 'menunggu' | 'berkunjung' | 'selesai' | 'ditolak') => {
    setIsUpdating(guest.id);
    try {
      await onUpdateStatus(guest.id, newStatus, notesInput || guest.notes, notifyGuestOnUpdate);
      if (selectedGuest && selectedGuest.id === guest.id) {
        setSelectedGuest({ ...selectedGuest, status: newStatus, notes: notesInput || guest.notes });
      }
    } finally {
      setIsUpdating(null);
    }
  };

  const handleOpenDetail = (guest: Guest) => {
    setSelectedGuest(guest);
    setNotesInput(guest.notes || '');
  };

  const getStatusBadge = (status: Guest['status']) => {
    switch (status) {
      case 'menunggu':
        return (
          <span className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-[10px] font-bold uppercase tracking-wider">
            Menunggu
          </span>
        );
      case 'berkunjung':
        return (
          <span className="inline-flex items-center px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-bold uppercase tracking-wider">
            Berkunjung
          </span>
        );
      case 'selesai':
        return (
          <span className="inline-flex items-center px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-[10px] font-bold uppercase tracking-wider">
            Selesai
          </span>
        );
      case 'ditolak':
        return (
          <span className="inline-flex items-center px-3 py-1 bg-rose-100 text-rose-700 rounded-full text-[10px] font-bold uppercase tracking-wider">
            Ditolak
          </span>
        );
    }
  };

  const handleSendDirectWA = (guest: Guest) => {
    const text = `Assalamu'alaikum Wr. Wb. Bpk/Ibu *${guest.name}*, ini dari Admin/Petugas ${settings.name}. Terkait kunjungan Anda (Tiket: ${guest.ticketCode}) untuk menemui ${guest.hostName}...`;
    const cleanPhone = guest.phone.replace(/[^0-9]/g, '');
    const finalPhone = cleanPhone.startsWith('0') ? '62' + cleanPhone.substring(1) : cleanPhone;
    window.open(`https://api.whatsapp.com/send?phone=${finalPhone}&text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Top Header & Fast Actions - Geometric Balance */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Dashboard Buku Tamu Pesantren
            </h1>
            <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase tracking-wider">
              REAL-TIME
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Pantau dan kelola seluruh kedatangan tamu santri, wali santri, dan instansi di {settings.name}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors shadow-2xs"
            title="Muat Ulang Data"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            Refresh
          </button>
          
          <button
            onClick={() => exportGuestsToExcel(filteredGuests)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors shadow-xs"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export Excel (.xlsx)
          </button>

          <button
            onClick={() => printGuestReport(filteredGuests, settings.name, dateFilter || 'Hari Ini')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold transition-colors shadow-xs"
          >
            <Printer className="w-4 h-4" />
            Cetak Laporan (PDF)
          </button>
        </div>
      </div>

      {/* Metric Cards (Stats Grid - Geometric Balance Pattern) */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Tamu Hari Ini */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tamu Hari Ini</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-800 mt-2">{stats?.todayTotal ?? 0}</div>
          <div className="text-[10px] text-emerald-600 font-bold mt-1">Bulan ini: {stats?.monthTotal ?? 0} tamu</div>
        </div>

        {/* Sedang Berkunjung (Active) */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sedang Berkunjung</span>
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-emerald-600 mt-2">{stats?.activeCount ?? 0}</div>
          <div className="text-[10px] text-emerald-600 font-bold mt-1">Di lingkungan pondok</div>
        </div>

        {/* Menunggu Respon */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Menunggu Respon</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-800 mt-2">{stats?.waitingCount ?? 0}</div>
          <div className="text-[10px] text-blue-600 font-bold mt-1">Di Ruang Tunggu / Pos</div>
        </div>

        {/* Kunjungan Selesai */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sudah Selesai</span>
            <div className="w-8 h-8 rounded-lg bg-slate-50 text-slate-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-800 mt-2">{stats?.finishedCount ?? 0}</div>
          <div className="text-[10px] text-slate-400 mt-1">Total tercatat: {stats?.totalAllTime ?? 0}</div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
        {/* Search input and date picker */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6 relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="Cari nama tamu, instansi, nomor WA, tiket, atau santri..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 transition-colors"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="sm:col-span-3">
            <select
              value={purposeFilter}
              onChange={e => setPurposeFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 transition-colors bg-white text-slate-700"
            >
              <option value="all">Semua Keperluan</option>
              {uniquePurposes.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <input
              type="date"
              value={dateFilter}
              onChange={e => setDateFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 transition-colors bg-white font-mono text-slate-700"
            />
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: 'Semua Tamu', count: guests.length },
              { id: 'menunggu', label: 'Menunggu', count: stats?.waitingCount ?? 0 },
              { id: 'berkunjung', label: 'Sedang Berkunjung', count: stats?.activeCount ?? 0 },
              { id: 'selesai', label: 'Selesai', count: stats?.finishedCount ?? 0 },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  statusFilter === tab.id
                    ? 'bg-emerald-900 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${statusFilter === tab.id ? 'bg-emerald-950 text-emerald-200' : 'bg-slate-200 text-slate-600'}`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div className="text-xs text-slate-500">
            Menampilkan <strong>{filteredGuests.length}</strong> data tamu
          </div>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="py-3.5 px-4">Waktu & Tiket</th>
                <th className="py-3.5 px-4">Nama Tamu & WA</th>
                <th className="py-3.5 px-4">Asal & Hubungan</th>
                <th className="py-3.5 px-4">Keperluan & Yang Ditemui</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-center">Notifikasi WA</th>
                <th className="py-3.5 px-4 text-right">Aksi Petugas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredGuests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-500">
                    <Users className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                    <p className="font-semibold">Tidak ada data tamu yang cocok</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">Silakan ubah filter pencarian atau tanggal.</p>
                  </td>
                </tr>
              ) : (
                filteredGuests.map(guest => {
                  const checkInTimeStr = new Date(guest.checkInTime).toLocaleTimeString('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit'
                  });
                  const checkInDateStr = new Date(guest.checkInTime).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short'
                  });

                  return (
                    <tr key={guest.id} className="hover:bg-emerald-50/30 transition-colors">
                      {/* Waktu & Tiket */}
                      <td className="py-3.5 px-4">
                        <div className="font-mono font-bold text-emerald-800 text-xs">{guest.ticketCode}</div>
                        <div className="text-gray-500 text-[11px] flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3 text-gray-400" />
                          <span>{checkInTimeStr} WIB • {checkInDateStr}</span>
                        </div>
                      </td>

                      {/* Nama & WA */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          {guest.photoUrl ? (
                            <img
                              src={guest.photoUrl}
                              alt={guest.name}
                              className="w-8 h-8 rounded-full object-cover border border-emerald-300 shrink-0"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs shrink-0">
                              {guest.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <div className="font-semibold text-gray-900">{guest.name}</div>
                            <div className="text-gray-500 font-mono text-[11px] flex items-center gap-1">
                              <span>{guest.phone}</span>
                              <span className="text-gray-400">({guest.guestCount} org)</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Asal & Hubungan */}
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-gray-800">{guest.origin}</div>
                        <div className="text-emerald-700 text-[11px] font-medium">{guest.relation}</div>
                      </td>

                      {/* Keperluan & Yang Ditemui */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="font-semibold text-gray-900">{guest.purpose}</div>
                        <div className="text-gray-600 text-[11px] mt-0.5">
                          Menemui: <strong className="text-emerald-800">{guest.hostName}</strong>
                          {guest.santriClass && (
                            <span className="block text-[10px] text-gray-500 truncate">{guest.santriClass}</span>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        {getStatusBadge(guest.status)}
                      </td>

                      {/* Status WA Fonnte */}
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold ${
                            guest.waNotificationStatus === 'sent'
                              ? 'bg-emerald-100 text-emerald-800'
                              : guest.waNotificationStatus === 'simulated'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                          title="Status pengiriman WhatsApp melalui Fonnte API"
                        >
                          <MessageSquare className="w-3 h-3" />
                          {guest.waNotificationStatus === 'sent' ? 'Live WA' : guest.waNotificationStatus === 'simulated' ? 'Simulasi' : 'Gagal'}
                        </span>
                      </td>

                      {/* Aksi Petugas */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {guest.status === 'menunggu' && (
                            <button
                              onClick={() => handleStatusChange(guest, 'berkunjung')}
                              disabled={isUpdating === guest.id}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors shadow-2xs flex items-center gap-1"
                              title="Izinkan tamu masuk & menuju lokasi"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              Terima Tamu
                            </button>
                          )}

                          {guest.status === 'berkunjung' && (
                            <button
                              onClick={() => handleStatusChange(guest, 'selesai')}
                              disabled={isUpdating === guest.id}
                              className="px-2.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-900 text-white text-xs font-semibold transition-colors shadow-2xs flex items-center gap-1"
                              title="Tandai tamu telah selesai dan keluar gerbang"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Selesai
                            </button>
                          )}

                          <button
                            onClick={() => handleOpenDetail(guest)}
                            className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
                            title="Lihat Detail Lengkap"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleSendDirectWA(guest)}
                            className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors"
                            title="Buka Chat WhatsApp ke Tamu"
                          >
                            <PhoneCall className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => onViewTicket(guest)}
                            className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition-colors"
                            title="Lihat & Cetak Kartu Tiket Tamu"
                          >
                            <Printer className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => {
                              if (window.confirm(`Yakin ingin menghapus data kunjungan ${guest.name}?`)) {
                                onDeleteGuest(guest.id);
                              }
                            }}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors"
                            title="Hapus Data"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Guest Detail Drawer / Modal */}
      {selectedGuest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white p-5 flex items-center justify-between">
              <div>
                <span className="text-xs text-emerald-200 font-mono font-bold tracking-wider">{selectedGuest.ticketCode}</span>
                <h3 className="text-lg font-bold">Detail Kunjungan Tamu</h3>
              </div>
              <button
                onClick={() => setSelectedGuest(null)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              {/* Photo & Main Identity */}
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100">
                {selectedGuest.photoUrl ? (
                  <img
                    src={selectedGuest.photoUrl}
                    alt={selectedGuest.name}
                    className="w-24 h-24 rounded-2xl object-cover border-2 border-emerald-500 shadow-xs"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-2xl bg-emerald-200 text-emerald-800 flex items-center justify-center font-bold text-2xl">
                    {selectedGuest.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="flex-1 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <h4 className="text-base font-bold text-gray-900">{selectedGuest.name}</h4>
                    {getStatusBadge(selectedGuest.status)}
                  </div>
                  <p className="text-xs text-gray-600 mt-1 font-mono">{selectedGuest.phone} • {selectedGuest.guestCount} Orang Rombongan</p>
                  <p className="text-xs text-emerald-800 font-medium mt-0.5">{selectedGuest.origin} ({selectedGuest.relation})</p>
                </div>
              </div>

              {/* Grid Information */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 space-y-1">
                  <span className="text-gray-500 font-medium">Keperluan:</span>
                  <p className="font-bold text-gray-900">{selectedGuest.purpose}</p>
                  {selectedGuest.purposeDetail && (
                    <p className="text-gray-600 text-[11px]">{selectedGuest.purposeDetail}</p>
                  )}
                </div>

                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 space-y-1">
                  <span className="text-gray-500 font-medium">Orang / Santri Yang Dituju:</span>
                  <p className="font-bold text-emerald-900">{selectedGuest.hostName}</p>
                  {selectedGuest.santriClass && (
                    <p className="text-emerald-700 text-[11px]">Asrama/Kelas: {selectedGuest.santriClass}</p>
                  )}
                </div>

                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 space-y-1">
                  <span className="text-gray-500 font-medium">Waktu Masuk & Keluar:</span>
                  <p className="font-semibold text-gray-900">
                    Masuk: {new Date(selectedGuest.checkInTime).toLocaleString('id-ID')}
                  </p>
                  <p className="text-gray-600 text-[11px]">
                    Keluar: {selectedGuest.checkOutTime ? new Date(selectedGuest.checkOutTime).toLocaleString('id-ID') : 'Masih di lokasi'}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 space-y-1">
                  <span className="text-gray-500 font-medium">Data Kendaraan:</span>
                  <p className="font-semibold text-gray-900">
                    {selectedGuest.vehiclePlate ? `${selectedGuest.vehicleType || 'Kendaraan'} (${selectedGuest.vehiclePlate})` : (selectedGuest.vehicleType || 'Tidak Membawa Kendaraan')}
                  </p>
                </div>
              </div>

              {/* Status Update & Notes */}
              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-3">
                <h5 className="text-xs font-bold text-amber-950 uppercase tracking-wider">Perbarui Status & Catatan Petugas</h5>
                
                <div className="flex flex-wrap gap-2">
                  {(['menunggu', 'berkunjung', 'selesai', 'ditolak'] as const).map(st => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStatusChange(selectedGuest, st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        selectedGuest.status === st
                          ? 'bg-emerald-800 text-white shadow-xs'
                          : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {st.toUpperCase()}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">Catatan Tambahan Petugas:</label>
                  <input
                    type="text"
                    value={notesInput}
                    onChange={e => setNotesInput(e.target.value)}
                    placeholder="Contoh: Tamu sudah diarahkan ke lobi lantai 2..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300 bg-white"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="notifyGuest"
                    checked={notifyGuestOnUpdate}
                    onChange={e => setNotifyGuestOnUpdate(e.target.checked)}
                    className="rounded text-emerald-700 focus:ring-emerald-600"
                  />
                  <label htmlFor="notifyGuest" className="text-xs text-gray-700">
                    Kirim notifikasi WhatsApp update status ke tamu via Fonnte
                  </label>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-gray-50 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
              <button
                onClick={() => onViewTicket(selectedGuest)}
                className="px-4 py-2 rounded-xl bg-white border border-gray-300 text-gray-700 text-xs font-semibold hover:bg-gray-100 transition-colors flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4 text-emerald-700" />
                Cetak Kartu Tiket Tamu
              </button>

              <div className="flex gap-2">
                <button
                  onClick={() => handleSendDirectWA(selectedGuest)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors flex items-center gap-1.5"
                >
                  <PhoneCall className="w-4 h-4" />
                  Chat WhatsApp
                </button>
                <button
                  onClick={() => setSelectedGuest(null)}
                  className="px-4 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs font-semibold transition-colors"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
