/**
 * Preview Modal Component
 * Renders full-size invoice in modal overlay with Print, WhatsApp, and Download actions.
 */

import { renderInvoiceTemplate } from './invoiceTemplates.js';
import { generateQrDataUrl } from '../utils/qr.js';
import { store } from '../store.js';
import { generateWhatsAppMessage } from '../utils/currency.js';

export async function openInvoicePreviewModal(invoice) {
  const business = store.getBusiness();

  // Create modal container if not exists
  let modalEl = document.getElementById('global-invoice-modal');
  if (!modalEl) {
    modalEl = document.createElement('div');
    modalEl.id = 'global-invoice-modal';
    modalEl.className = 'invoice-modal-overlay';
    document.body.appendChild(modalEl);
  }

  // Generate QR code for payment
  const qrPayload = `RIUMA_PAYMENT:${invoice.invoiceNumber}:${business.bankAccount}:${invoice.totals?.grandTotal || 0}`;
  const qrUrl = await generateQrDataUrl(qrPayload, 140);

  modalEl.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop"></div>
    <div class="invoice-modal-content">
      <!-- Modal Floating Actions Header -->
      <div class="modal-print-actions">
        <div class="modal-title-left">
          <span class="font-mono font-bold text-primary">${invoice.invoiceNumber}</span>
          <span class="text-muted">• ${invoice.customer?.name || 'Pelanggan'}</span>
        </div>
        <div class="modal-action-btns">
          <button class="btn btn-primary btn-sm" id="btn-modal-print">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
            Cetak / Simpan PDF
          </button>
          <button class="btn btn-whatsapp btn-sm" id="btn-modal-wa">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
            Kirim WhatsApp
          </button>
          <button class="btn-close-circle" id="btn-close-preview" title="Tutup">&times;</button>
        </div>
      </div>

      <div class="modal-sheet-scroll">
        <div class="modal-sheet-canvas" id="modal-invoice-sheet">
          ${renderInvoiceTemplate(invoice, business, qrUrl, invoice.template || 'modern')}
        </div>
      </div>
    </div>
  `;

  modalEl.classList.add('active');

  const closeModal = () => {
    modalEl.classList.remove('active');
  };

  document.getElementById('modal-backdrop')?.addEventListener('click', closeModal);
  document.getElementById('btn-close-preview')?.addEventListener('click', closeModal);

  document.getElementById('btn-modal-print')?.addEventListener('click', () => {
    window.print();
  });

  document.getElementById('btn-modal-wa')?.addEventListener('click', () => {
    const phone = (invoice.customer?.phone || '').replace(/[^0-9]/g, '');
    const text = encodeURIComponent(generateWhatsAppMessage(invoice, business));
    const url = phone ? `https://wa.me/${phone.startsWith('0') ? '62' + phone.slice(1) : phone}?text=${text}` : `https://wa.me/?text=${text}`;
    window.open(url, '_blank');
  });
}
