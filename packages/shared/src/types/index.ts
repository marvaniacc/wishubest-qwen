// Core entity types for WishUBest MVP

export type UserRole = 'patient' | 'provider' | 'affiliate' | 'admin';

export type AdminRole = 'super_admin' | 'finance_admin' | 'compliance_admin' | 'content_admin';

export type ProviderType = 'doctor' | 'hospital' | 'hotel' | 'translator';

export type ProviderStatus = 'draft' | 'pending_review' | 'active' | 'suspended' | 'rejected';

export type KYCStatus = 'not_started' | 'submitted' | 'under_review' | 'needs_revision' | 'approved' | 'rejected';

export type BookingStatus = 
  | 'DRAFT'
  | 'REQUESTED'
  | 'AWAITING_PAYMENT'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'NO_SHOW'
  | 'EXPIRED';

export type InvoiceStatus = 
  | 'DRAFT'
  | 'ISSUED'
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'CANCELLED'
  | 'VOID'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED';

export type PaymentStatus = 
  | 'CREATED'
  | 'PROCESSING'
  | 'SUCCEEDED'
  | 'FAILED'
  | 'CANCELED'
  | 'REQUIRES_ACTION'
  | 'REFUNDED';

export type ServiceMode = 'online' | 'in_person' | 'hybrid';

export type BookingMode = 'request' | 'manual_quote';

export type PricingModel = 'fixed' | 'per_hour' | 'per_day' | 'per_night' | 'per_session' | 'package';

export type ServiceStatus = 'draft' | 'active' | 'inactive';

export type ServiceVisibility = 'public' | 'hidden';

export type LocationScope = 'global' | 'provider_level' | 'specific_location';

export type ReviewStatus = 'pending' | 'approved' | 'rejected' | 'flagged';

export type AffiliateStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export type PayoutStatus = 'requested' | 'approved' | 'paid' | 'rejected';

export type ContentType = 'blog_post' | 'page';

export type ContentStatus = 'draft' | 'published' | 'archived';

export type MediaVisibility = 'public' | 'private';

export type MediaStatus = 'active' | 'archived';

