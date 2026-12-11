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
  sortOrder?: number;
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
  sortOrder?: number;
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
  replySubject?: string;
  replyMessage?: string;
  repliedByEmail?: string;
  repliedAt?: unknown;
  resolvedAt?: unknown;
  retentionWarningSentAt?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ClubMemberGroup = 'children' | 'youth' | 'adults' | 'tambura';
export type ClubMemberStatus = 'active' | 'passive';

export interface ClubMember {
  id: string;
  memberNumber?: string;
  name: string;
  group: ClubMemberGroup;
  status: ClubMemberStatus;
  joinedYear: string;
  phone?: string;
  email: string;
  note: string;
  addedBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type InquirySortOption = 'newest' | 'oldest' | 'nameAsc' | 'statusPriority';

export interface InquiryFilterState {
  search: string;
  status: InquiryStatus | 'all';
  type: InquiryType | 'all';
  group: InquiryGroup | 'all';
  sort: InquirySortOption;
}

export interface BoardStatistics {
  totalMembers: number;
  activeMembers: number;
  passiveMembers: number;
  membersByGroup: Record<ClubMemberGroup, number>;
  boardTeamCount: number;
  totalInquiries: number;
  trialInquiries: number;
  contactInquiries: number;
  openInquiries: number;
  repliedInquiries: number;
  inquiriesByStatus: Record<InquiryStatus, number>;
  inquiriesByGroup: Record<InquiryGroup, number>;
  inquiriesByLanguage: Record<Language, number>;
  resolutionRatePct: number;
  publishedEvents: number;
  totalEvents: number;
  publishedNews: number;
  totalNews: number;
  publishedGallery: number;
  totalGallery: number;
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

export interface BoardPermissions {
  manageEvents: boolean;
  manageNews: boolean;
  manageGallery: boolean;
  manageInquiries: boolean;
  manageMembers: boolean;
  manageSettings: boolean;
  manageAccess: boolean;
}

export interface BoardAuthState {
  isAdmin: boolean;
  isSuperAdmin: boolean;
  permissions: BoardPermissions;
  memberGroups: ClubMemberGroup[];
}

export interface BoardInvite {
  id: string;
  email: string;
  displayName: string;
  permissions?: BoardPermissions;
  memberGroups?: ClubMemberGroup[];
  addedBy?: string;
}

export interface AdminMember {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  role: 'admin';
  permissions?: BoardPermissions;
  memberGroups?: ClubMemberGroup[];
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
