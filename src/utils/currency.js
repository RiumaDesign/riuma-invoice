/**
 * Utility functions for currency and date formatting
 */

export function formatRupiah(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(num);
}

export function parseNumber(val) {
  if (typeof val === 'number') return isNaN(val) ? 0 : val;
  if (!val) return 0;
  const cleaned = val.toString().replace(/[^0-9.-]/g, '');
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}

export function formatDate(dateStr) {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }).format(d);
  } catch {
    return dateStr;
  }
}

export function getTodayDateString(offsetDays = 0) {
  const d = new Date();
  if (offsetDays !== 0) {
    d.setDate(d.getDate() + offsetDays);
  }
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Generate formatted WhatsApp message for invoice
 */
export function generateWhatsAppMessage(invoice, business) {
  const custName = invoice.customer?.name || 'Pelanggan';
  const invNumber = invoice.invoiceNumber;
  const total = formatRupiah(invoice.totals?.grandTotal || 0);
  const dueDate = formatDate(invoice.dueDate);
  const bizName = business.name || 'Riuma Studio';

  return `Halo Kak *${custName}*,\n\nTerima kasih atas kerja samanya. Berikut rincian invoice dari *${bizName}*:\n\n📄 *No. Invoice:* ${invNumber}\n📅 *Jatuh Tempo:* ${dueDate}\n💰 *Total Pembayaran:* ${total}\n\nMohon lakukan pembayaran sebelum tanggal jatuh tempo.\n\nTerima kasih!\n_${bizName}_`;
}
