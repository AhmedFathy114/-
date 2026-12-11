export type Lang = 'ar' | 'en';

export type AttendanceStatus = 'attending' | 'prayers';

export interface WishEntry {
  id: string;
  name: string;
  attendance: AttendanceStatus;
  message: string;
  createdAt: string;
  syncedToSheet?: boolean;
}
