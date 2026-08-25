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
  fonnteTokenMasked?: string;
  isTokenConfigured?: boolean;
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

export interface DashboardStats {
  totalAllTime: number;
  todayTotal: number;
  monthTotal: number;
  activeCount: number;
  waitingCount: number;
  finishedCount: number;
  purposeCounts: Record<string, number>;
}
