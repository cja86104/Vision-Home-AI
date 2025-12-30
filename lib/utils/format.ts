// =============================================================================
// VISION HOME AI - FORMAT UTILITIES
// =============================================================================

// =============================================================================
// CURRENCY
// =============================================================================

export function formatCurrency(
  value: number,
  options?: { compact?: boolean; decimals?: number }
): string {
  const { compact = false, decimals = 0 } = options || {};

  if (compact && Math.abs(value) >= 1000) {
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    });
    return formatter.format(value);
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: decimals,
  }).format(value);
}

// =============================================================================
// NUMBERS
// =============================================================================

export function formatNumber(
  value: number,
  options?: { compact?: boolean; decimals?: number }
): string {
  const { compact = false, decimals = 0 } = options || {};

  if (compact && Math.abs(value) >= 1000) {
    const formatter = new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 1,
    });
    return formatter.format(value);
  }

  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatPercent(value: number, decimals = 0): string {
  return new Intl.NumberFormat('en-US', {
    style: 'percent',
    maximumFractionDigits: decimals,
  }).format(value);
}

// =============================================================================
// DATES & TIME
// =============================================================================

export function formatDate(
  date: Date | string,
  options?: { format?: 'short' | 'medium' | 'long' | 'full' }
): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const { format = 'medium' } = options || {};

  const formats: Record<string, Intl.DateTimeFormatOptions> = {
    short: { month: 'numeric', day: 'numeric' },
    medium: { month: 'short', day: 'numeric', year: 'numeric' },
    long: { month: 'long', day: 'numeric', year: 'numeric' },
    full: { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' },
  };

  return new Intl.DateTimeFormat('en-US', formats[format]).format(d);
}

export function formatRelativeTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  const diffWeek = Math.floor(diffDay / 7);
  const diffMonth = Math.floor(diffDay / 30);
  const diffYear = Math.floor(diffDay / 365);

  if (diffSec < 60) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHour < 24) return `${diffHour}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  if (diffWeek < 4) return `${diffWeek}w ago`;
  if (diffMonth < 12) return `${diffMonth}mo ago`;
  return `${diffYear}y ago`;
}

export function formatDuration(days: number): string {
  if (days < 7) return `${days} day${days !== 1 ? 's' : ''}`;
  if (days < 30) {
    const weeks = Math.floor(days / 7);
    return `${weeks} week${weeks !== 1 ? 's' : ''}`;
  }
  if (days < 365) {
    const months = Math.floor(days / 30);
    return `${months} month${months !== 1 ? 's' : ''}`;
  }
  const years = Math.floor(days / 365);
  return `${years} year${years !== 1 ? 's' : ''}`;
}

export function formatTimeRange(startDay: number, endDay: number): string {
  if (startDay === endDay) return `Day ${startDay}`;
  return `Days ${startDay}-${endDay}`;
}

// =============================================================================
// MEASUREMENTS
// =============================================================================

export function formatArea(sqft: number): string {
  if (sqft >= 43560) {
    const acres = sqft / 43560;
    return `${formatNumber(acres, { decimals: 2 })} acres`;
  }
  return `${formatNumber(sqft)} sq ft`;
}

export function formatLinearFeet(feet: number): string {
  return `${formatNumber(feet)} lin ft`;
}

export function formatDimensions(width: number, length: number): string {
  return `${formatNumber(width)}' × ${formatNumber(length)}'`;
}

// =============================================================================
// STRINGS
// =============================================================================

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function titleCase(str: string): string {
  return str
    .split(/[\s_-]+/)
    .map((word) => capitalize(word))
    .join(' ');
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + '...';
}

export function pluralize(count: number, singular: string, plural?: string): string {
  if (count === 1) return singular;
  return plural || `${singular}s`;
}

// =============================================================================
// FILE SIZES
// =============================================================================

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

// =============================================================================
// RANGES
// =============================================================================

export interface Range {
  low: number;
  mid: number;
  high: number;
}

export function formatRange(range: Range, formatter: (n: number) => string): string {
  return `${formatter(range.low)} - ${formatter(range.high)}`;
}

export function formatCurrencyRange(range: Range): string {
  return formatRange(range, formatCurrency);
}

export function formatDayRange(range: Range): string {
  if (range.low === range.high) return `${range.mid} days`;
  return `${range.low}-${range.high} days`;
}

// =============================================================================
// ADDRESSES
// =============================================================================

export function formatAddress(parts: {
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  zip?: string;
}): string {
  const lines: string[] = [];
  
  if (parts.line1) lines.push(parts.line1);
  if (parts.line2) lines.push(parts.line2);
  
  const cityStateZip: string[] = [];
  if (parts.city) cityStateZip.push(parts.city);
  if (parts.state) cityStateZip.push(parts.state);
  if (parts.zip) cityStateZip.push(parts.zip);
  
  if (cityStateZip.length > 0) {
    if (parts.city && parts.state) {
      lines.push(`${parts.city}, ${parts.state} ${parts.zip || ''}`.trim());
    } else {
      lines.push(cityStateZip.join(' '));
    }
  }
  
  return lines.join('\n');
}

export function formatAddressOneLine(parts: {
  line1?: string;
  city?: string;
  state?: string;
}): string {
  const components: string[] = [];
  if (parts.line1) components.push(parts.line1);
  if (parts.city && parts.state) {
    components.push(`${parts.city}, ${parts.state}`);
  } else if (parts.city) {
    components.push(parts.city);
  } else if (parts.state) {
    components.push(parts.state);
  }
  return components.join(' • ');
}

// =============================================================================
// PHONE
// =============================================================================

export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  if (cleaned.length === 11 && cleaned[0] === '1') {
    return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
  }
  
  return phone;
}
