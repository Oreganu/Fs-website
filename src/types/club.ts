export type Language = 'de' | 'hr' | 'en';

export type EventCategory = 'performance' | 'festival' | 'rehearsal' | 'celebration';
export type NewsCategory = 'announcement' | 'report' | 'heritage';
export type GalleryCategory = 'stage' | 'costumes' | 'rehearsal';
export type InquiryType = 'trial' | 'contact';
export type InquiryGroup = 'children' | 'youth' | 'adults' | 'tambura' | 'general';
export type InquiryStatus = 'new' | 'contacted' | 'resolved';

export interface EventItem {
  id: string;
  titleDe: string;
  titleHr: string;
  titleEn: string;
  descriptionDe: string;
  descriptionHr: string;
  descriptionEn: string;
  date: string; // YYYY-MM-DD
  time: string;
  location: string;
  category: EventCategory;
  published: boolean;
  authorUid?: string;
}

export interface NewsItem {
  id: string;
  titleDe: string;
  titleHr: string;
  titleEn: string;
  summaryDe: string;
  summaryHr: string;
  summaryEn: string;
  date: string; // YYYY-MM-DD
  category: NewsCategory;
  published: boolean;
  authorUid?: string;
}

export interface GalleryItem {
  id: string;
  titleDe: string;
  titleHr: string;
  titleEn: string;
  captionDe: string;
  captionHr: string;
  captionEn: string;
  category: GalleryCategory;
  region: string;
  imageUrl: string;
  year: string;
  published: boolean;
  authorUid?: string;
}

export interface InquiryItem {
  id: string;
  type: InquiryType;
  name: string;
  email: string;
  phone: string;
  group: InquiryGroup;
  preferredDate: string;
  message: string;
  language: Language;
  status: InquiryStatus;
  createdAt?: unknown;
}

export interface SiteSettings {
  clubName: string;
  city: string;
  address: string;
  email: string;
  phone: string;
  instagramUrl: string;
  rehearsalScheduleDe: string;
  rehearsalScheduleHr: string;
  rehearsalScheduleEn: string;
  updatedBy?: string;
}

export interface BoardInvite {
  id: string;
  email: string;
  displayName: string;
  addedBy?: string;
}

export interface AdminMember {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  role: 'admin';
  addedBy?: string;
}

export interface DanceGroupInfo {
  id: 'children' | 'youth' | 'adults';
  ageRangeDe: string;
  ageRangeHr: string;
  ageRangeEn: string;
  nameDe: string;
  nameHr: string;
  nameEn: string;
  scheduleDe: string;
  scheduleHr: string;
  scheduleEn: string;
  descriptionDe: string;
  descriptionHr: string;
  descriptionEn: string;
  repertoireDe: string[];
  repertoireHr: string[];
  repertoireEn: string[];
  imageUrl: string;
}
