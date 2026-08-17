import { pgTable, uuid, varchar, text, timestamp, boolean, integer, pgEnum, jsonb } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enums
export const userRoleEnum = pgEnum('user_role', ['patient', 'provider', 'affiliate', 'admin']);
export const adminRoleEnum = pgEnum('admin_role', ['super_admin', 'finance_admin', 'compliance_admin', 'content_admin']);
export const providerTypeEnum = pgEnum('provider_type', ['doctor', 'hospital', 'hotel', 'translator']);
export const providerStatusEnum = pgEnum('provider_status', ['draft', 'pending_review', 'active', 'suspended', 'rejected']);
export const kycStatusEnum = pgEnum('kyc_status', ['not_started', 'submitted', 'under_review', 'needs_revision', 'approved', 'rejected']);
export const bookingStatusEnum = pgEnum('booking_status', ['DRAFT', 'REQUESTED', 'AWAITING_PAYMENT', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW', 'EXPIRED']);
export const invoiceStatusEnum = pgEnum('invoice_status', ['DRAFT', 'ISSUED', 'PENDING_PAYMENT', 'PAID', 'CANCELLED', 'VOID', 'REFUNDED', 'PARTIALLY_REFUNDED']);
export const paymentStatusEnum = pgEnum('payment_status', ['CREATED', 'PROCESSING', 'SUCCEEDED', 'FAILED', 'CANCELED', 'REQUIRES_ACTION', 'REFUNDED']);
export const serviceModeEnum = pgEnum('service_mode', ['online', 'in_person', 'hybrid']);
export const bookingModeEnum = pgEnum('booking_mode', ['request', 'manual_quote']);
export const pricingModelEnum = pgEnum('pricing_model', ['fixed', 'per_hour', 'per_day', 'per_night', 'per_session', 'package']);
export const serviceStatusEnum = pgEnum('service_status', ['draft', 'active', 'inactive']);
export const serviceVisibilityEnum = pgEnum('service_visibility', ['public', 'hidden']);
export const locationScopeEnum = pgEnum('location_scope', ['global', 'provider_level', 'specific_location']);
export const reviewStatusEnum = pgEnum('review_status', ['pending', 'approved', 'rejected', 'flagged']);
export const affiliateStatusEnum = pgEnum('affiliate_status', ['pending', 'approved', 'rejected', 'suspended']);
export const payoutStatusEnum = pgEnum('payout_status', ['requested', 'approved', 'paid', 'rejected']);
export const contentTypeEnum = pgEnum('content_type', ['blog_post', 'page']);
export const contentStatusEnum = pgEnum('content_status', ['draft', 'published', 'archived']);
export const mediaVisibilityEnum = pgEnum('media_visibility', ['public', 'private']);
export const mediaStatusEnum = pgEnum('media_status', ['active', 'archived']);
export const ledgerAccountTypeEnum = pgEnum('ledger_account_type', ['gateway_receivable', 'platform_revenue', 'provider_payable', 'affiliate_payable', 'refund_liability', 'adjustment']);
export const ownerTypeEnum = pgEnum('owner_type', ['platform', 'provider', 'affiliate']);
export const earningStatusEnum = pgEnum('earning_status', ['pending', 'available', 'paid', 'cancelled']);
export const locationStatusEnum = pgEnum('location_status', ['active', 'inactive']);
export const bookingTypeEnum = pgEnum('booking_type', ['online', 'in_person']);
export const paymentProviderEnum = pgEnum('payment_provider', ['mock', 'stripe', 'adyen', 'checkout']);
export const referenceTypeEnum = pgEnum('reference_type', ['invoice', 'payment', 'payout', 'adjustment']);

// Core tables
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: userRoleEnum('role').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  emailVerifiedAt: timestamp('email_verified_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  token: varchar('token', { length: 255 }).notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const patientProfiles = pgTable('patient_profiles', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().unique().references(() => users.id, { onDelete: 'cascade' }),
  firstName: varchar('first_name', { length: 100 }).notNull(),
  lastName: varchar('last_name', { length: 100 }).notNull(),
  dateOfBirth: timestamp('date_of_birth', { mode: 'date' }),
  gender: varchar('gender', { length: 50 }),
  phone: varchar('phone', { length: 50 }),
  countryId: uuid('country_id'),
  cityId: uuid('city_id'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const providerProfiles = pgTable('provider_profiles', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().unique().references(() => users.id, { onDelete: 'cascade' }),
  providerType: providerTypeEnum('provider_type').notNull(),
  displayName: varchar('display_name', { length: 200 }).notNull(),
  slug: varchar('slug', { length: 200 }).notNull().unique(),
  summary: text('summary'),
  description: text('description'),
  status: providerStatusEnum('status').notNull().default('draft'),
  kycStatus: kycStatusEnum('kyc_status').notNull().default('not_started'),
  primaryLocationId: uuid('primary_location_id'),
  ratingAvg: integer('rating_avg').notNull().default(0),
  reviewCount: integer('review_count').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const affiliateProfiles = pgTable('affiliate_profiles', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().unique().references(() => users.id, { onDelete: 'cascade' }),
  status: affiliateStatusEnum('status').notNull().default('pending'),
  defaultReferralCode: varchar('default_referral_code', { length: 50 }).notNull().unique(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const adminProfiles = pgTable('admin_profiles', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().unique().references(() => users.id, { onDelete: 'cascade' }),
  adminRole: adminRoleEnum('admin_role').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Geo tables
export const countries = pgTable('countries', {
  id: uuid('id').primaryKey().defaultRandom(),
  isoCode: varchar('iso_code', { length: 2 }).notNull().unique(),
  name: varchar('name', { length: 100 }).notNull(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  priority: integer('priority').notNull().default(0),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const cities = pgTable('cities', {
  id: uuid('id').primaryKey().defaultRandom(),
  countryId: uuid('country_id').notNull().references(() => countries.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 100 }).notNull(),
  slug: varchar('slug', { length: 100 }).notNull(),
  priority: integer('priority').notNull().default(0),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Currency table
export const currencies = pgTable('currencies', {
  id: uuid('id').primaryKey().defaultRandom(),
  isoCode: varchar('iso_code', { length: 3 }).notNull().unique(),
  name: varchar('name', { length: 100 }).notNull(),
  symbol: varchar('symbol', { length: 10 }).notNull(),
  decimalPlaces: integer('decimal_places').notNull().default(2),
  active: boolean('active').notNull().default(true),
  isDefault: boolean('is_default').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Commission table
export const providerTypeCommissions = pgTable('provider_type_commissions', {
  id: uuid('id').primaryKey().defaultRandom(),
  providerType: providerTypeEnum('provider_type').notNull().unique(),
  platformFeeRate: integer('platform_fee_rate').notNull(), // basis points
  affiliateCommissionRate: integer('affiliate_commission_rate').notNull(), // basis points
  active: boolean('active').notNull().default(true),
  updatedBy: uuid('updated_by').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Provider tables
export const providerLocations = pgTable('provider_locations', {
  id: uuid('id').primaryKey().defaultRandom(),
  providerId: uuid('provider_id').notNull().references(() => providerProfiles.id, { onDelete: 'cascade' }),
  countryId: uuid('country_id').notNull().references(() => countries.id),
  cityId: uuid('city_id').notNull().references(() => cities.id),
  addressText: text('address_text').notNull(),
  timezone: varchar('timezone', { length: 100 }).notNull(),
  geoPoint: varchar('geo_point', { length: 50 }),
  isPrimary: boolean('is_primary').notNull().default(false),
  status: locationStatusEnum('status').notNull().default('active'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const serviceCategories = pgTable('service_categories', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 100 }).notNull(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  parentId: uuid('parent_id').references((): any => serviceCategories.id),
  providerType: providerTypeEnum('provider_type'),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const providerServices = pgTable('provider_services', {
  id: uuid('id').primaryKey().defaultRandom(),
  providerId: uuid('provider_id').notNull().references(() => providerProfiles.id, { onDelete: 'cascade' }),
  categoryId: uuid('category_id').references(() => serviceCategories.id),
  title: varchar('title', { length: 200 }).notNull(),
  description: text('description'),
  serviceMode: serviceModeEnum('service_mode').notNull(),
  bookingMode: bookingModeEnum('booking_mode').notNull(),
  pricingModel: pricingModelEnum('pricing_model').notNull(),
  priceAmountMinor: integer('price_amount_minor').notNull(),
  currencyId: uuid('currency_id').notNull().references(() => currencies.id),
  durationMinutes: integer('duration_minutes').notNull(),
  unitLabel: varchar('unit_label', { length: 50 }),
  locationScope: locationScopeEnum('location_scope').notNull(),
  providerLocationId: uuid('provider_location_id').references(() => providerLocations.id),
  status: serviceStatusEnum('status').notNull().default('draft'),
  visibility: serviceVisibilityEnum('visibility').notNull().default('public'),
  minNoticeHours: integer('min_notice_hours').notNull().default(2),
  maxBookingAdvanceDays: integer('max_booking_advance_days').notNull().default(90),
  cancellationPolicyText: text('cancellation_policy_text'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Booking and Invoice tables
export const bookings = pgTable('bookings', {
  id: uuid('id').primaryKey().defaultRandom(),
  customerId: uuid('customer_id').notNull().references(() => users.id),
  providerId: uuid('provider_id').notNull().references(() => providerProfiles.id),
  serviceId: uuid('service_id').notNull().references(() => providerServices.id),
  providerLocationId: uuid('provider_location_id').references(() => providerLocations.id),
  bookingType: bookingTypeEnum('booking_type').notNull(),
  status: bookingStatusEnum('status').notNull().default('REQUESTED'),
  startsAtUtc: timestamp('starts_at_utc', { mode: 'date' }),
  endsAtUtc: timestamp('ends_at_utc', { mode: 'date' }),
  timezone: varchar('timezone', { length: 100 }).notNull(),
  quantity: integer('quantity').notNull().default(1),
  notes: text('notes'),
  currencyId: uuid('currency_id').notNull().references(() => currencies.id),
  estimatedAmountMinor: integer('estimated_amount_minor').notNull(),
  affiliateAttributionId: uuid('affiliate_attribution_id'),
  meetingLink: text('meeting_link'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const invoices = pgTable('invoices', {
  id: uuid('id').primaryKey().defaultRandom(),
  invoiceNumber: varchar('invoice_number', { length: 50 }).notNull().unique(),
  customerId: uuid('customer_id').notNull().references(() => users.id),
  providerId: uuid('provider_id').notNull().references(() => providerProfiles.id),
  bookingId: uuid('booking_id').unique().references(() => bookings.id),
  currencyId: uuid('currency_id').notNull().references(() => currencies.id),
  status: invoiceStatusEnum('status').notNull().default('DRAFT'),
  subtotalMinor: integer('subtotal_minor').notNull(),
  totalMinor: integer('total_minor').notNull(),
  paidAmountMinor: integer('paid_amount_minor').notNull().default(0),
  dueAt: timestamp('due_at', { mode: 'date' }),
  issuedAt: timestamp('issued_at', { mode: 'date' }),
  paidAt: timestamp('paid_at', { mode: 'date' }),
  notes: text('notes'),
  affiliateAttributionId: uuid('affiliate_attribution_id'),
  commissionSnapshot: jsonb('commission_snapshot'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const invoiceItems = pgTable('invoice_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  invoiceId: uuid('invoice_id').notNull().references(() => invoices.id, { onDelete: 'cascade' }),
  bookingId: uuid('booking_id').references(() => bookings.id),
  serviceId: uuid('service_id').references(() => providerServices.id),
  serviceSnapshot: jsonb('service_snapshot').notNull(),
  description: varchar('description', { length: 500 }).notNull(),
  quantity: integer('quantity').notNull(),
  unitPriceMinor: integer('unit_price_minor').notNull(),
  totalMinor: integer('total_minor').notNull(),
  currencyId: uuid('currency_id').notNull().references(() => currencies.id),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Payment tables
export const payments = pgTable('payments', {
  id: uuid('id').primaryKey().defaultRandom(),
  invoiceId: uuid('invoice_id').notNull().references(() => invoices.id),
  amountMinor: integer('amount_minor').notNull(),
  currencyId: uuid('currency_id').notNull().references(() => currencies.id),
  status: paymentStatusEnum('status').notNull().default('CREATED'),
  providerType: paymentProviderEnum('provider_type').notNull(),
  providerPaymentId: varchar('provider_payment_id', { length: 255 }),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Ledger tables
export const ledgerAccounts = pgTable('ledger_accounts', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountType: ledgerAccountTypeEnum('account_type').notNull(),
  name: varchar('name', { length: 200 }).notNull(),
  description: text('description'),
  ownerType: ownerTypeEnum('owner_type'),
  ownerId: uuid('owner_id'),
  currencyId: uuid('currency_id').notNull().references(() => currencies.id),
  balanceMinor: integer('balance_minor').notNull().default(0),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const ledgerEntries = pgTable('ledger_entries', {
  id: uuid('id').primaryKey().defaultRandom(),
  eventId: uuid('event_id').notNull(),
  eventType: varchar('event_type', { length: 100 }).notNull(),
  accountId: uuid('account_id').notNull().references(() => ledgerAccounts.id),
  debitMinor: integer('debit_minor').notNull().default(0),
  creditMinor: integer('credit_minor').notNull().default(0),
  currencyId: uuid('currency_id').notNull().references(() => currencies.id),
  invoiceId: uuid('invoice_id').references(() => invoices.id),
  paymentId: uuid('payment_id').references(() => payments.id),
  providerId: uuid('provider_id').references(() => providerProfiles.id),
  affiliateId: uuid('affiliate_id').references(() => affiliateProfiles.id),
  idempotencyKey: varchar('idempotency_key', { length: 255 }).notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const financialEvents = pgTable('financial_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  eventType: varchar('event_type', { length: 100 }).notNull(),
  referenceType: referenceTypeEnum('reference_type').notNull(),
  referenceId: uuid('reference_id').notNull(),
  metadata: jsonb('metadata'),
  processedAt: timestamp('processed_at').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Affiliate tables
export const affiliateClicks = pgTable('affiliate_clicks', {
  id: uuid('id').primaryKey().defaultRandom(),
  affiliateId: uuid('affiliate_id').notNull().references(() => affiliateProfiles.id, { onDelete: 'cascade' }),
  token: varchar('token', { length: 255 }).notNull(),
  ipHash: varchar('ip_hash', { length: 255 }).notNull(),
  userAgentHash: varchar('user_agent_hash', { length: 255 }).notNull(),
  countryId: uuid('country_id').references(() => countries.id),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const affiliateAttributions = pgTable('affiliate_attributions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  affiliateId: uuid('affiliate_id').notNull().references(() => affiliateProfiles.id),
  clickId: uuid('click_id').references(() => affiliateClicks.id),
  attributedAt: timestamp('attributed_at').notNull().defaultNow(),
  policyVersion: varchar('policy_version', { length: 50 }).notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const affiliateEarnings = pgTable('affiliate_earnings', {
  id: uuid('id').primaryKey().defaultRandom(),
  affiliateId: uuid('affiliate_id').notNull().references(() => affiliateProfiles.id, { onDelete: 'cascade' }),
  invoiceId: uuid('invoice_id').notNull().references(() => invoices.id),
  amountMinor: integer('amount_minor').notNull(),
  currencyId: uuid('currency_id').notNull().references(() => currencies.id),
  status: pgEnum('earning_status', ['pending', 'available', 'paid', 'cancelled'])('status').notNull().default('pending'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  paidAt: timestamp('paid_at', { mode: 'date' }),
});

export const payoutRequests = pgTable('payout_requests', {
  id: uuid('id').primaryKey().defaultRandom(),
  affiliateId: uuid('affiliate_id').notNull().references(() => affiliateProfiles.id, { onDelete: 'cascade' }),
  amountMinor: integer('amount_minor').notNull(),
  currencyId: uuid('currency_id').notNull().references(() => currencies.id),
  status: payoutStatusEnum('status').notNull().default('requested'),
  requestedAt: timestamp('requested_at').notNull().defaultNow(),
  reviewedAt: timestamp('reviewed_at', { mode: 'date' }),
  reviewedBy: uuid('reviewed_by'),
  paidAt: timestamp('paid_at', { mode: 'date' }),
  adminNote: text('admin_note'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Review tables
export const reviews = pgTable('reviews', {
  id: uuid('id').primaryKey().defaultRandom(),
  providerId: uuid('provider_id').notNull().references(() => providerProfiles.id, { onDelete: 'cascade' }),
  customerId: uuid('customer_id').notNull().references(() => users.id),
  bookingId: uuid('booking_id').references(() => bookings.id),
  rating: integer('rating').notNull(),
  title: varchar('title', { length: 200 }),
  body: text('body').notNull(),
  status: reviewStatusEnum('status').notNull().default('pending'),
  verified: boolean('verified').notNull().default(false),
  adminResponse: text('admin_response'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Content tables
export const contents = pgTable('contents', {
  id: uuid('id').primaryKey().defaultRandom(),
  contentType: contentTypeEnum('content_type').notNull(),
  status: contentStatusEnum('status').notNull().default('draft'),
  authorId: uuid('author_id').notNull().references(() => users.id),
  featuredImageId: uuid('featured_image_id'),
  publishedAt: timestamp('published_at', { mode: 'date' }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const contentTranslations = pgTable('content_translations', {
  id: uuid('id').primaryKey().defaultRandom(),
  contentId: uuid('content_id').notNull().references(() => contents.id, { onDelete: 'cascade' }),
  locale: varchar('locale', { length: 10 }).notNull(),
  title: varchar('title', { length: 500 }).notNull(),
  slug: varchar('slug', { length: 500 }).notNull(),
  excerpt: text('excerpt'),
  blocksJson: jsonb('blocks_json'),
  seoTitle: varchar('seo_title', { length: 200 }),
  seoDescription: text('seo_description'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Media tables
export const mediaAssets = pgTable('media_assets', {
  id: uuid('id').primaryKey().defaultRandom(),
  ownerType: varchar('owner_type', { length: 100 }).notNull(),
  ownerId: uuid('owner_id'),
  fileKey: varchar('file_key', { length: 500 }).notNull(),
  mimeType: varchar('mime_type', { length: 100 }).notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  width: integer('width'),
  height: integer('height'),
  altText: varchar('alt_text', { length: 500 }),
  caption: text('caption'),
  visibility: mediaVisibilityEnum('visibility').notNull().default('public'),
  status: mediaStatusEnum('status').notNull().default('active'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Tag tables
export const tags = pgTable('tags', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  name: varchar('name', { length: 100 }).notNull(),
  type: varchar('type', { length: 50 }),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const tagTranslations = pgTable('tag_translations', {
  id: uuid('id').primaryKey().defaultRandom(),
  tagId: uuid('tag_id').notNull().references(() => tags.id, { onDelete: 'cascade' }),
  locale: varchar('locale', { length: 10 }).notNull(),
  name: varchar('name', { length: 100 }).notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const taggings = pgTable('taggings', {
  id: uuid('id').primaryKey().defaultRandom(),
  tagId: uuid('tag_id').notNull().references(() => tags.id, { onDelete: 'cascade' }),
  taggableType: varchar('taggable_type', { length: 100 }).notNull(),
  taggableId: uuid('taggable_id').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Notification tables
export const notifications = pgTable('notifications', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: varchar('type', { length: 100 }).notNull(),
  title: varchar('title', { length: 200 }).notNull(),
  body: text('body').notNull(),
  data: jsonb('data'),
  readAt: timestamp('read_at', { mode: 'date' }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Audit log tables
export const auditLogs = pgTable('audit_logs', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id),
  action: varchar('action', { length: 100 }).notNull(),
  entityType: varchar('entity_type', { length: 100 }).notNull(),
  entityId: uuid('entity_id'),
  oldValues: jsonb('old_values'),
  newValues: jsonb('new_values'),
  ipAddress: varchar('ip_address', { length: 50 }),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Relations
export const userRelations = relations(users, ({ one, many }) => ({
  patientProfile: one(patientProfiles),
  providerProfile: one(providerProfiles),
  affiliateProfile: one(affiliateProfiles),
  adminProfile: one(adminProfiles),
  sessions: many(sessions),
  notifications: many(notifications),
}));

export const patientProfileRelations = relations(patientProfiles, ({ one }) => ({
  user: one(users, {
    fields: [patientProfiles.userId],
    references: [users.id],
  }),
}));

export const providerProfileRelations = relations(providerProfiles, ({ one, many }) => ({
  user: one(users, {
    fields: [providerProfiles.userId],
    references: [users.id],
  }),
  locations: many(providerLocations),
  services: many(providerServices),
  reviews: many(reviews),
}));

export const affiliateProfileRelations = relations(affiliateProfiles, ({ one, many }) => ({
  user: one(users, {
    fields: [affiliateProfiles.userId],
    references: [users.id],
  }),
  clicks: many(affiliateClicks),
  attributions: many(affiliateAttributions),
  earnings: many(affiliateEarnings),
  payoutRequests: many(payoutRequests),
}));

export const countryRelations = relations(countries, ({ many }) => ({
  cities: many(cities),
}));

export const cityRelations = relations(cities, ({ one }) => ({
  country: one(countries, {
    fields: [cities.countryId],
    references: [countries.id],
  }),
}));

export const providerLocationRelations = relations(providerLocations, ({ one }) => ({
  provider: one(providerProfiles, {
    fields: [providerLocations.providerId],
    references: [providerProfiles.id],
  }),
  country: one(countries, {
    fields: [providerLocations.countryId],
    references: [countries.id],
  }),
  city: one(cities, {
    fields: [providerLocations.cityId],
    references: [cities.id],
  }),
}));

export const providerServiceRelations = relations(providerServices, ({ one }) => ({
  provider: one(providerProfiles, {
    fields: [providerServices.providerId],
    references: [providerProfiles.id],
  }),
  category: one(serviceCategories, {
    fields: [providerServices.categoryId],
    references: [serviceCategories.id],
  }),
  currency: one(currencies, {
    fields: [providerServices.currencyId],
    references: [currencies.id],
  }),
}));

export const bookingRelations = relations(bookings, ({ one }) => ({
  customer: one(users, {
    fields: [bookings.customerId],
    references: [users.id],
  }),
  provider: one(providerProfiles, {
    fields: [bookings.providerId],
    references: [providerProfiles.id],
  }),
  service: one(providerServices, {
    fields: [bookings.serviceId],
    references: [providerServices.id],
  }),
  currency: one(currencies, {
    fields: [bookings.currencyId],
    references: [currencies.id],
  }),
}));

export const invoiceRelations = relations(invoices, ({ one, many }) => ({
  customer: one(users, {
    fields: [invoices.customerId],
    references: [users.id],
  }),
  provider: one(providerProfiles, {
    fields: [invoices.providerId],
    references: [providerProfiles.id],
  }),
  booking: one(bookings, {
    fields: [invoices.bookingId],
    references: [bookings.id],
  }),
  currency: one(currencies, {
    fields: [invoices.currencyId],
    references: [currencies.id],
  }),
  items: many(invoiceItems),
  payments: many(payments),
}));

export const invoiceItemRelations = relations(invoiceItems, ({ one }) => ({
  invoice: one(invoices, {
    fields: [invoiceItems.invoiceId],
    references: [invoices.id],
  }),
  booking: one(bookings, {
    fields: [invoiceItems.bookingId],
    references: [bookings.id],
  }),
  service: one(providerServices, {
    fields: [invoiceItems.serviceId],
    references: [providerServices.id],
  }),
  currency: one(currencies, {
    fields: [invoiceItems.currencyId],
    references: [currencies.id],
  }),
}));

export const paymentRelations = relations(payments, ({ one }) => ({
  invoice: one(invoices, {
    fields: [payments.invoiceId],
    references: [invoices.id],
  }),
  currency: one(currencies, {
    fields: [payments.currencyId],
    references: [currencies.id],
  }),
}));

export const ledgerEntryRelations = relations(ledgerEntries, ({ one }) => ({
  account: one(ledgerAccounts, {
    fields: [ledgerEntries.accountId],
    references: [ledgerAccounts.id],
  }),
  currency: one(currencies, {
    fields: [ledgerEntries.currencyId],
    references: [currencies.id],
  }),
  invoice: one(invoices, {
    fields: [ledgerEntries.invoiceId],
    references: [invoices.id],
  }),
  payment: one(payments, {
    fields: [ledgerEntries.paymentId],
    references: [payments.id],
  }),
  provider: one(providerProfiles, {
    fields: [ledgerEntries.providerId],
    references: [providerProfiles.id],
  }),
  affiliate: one(affiliateProfiles, {
    fields: [ledgerEntries.affiliateId],
    references: [affiliateProfiles.id],
  }),
}));

export const reviewRelations = relations(reviews, ({ one }) => ({
  provider: one(providerProfiles, {
    fields: [reviews.providerId],
    references: [providerProfiles.id],
  }),
  customer: one(users, {
    fields: [reviews.customerId],
    references: [users.id],
  }),
  booking: one(bookings, {
    fields: [reviews.bookingId],
    references: [bookings.id],
  }),
}));

export const contentRelations = relations(contents, ({ one, many }) => ({
  author: one(users, {
    fields: [contents.authorId],
    references: [users.id],
  }),
  translations: many(contentTranslations),
}));

export const contentTranslationRelations = relations(contentTranslations, ({ one }) => ({
  content: one(contents, {
    fields: [contentTranslations.contentId],
    references: [contents.id],
  }),
}));

export const tagRelations = relations(tags, ({ many }) => ({
  translations: many(tagTranslations),
  taggings: many(taggings),
}));

export const tagTranslationRelations = relations(tagTranslations, ({ one }) => ({
  tag: one(tags, {
    fields: [tagTranslations.tagId],
    references: [tags.id],
  }),
}));

export const sessionRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));
