import React, { useState } from 'react';
import {
  QrCode,
  Search,
  CheckCircle2,
  AlertCircle,
  Clock,
  User,
  ShieldCheck,
  Check,
  X,
  Sparkles,
  ArrowRight,
  LogOut,
  LogIn
} from 'lucide-react';
import { Guest } from '../types';

interface Props {
  guests: Guest[];
  onUpdateStatus: (id: string, newStatus: 'menunggu' | 'berkunjung' | 'selesai' | 'ditolak', notes?: string, notifyGuest?: boolean) => Promise<void>;
  onViewTicket: (guest: Guest) => void;
}

export const QuickCheckInOut: React.FC<Props> = ({ guests, onUpdateStatus, onViewTicket }) => {
  const [ticketQuery, setTicketQuery] = useState('');
  const [searchedGuest, setSearchedGuest] = useState<Guest | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setActionSuccess(null);

    const q = ticketQuery.trim().toLowerCase();
    if (!q) return;

    // Search by exact ticket code or partial name/ticket
    const found = guests.find(g =>
      g.ticketCode.toLowerCase() === q ||
      g.ticketCode.toLowerCase().includes(q) ||
      g.name.toLowerCase().includes(q) ||
      g.phone.includes(q)
    );

    if (found) {
      setSearchedGuest(found);
    } else {
      setSearchedGuest(null);
      setErrorMsg(`Tiket atau Tamu "${ticketQuery}" tidak ditemukan.`);
    }
  };

  const handleQuickAction = async (newStatus: 'berkunjung' | 'selesai') => {
    if (!searchedGuest) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      await onUpdateStatus(searchedGuest.id, newStatus, undefined, true);
      setActionSuccess(`Status ${searchedGuest.name} berhasil diubah menjadi ${newStatus.toUpperCase()}`);
      setSearchedGuest({ ...searchedGuest, status: newStatus });
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal memperbarui status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Hero Banner - Geometric Balance */}
      <div className="bg-emerald-900 text-white p-6 rounded-xl shadow-sm border border-emerald-800 text-center sm:text-left flex flex-col sm:flex-row items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-emerald-950 border border-emerald-700/60 flex items-center justify-center text-emerald-300 shrink-0">
          <QrCode className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white">Pos Keamanan: Scan & Cek Tiket Tamu</h1>
          <p className="text-xs text-emerald-200/80 mt-0.5">
            Cari atau masukkan kode tiket digital tamu untuk verifikasi izin masuk dan checkout saat tamu keluar gerbang.
          </p>
        </div>
      </div>

      {/* Input Search Form */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="Ketik Kode Tiket (cth: T-20260825-001) atau Nama Tamu..."
              value={ticketQuery}
              onChange={e => setTicketQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 font-mono"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            Periksa Tiket
          </button>
        </form>

        {errorMsg && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {actionSuccess && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}
      </div>

      {/* Result Card */}
      {searchedGuest && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-200">
          <div className="bg-slate-50/80 px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-emerald-800 text-sm">
                {searchedGuest.ticketCode}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  searchedGuest.status === 'menunggu'
                    ? 'bg-blue-100 text-blue-700'
                    : searchedGuest.status === 'berkunjung'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {searchedGuest.status}
              </span>
            </div>
            <button
              onClick={() => onViewTicket(searchedGuest)}
              className="text-xs text-emerald-700 hover:text-emerald-800 hover:underline font-semibold"
            >
              Lihat Tiket Lengkap
            </button>
          </div>

          <div className="p-5 space-y-4">
            <div className="flex items-center gap-4">
              {searchedGuest.photoUrl ? (
                <img
                  src={searchedGuest.photoUrl}
                  alt={searchedGuest.name}
                  className="w-16 h-16 rounded-lg object-cover border border-emerald-300"
                />
              ) : (
                <div className="w-16 h-16 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-center font-bold text-xl">
                  {searchedGuest.name.charAt(0)}
                </div>
              )}
              <div>
                <h3 className="text-sm font-bold text-slate-900">{searchedGuest.name}</h3>
                <p className="text-xs text-slate-500 font-mono">{searchedGuest.phone} • {searchedGuest.origin}</p>
                <p className="text-xs text-emerald-800 font-medium mt-0.5">
                  Menemui: <strong>{searchedGuest.hostName}</strong> ({searchedGuest.purpose})
                </p>
              </div>
            </div>

            {/* Quick Action Buttons for Security Guards */}
            <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {searchedGuest.status !== 'berkunjung' && searchedGuest.status !== 'selesai' && (
                <button
                  onClick={() => handleQuickAction('berkunjung')}
                  disabled={loading}
                  className="py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  Terima & Izinkan Masuk Gerbang
                </button>
              )}

              {searchedGuest.status !== 'selesai' && (
                <button
                  onClick={() => handleQuickAction('selesai')}
                  disabled={loading}
                  className="py-2.5 px-4 rounded-lg bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Selesaikan & Tandai Keluar Gerbang
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Recent active visitors queue */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Tamu Sedang Menunggu di Pos Satpam ({guests.filter(g => g.status === 'menunggu').length})
        </h3>
        <div className="space-y-2">
          {guests.filter(g => g.status === 'menunggu').length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4">Tidak ada tamu yang sedang menunggu konfirmasi.</p>
          ) : (
            guests.filter(g => g.status === 'menunggu').map(g => (
              <div
                key={g.id}
                onClick={() => setSearchedGuest(g)}
                className="p-3 rounded-lg border border-slate-100 hover:border-emerald-300 hover:bg-slate-50/70 cursor-pointer transition-colors flex items-center justify-between"
              >
                <div>
                  <div className="font-bold text-xs text-slate-800 flex items-center gap-2">
                    <span>{g.name}</span>
                    <span className="font-mono text-[10px] text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100">{g.ticketCode}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Menemui: {g.hostName} • {g.purpose}
                  </div>
                </div>
                <button className="px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold">
                  Buka
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
