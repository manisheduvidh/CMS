/**
 * Real-Time Multi-Device CRM Lead Management
 * phoneUtils.ts - 1-Tap Call & WhatsApp Deep Links
 */

/**
 * Format phone number into clean E.164 digits for Indian numbers
 */
export function cleanPhoneNumber(phone?: string): string {
  if (!phone) return '';
  // Remove all non-digits
  let digits = phone.replace(/\D/g, '');
  
  // If 10 digits, prefix with India country code 91
  if (digits.length === 10) {
    digits = '91' + digits;
  }
  return digits;
}

/**
 * Generate tel: link for phone dialer
 */
export function getTelUrl(phone?: string): string {
  const digits = cleanPhoneNumber(phone);
  if (!digits) return '#';
  return `tel:+${digits}`;
}

/**
 * Generate WhatsApp direct chat link with pre-filled greeting message
 */
export function getWhatsAppUrl(
  phone?: string,
  clientName: string = 'Client',
  employeeName: string = 'Sales Team',
  customTemplate?: string
): string {
  const digits = cleanPhoneNumber(phone);
  if (!digits) return '#';
  
  const template = customTemplate || 
    'Hi {ClientName}, this is {EmployeeName} from Windoorstech. We are following up regarding your windows and doors requirement.';
  
  const formattedText = template
    .replace('{ClientName}', clientName || 'there')
    .replace('{EmployeeName}', employeeName || 'Windoorstech');
    
  return `https://wa.me/${digits}?text=${encodeURIComponent(formattedText)}`;
}

/**
 * Display format for phone numbers: "+91 98765 43210"
 */
export function formatDisplayPhone(phone?: string): string {
  if (!phone) return '-';
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return phone;
}
