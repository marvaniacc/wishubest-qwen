// Money utilities for WishUBest MVP
// All monetary values are stored as integers in minor units (e.g., cents for USD)

export const BASIS_POINTS_DIVISOR = 10000;

/**
 * Calculate platform fee from gross amount
 * @param grossMinor - Gross amount in minor units
 * @param feeRateBasisPoints - Fee rate in basis points (e.g., 1500 = 15%)
 * @returns Platform fee in minor units
 */
export function calculatePlatformFee(grossMinor: number, feeRateBasisPoints: number): number {
  if (grossMinor < 0 || feeRateBasisPoints < 0) {
    throw new Error('Amount and fee rate must be non-negative');
  }
  return Math.floor((grossMinor * feeRateBasisPoints) / BASIS_POINTS_DIVISOR);
}

/**
 * Calculate affiliate commission from gross amount
 * @param grossMinor - Gross amount in minor units
 * @param commissionRateBasisPoints - Commission rate in basis points (e.g., 500 = 5%)
 * @returns Affiliate commission in minor units
 */
export function calculateAffiliateCommission(grossMinor: number, commissionRateBasisPoints: number): number {
  if (grossMinor < 0 || commissionRateBasisPoints < 0) {
    throw new Error('Amount and commission rate must be non-negative');
  }
  return Math.floor((grossMinor * commissionRateBasisPoints) / BASIS_POINTS_DIVISOR);
}

/**
 * Calculate commission distribution for an invoice payment
 * @param grossMinor - Gross amount in minor units
 * @param platformFeeRateBasisPoints - Platform fee rate in basis points
 * @param affiliateCommissionRateBasisPoints - Affiliate commission rate in basis points
 * @returns Object with provider_net_minor, affiliate_share_minor, platform_revenue_minor
 */
export function calculateCommissionDistribution(
  grossMinor: number,
  platformFeeRateBasisPoints: number,
  affiliateCommissionRateBasisPoints: number
): {
  provider_net_minor: number;
  affiliate_share_minor: number;
  platform_revenue_minor: number;
} {
  if (affiliateCommissionRateBasisPoints > platformFeeRateBasisPoints) {
    throw new Error('Affiliate commission rate cannot exceed platform fee rate');
  }

  const platformFee = calculatePlatformFee(grossMinor, platformFeeRateBasisPoints);
  const affiliateShare = calculateAffiliateCommission(grossMinor, affiliateCommissionRateBasisPoints);
  const platformRevenue = platformFee - affiliateShare;
  const providerNet = grossMinor - platformFee;

  return {
    provider_net_minor: providerNet,
    affiliate_share_minor: affiliateShare,
    platform_revenue_minor: platformRevenue,
  };
}

/**
 * Convert major unit amount to minor units
 * @param amount - Amount in major units (e.g., 10.50 USD)
 * @param decimalPlaces - Number of decimal places for the currency (e.g., 2 for USD)
 * @returns Amount in minor units (e.g., 1050 for USD)
 */
export function toMinorUnits(amount: number, decimalPlaces: number): number {
  const multiplier = Math.pow(10, decimalPlaces);
  return Math.round(amount * multiplier);
}

/**
 * Convert minor unit amount to major units
 * @param minorAmount - Amount in minor units (e.g., 1050 for USD)
 * @param decimalPlaces - Number of decimal places for the currency (e.g., 2 for USD)
 * @returns Amount in major units (e.g., 10.50 USD)
 */
export function toMajorUnits(minorAmount: number, decimalPlaces: number): number {
  const divisor = Math.pow(10, decimalPlaces);
  return minorAmount / divisor;
}

/**
 * Format money amount for display
 * @param minorAmount - Amount in minor units
 * @param currencySymbol - Currency symbol (e.g., '$', '€')
 * @param decimalPlaces - Number of decimal places for the currency
 * @param locale - Locale for formatting (default: 'en-US')
 * @returns Formatted string (e.g., "$10.50")
 */
export function formatMoney(
  minorAmount: number,
  currencySymbol: string,
  decimalPlaces: number,
  locale: string = 'en-US'
): string {
  const majorAmount = toMajorUnits(minorAmount, decimalPlaces);
  const formatted = majorAmount.toLocaleString(locale, {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  });
  return `${currencySymbol}${formatted}`;
}

/**
 * Validate that a commission rate is within acceptable bounds
 * @param rateBasisPoints - Rate in basis points
 * @param maxRateBasisPoints - Maximum allowed rate in basis points (default: 5000 = 50%)
 * @returns True if valid
 */
export function isValidCommissionRate(rateBasisPoints: number, maxRateBasisPoints: number = 5000): boolean {
  return rateBasisPoints >= 0 && rateBasisPoints <= maxRateBasisPoints;
}

/**
 * Sum multiple amounts in minor units
 * @param amounts - Array of amounts in minor units
 * @returns Total in minor units
 */
export function sumMinorUnits(...amounts: number[]): number {
  return amounts.reduce((sum, amount) => sum + amount, 0);
}
