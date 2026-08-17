// Zod schemas for WishUBest MVP

import { z } from 'zod';
import { PROVIDER_TYPES, USER_ROLES, ADMIN_ROLES, DEFAULT_LOCALES } from '../constants';

// Auth schemas
export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(USER_ROLES),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const changePasswordSchema = z.object({
  current_password: z.string(),
  new_password: z.string().min(8),
});

// Patient schemas
export const patientProfileSchema = z.object({
  first_name: z.string().min(1).max(100),
  last_name: z.string().min(1).max(100),
  date_of_birth: z.string().optional(),
  gender: z.string().optional(),
  phone: z.string().optional(),
  country_id: z.string().uuid().optional(),
  city_id: z.string().uuid().optional(),
});

// Provider schemas
export const providerProfileSchema = z.object({
  provider_type: z.enum(PROVIDER_TYPES),
  display_name: z.string().min(3).max(200),
  summary: z.string().max(500).optional(),
  description: z.string().max(5000).optional(),
});

export const providerLocationSchema = z.object({
  country_id: z.string().uuid(),
  city_id: z.string().uuid(),
  address_text: z.string().min(1).max(500),
  timezone: z.string(),
  geo_point: z.string().optional(),
  is_primary: z.boolean().default(false),
});

export const providerServiceSchema = z.object({
  category_id: z.string().uuid().optional(),
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  service_mode: z.enum(['online', 'in_person', 'hybrid']),
  booking_mode: z.enum(['request', 'manual_quote']),
  pricing_model: z.enum(['fixed', 'per_hour', 'per_day', 'per_night', 'per_session', 'package']),
  price_amount_minor: z.number().int().positive(),
  duration_minutes: z.number().int().positive(),
  unit_label: z.string().max(50).optional(),
  location_scope: z.enum(['global', 'provider_level', 'specific_location']),
  provider_location_id: z.string().uuid().optional(),
  min_notice_hours: z.number().int().min(0).default(2),
  max_booking_advance_days: z.number().int().min(1).default(90),
  cancellation_policy_text: z.string().max(1000).optional(),
});

// Booking schemas
export const createBookingSchema = z.object({
  service_id: z.string().uuid(),
  provider_location_id: z.string().uuid().optional(),
  starts_at_utc: z.string().optional(),
  quantity: z.number().int().positive().default(1),
  notes: z.string().max(1000).optional(),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(['REQUESTED', 'CONFIRMED', 'CANCELLED', 'COMPLETED', 'NO_SHOW']),
  meeting_link: z.string().url().optional(),
});

// Invoice schemas
export const createInvoiceSchema = z.object({
  booking_id: z.string().uuid().optional(),
  items: z.array(z.object({
    booking_id: z.string().uuid().optional(),
    service_id: z.string().uuid().optional(),
    description: z.string().min(1).max(500),
    quantity: z.number().int().positive(),
    unit_price_minor: z.number().int().nonnegative(),
  })).min(1),
  notes: z.string().max(1000).optional(),
  due_at: z.string().optional(),
});

// Payment schemas
export const processPaymentSchema = z.object({
  invoice_id: z.string().uuid(),
  payment_method: z.string().optional(),
});

// Affiliate schemas
export const affiliateRegisterSchema = z.object({
  referral_code: z.string().max(50).optional(),
});

export const payoutRequestSchema = z.object({
  amount_minor: z.number().int().positive(),
});

// Review schemas
export const createReviewSchema = z.object({
  provider_id: z.string().uuid(),
  booking_id: z.string().uuid().optional(),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(200).optional(),
  body: z.string().min(1).max(2000),
});

export const moderateReviewSchema = z.object({
  status: z.enum(['approved', 'rejected', 'flagged']),
  admin_response: z.string().max(500).optional(),
});

// Geo schemas
export const countrySchema = z.object({
  iso_code: z.string().length(2),
  name: z.string().min(1).max(100),
  slug: z.string().min(1).max(100),
  priority: z.number().int().default(0),
  active: z.boolean().default(true),
});

export const citySchema = z.object({
  country_id: z.string().uuid(),
  name: z.string().min(1).max(100),
  slug: z.string().min(1).max(100),
  priority: z.number().int().default(0),
  active: z.boolean().default(true),
});

// Currency schemas
export const currencySchema = z.object({
  iso_code: z.string().length(3),
  name: z.string().min(1).max(100),
  symbol: z.string().max(10),
  decimal_places: z.number().int().min(0).max(5).default(2),
  active: z.boolean().default(true),
  is_default: z.boolean().default(false),
});

// Commission schemas
export const providerTypeCommissionSchema = z.object({
  provider_type: z.enum(PROVIDER_TYPES),
  platform_fee_rate: z.number().int().min(0).max(5000),
  affiliate_commission_rate: z.number().int().min(0).max(5000),
  active: z.boolean().default(true),
}).refine(data => data.affiliate_commission_rate <= data.platform_fee_rate, {
  message: 'Affiliate commission rate cannot exceed platform fee rate',
  path: ['affiliate_commission_rate'],
});

// Content schemas
export const contentTranslationSchema = z.object({
  locale: z.enum(DEFAULT_LOCALES as unknown as [string, ...string[]]),
  title: z.string().min(1).max(500),
  slug: z.string().min(1).max(500),
  excerpt: z.string().max(1000).optional(),
  blocks_json: z.record(z.unknown()).optional(),
  seo_title: z.string().max(200).optional(),
  seo_description: z.string().max(500).optional(),
});

export const createContentSchema = z.object({
  content_type: z.enum(['blog_post', 'page']),
  translations: z.array(contentTranslationSchema).min(1),
  featured_image_id: z.string().uuid().optional(),
  published_at: z.string().optional(),
});

// Media schemas
export const uploadMediaSchema = z.object({
  file_key: z.string(),
  mime_type: z.string(),
  size_bytes: z.number().int().positive(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  alt_text: z.string().max(500).optional(),
  caption: z.string().max(500).optional(),
  visibility: z.enum(['public', 'private']).default('public'),
});

// Tag schemas
export const tagSchema = z.object({
  slug: z.string().min(1).max(100),
  name: z.string().min(1).max(100),
  type: z.string().max(50).optional(),
  active: z.boolean().default(true),
});

// Pagination schema
export const paginationSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
});

// Common response schemas
export const errorResponseSchema = z.object({
  success: z.literal(false),
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.record(z.unknown()).optional(),
  }),
});

export const successResponseSchema = z.object({
  success: z.literal(true),
  data: z.unknown(),
});

export const paginatedResponseSchema = <T extends z.ZodType>(dataSchema: T) => 
  z.object({
    success: z.literal(true),
    data: z.array(dataSchema),
    pagination: z.object({
      page: z.number().int(),
      limit: z.number().int(),
      total: z.number().int(),
      total_pages: z.number().int(),
    }),
  });