export interface User {
  id: string;
  email: string;
  password_hash: string;
  role: UserRole;
  is_active: boolean;
  email_verified_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface PatientProfile {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  date_of_birth: Date | null;
  gender: string | null;
  phone: string | null;
  country_id: string | null;
  city_id: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface ProviderProfile {
  id: string;
  user_id: string;
  provider_type: ProviderType;
  display_name: string;
  slug: string;
  summary: string | null;
  description: string | null;
  status: ProviderStatus;
  kyc_status: KYCStatus;
  primary_location_id: string | null;
  rating_avg: number;
  review_count: number;
  created_at: Date;
  updated_at: Date;
}

export interface AffiliateProfile {
  id: string;
  user_id: string;
  status: AffiliateStatus;
  default_referral_code: string;
  created_at: Date;
  updated_at: Date;
}

export interface AdminProfile {
  id: string;
  user_id: string;
  admin_role: AdminRole;
  created_at: Date;
  updated_at: Date;
}

export interface Country {
  id: string;
  iso_code: string;
  name: string;
  slug: string;
  priority: number;
  active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface City {
  id: string;
  country_id: string;
  name: string;
  slug: string;
  priority: number;
  active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Currency {
  id: string;
  iso_code: string;
  name: string;
  symbol: string;
  decimal_places: number;
  active: boolean;
  is_default: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface ProviderTypeCommission {
  id: string;
  provider_type: ProviderType;
  platform_fee_rate: number; // basis points, e.g., 1500 = 15%
  affiliate_commission_rate: number; // basis points, e.g., 500 = 5%
  active: boolean;
  updated_by: string;
  created_at: Date;
  updated_at: Date;
}

export interface ProviderLocation {
  id: string;
  provider_id: string;
  country_id: string;
  city_id: string;
  address_text: string;
  timezone: string; // IANA timezone
  geo_point: string | null; // PostGIS point or "lat,lng"
  is_primary: boolean;
  status: 'active' | 'inactive';
  created_at: Date;
  updated_at: Date;
}

export interface ProviderService {
  id: string;
  provider_id: string;
  category_id: string | null;
  title: string;
  description: string | null;
  service_mode: ServiceMode;
  booking_mode: BookingMode;
  pricing_model: PricingModel;
  price_amount_minor: number;
  currency_id: string;
  duration_minutes: number;
  unit_label: string;
  location_scope: LocationScope;
  provider_location_id: string | null;
  status: ServiceStatus;
  visibility: ServiceVisibility;
  min_notice_hours: number;
  max_booking_advance_days: number;
  cancellation_policy_text: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  provider_type: ProviderType | null;
  active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Booking {
  id: string;
  customer_id: string;
  provider_id: string;
  service_id: string;
  provider_location_id: string | null;
  booking_type: 'online' | 'in_person';
  status: BookingStatus;
  starts_at_utc: Date | null;
  ends_at_utc: Date | null;
  timezone: string;
  quantity: number;
  notes: string | null;
  currency_id: string;
  estimated_amount_minor: number;
  affiliate_attribution_id: string | null;
  meeting_link: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  customer_id: string;
  provider_id: string;
  booking_id: string | null;
  currency_id: string;
  status: InvoiceStatus;
  subtotal_minor: number;
  total_minor: number;
  paid_amount_minor: number;
  due_at: Date | null;
  issued_at: Date | null;
  paid_at: Date | null;
  notes: string | null;
  affiliate_attribution_id: string | null;
  commission_snapshot: CommissionSnapshot | null;
  created_at: Date;
  updated_at: Date;
}

export interface InvoiceItem {
  id: string;
  invoice_id: string;
  booking_id: string | null;
  service_id: string | null;
  service_snapshot: Record<string, unknown>;
  description: string;
  quantity: number;
  unit_price_minor: number;
  total_minor: number;
  currency_id: string;
  created_at: Date;
}

export interface CommissionSnapshot {
  provider_type: ProviderType;
  platform_fee_rate: number;
  affiliate_commission_rate: number;
  provider_net_minor: number;
  affiliate_share_minor: number;
  platform_revenue_minor: number;
}

export interface Payment {
  id: string;
  invoice_id: string;
  amount_minor: number;
  currency_id: string;
  status: PaymentStatus;
  provider_type: 'mock' | 'stripe' | 'adyen' | 'checkout';
  provider_payment_id: string | null;
  metadata: Record<string, unknown>;
  created_at: Date;
  updated_at: Date;
}

export interface LedgerAccount {
  id: string;
  account_type: 'gateway_receivable' | 'platform_revenue' | 'provider_payable' | 'affiliate_payable' | 'refund_liability' | 'adjustment';
  name: string;
  description: string | null;
  owner_type: 'platform' | 'provider' | 'affiliate' | null;
  owner_id: string | null;
  currency_id: string;
  balance_minor: number;
  active: boolean;
  created_at: Date;
}

export interface LedgerEntry {
  id: string;
  event_id: string;
  event_type: string;
  account_id: string;
  debit_minor: number;
  credit_minor: number;
  currency_id: string;
  invoice_id: string | null;
  payment_id: string | null;
  provider_id: string | null;
  affiliate_id: string | null;
  idempotency_key: string;
  created_at: Date;
}

export interface FinancialEvent {
  id: string;
  event_type: string;
  reference_type: 'invoice' | 'payment' | 'payout' | 'adjustment';
  reference_id: string;
  metadata: Record<string, unknown>;
  processed_at: Date;
  created_at: Date;
}

export interface AffiliateClick {
  id: string;
  affiliate_id: string;
  token: string;
  ip_hash: string;
  user_agent_hash: string;
  country_id: string | null;
  created_at: Date;
}

export interface AffiliateAttribution {
  id: string;
  user_id: string;
  affiliate_id: string;
  click_id: string | null;
  attributed_at: Date;
  policy_version: string;
  created_at: Date;
}

export interface AffiliateEarning {
  id: string;
  affiliate_id: string;
  invoice_id: string;
  amount_minor: number;
  currency_id: string;
  status: 'pending' | 'available' | 'paid' | 'cancelled';
  created_at: Date;
  paid_at: Date | null;
}

export interface PayoutRequest {
  id: string;
  affiliate_id: string;
  amount_minor: number;
  currency_id: string;
  status: PayoutStatus;
  requested_at: Date;
  reviewed_at: Date | null;
  reviewed_by: string | null;
  paid_at: Date | null;
  admin_note: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface Review {
  id: string;
  provider_id: string;
  customer_id: string;
  booking_id: string | null;
  rating: number; // 1-5
  title: string | null;
  body: string;
  status: ReviewStatus;
  verified: boolean;
  admin_response: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface Content {
  id: string;
  content_type: ContentType;
  status: ContentStatus;
  author_id: string;
  featured_image_id: string | null;
  published_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface ContentTranslation {
  id: string;
  content_id: string;
  locale: string;
  title: string;
  slug: string;
  excerpt: string | null;
  blocks_json: Record<string, unknown>;
  seo_title: string | null;
  seo_description: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface MediaAsset {
  id: string;
  owner_type: string;
  owner_id: string | null;
  file_key: string;
  mime_type: string;
  size_bytes: number;
  width: number | null;
  height: number | null;
  alt_text: string | null;
  caption: string | null;
  visibility: MediaVisibility;
  status: MediaStatus;
  created_at: Date;
  updated_at: Date;
}

export interface Tag {
  id: string;
  slug: string;
  name: string;
  type: string | null;
  active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface TagTranslation {
  id: string;
  tag_id: string;
  locale: string;
  name: string;
  created_at: Date;
}

export interface Tagging {
  id: string;
  tag_id: string;
  taggable_type: string;
  taggable_id: string;
  created_at: Date;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
  read_at: Date | null;
  created_at: Date;
}

export interface AuditLog {
  id: string;
  user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: Date;
}

export interface Session {
  id: string;
  user_id: string;
  token: string;
  expires_at: Date;
  created_at: Date;
}
