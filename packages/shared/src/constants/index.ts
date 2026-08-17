// Constants for WishUBest MVP

export const PROVIDER_TYPES = ['doctor', 'hospital', 'hotel', 'translator'] as const;

export const USER_ROLES = ['patient', 'provider', 'affiliate', 'admin'] as const;

export const ADMIN_ROLES = ['super_admin', 'finance_admin', 'compliance_admin', 'content_admin'] as const;

export const DEFAULT_LOCALES = ['en', 'ar'] as const;

export const DEFAULT_LOCALE = 'en';

export const RTL_LOCALES = ['ar'] as const;

export const SUPPORTED_TIMEZONES = [
  'UTC',
  'Asia/Dubai',
  'Asia/Tehran',
  'Europe/London',
  'America/New_York',
  'America/Los_Angeles',
] as const;

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
] as const;

export const ALLOWED_DOCUMENT_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
] as const;

export const BUCKET_NAMES = {
  PUBLIC_MEDIA: 'public-media',
  PRIVATE_DOCUMENTS: 'private-documents',
  TEMP_UPLOADS: 'temp-uploads',
} as const;

export const SESSION_COOKIE_NAME = 'wishubest_session';

export const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60; // 7 days

export const CSRF_COOKIE_NAME = 'wishubest_csrf';

export const PAGINATION_DEFAULT_LIMIT = 20;

export const PAGINATION_MAX_LIMIT = 100;

export const RATE_LIMIT_AUTH_REQUESTS = 10;

export const RATE_LIMIT_AUTH_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

export const RATE_LIMIT_API_REQUESTS = 100;

export const RATE_LIMIT_API_WINDOW_MS = 60 * 1000; // 1 minute

export const BOOKING_MIN_NOTICE_HOURS = 2;

export const BOOKING_MAX_ADVANCE_DAYS = 90;

export const REVIEW_RATING_MIN = 1;

export const REVIEW_RATING_MAX = 5;

export const COMMISSION_MAX_BASIS_POINTS = 5000; // 50%

export const DEFAULT_PLATFORM_FEE_BASIS_POINTS = {
  doctor: 1500, // 15%
  hospital: 1200, // 12%
  hotel: 1000, // 10%
  translator: 1500, // 15%
} as const;

export const DEFAULT_AFFILIATE_COMMISSION_BASIS_POINTS = {
  doctor: 500, // 5%
  hospital: 300, // 3%
  hotel: 400, // 4%
  translator: 500, // 5%
} as const;

export const SERVICE_CATEGORIES = [
  'Consultation',
  'Diagnosis',
  'Surgery',
  'Blood Test',
  'MRI',
  'CT Scan',
  'X-Ray',
  'Translation',
  'Airport Transfer',
  'Hotel Stay',
] as const;

export const BLOCK_TYPES = [
  'paragraph',
  'heading',
  'image',
  'cta',
  'faq',
  'provider_list',
  'divider',
] as const;

export const NOTIFICATION_TYPES = {
  BOOKING_REQUESTED: 'booking_requested',
  BOOKING_CONFIRMED: 'booking_confirmed',
  BOOKING_CANCELLED: 'booking_cancelled',
  INVOICE_ISSUED: 'invoice_issued',
  INVOICE_PAID: 'invoice_paid',
  PAYMENT_FAILED: 'payment_failed',
  KYC_STATUS_CHANGED: 'kyc_status_changed',
  AFFILIATE_APPROVED: 'affiliate_approved',
  PAYOUT_REQUESTED: 'payout_requested',
  PAYOUT_PAID: 'payout_paid',
} as const;
