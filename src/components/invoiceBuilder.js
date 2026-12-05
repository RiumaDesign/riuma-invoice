/**
 * Invoice Builder Component
 * Features Split-View: Interactive Form (Left) & Real-time Live Preview (Right).
 */

import { store } from '../store.js';
import { renderInvoiceTemplate } from './invoiceTemplates.js';
import { generateQrDataUrl } from '../utils/qr.js';
import { formatRupiah, getTodayDateString, generateWhatsAppMessage } from '../utils/currency.js';
import confetti from 'canvas-confetti';

export function renderInvoiceBuilder(container, { editingInvoice = null, onSaved, onCancel }) {
  const business = store.getBusiness();
  const customers = store.getCustomers();
  const settings = store.getSettings();

  // Initial state from editing invoice or create fresh new draft
  const defaultIssueDate = getTodayDateString(0);
  const defaultDueDate = getTodayDateString(settings.defaultDueDays || 14);

  let currentInvoice = editingInvoice ? JSON.parse(JSON.stringify(editingInvoice)) : {
    id: 'inv-' + Date.now(),
    invoiceNumber: store.getNextInvoiceNumber(),
    status: 'DRAFT',
    issueDate: defaultIssueDate,
    dueDate: defaultDueDate,
    template: settings.activeTemplate || 'modern',
    customer: {
      name: '',
      contactPerson: '',
      email: '',
      phone: '',
      address: ''
    },
    items: [
      {
        id: 'item-' + Date.now(),
        name: 'Jasa Pembuatan Website / Aplikasi',
        description: 'Desain responsif, integrasi fitur, dan optimasi performa',
        qty: 1,
        price: 3500000,
        discountType: 'percentage',
        discountVal: 0
      }
    ],
    taxRate: settings.defaultTaxRate ?? 11,
    globalDiscount: 0,
    notes: business.notesDefault || 'Pembayaran dapat ditransfer ke rekening di atas. Terima kasih atas kerja samanya.',
    totals: {
      subtotal: 3500000,
      taxAmount: 385000,
      discountAmount: 0,
      grandTotal: 3885000
    }
  };

  let activeTemplate = currentInvoice.template || 'modern';
  let liveQrUrl = '';

  container.innerHTML = `
    <div class="builder-layout">
      <!-- Left Column: Form Editor -->
      <div class="builder-editor-pane">
        <!-- Builder Top Bar -->
        <div class="builder-header">
          <div class="builder-header-left">
            <button class="btn btn-secondary btn-sm" id="btn-builder-back">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
              Kembali
            </button>
            <h3 class="builder-title">${editingInvoice ? 'Edit Invoice' : 'Buat Invoice Baru'}</h3>
          </div>

          <div class="template-selector-pill">
            <span class="template-pill-label">Desain:</span>
            <button class="pill-btn ${activeTemplate === 'modern' ? 'active' : ''}" data-template="modern">Modern</button>
            <button class="pill-btn ${activeTemplate === 'minimal' ? 'active' : ''}" data-template="minimal">Minimal</button>
            <button class="pill-btn ${activeTemplate === 'professional' ? 'active' : ''}" data-template="professional">Profesional</button>
          </div>
        </div>

        <form id="invoice-form" class="builder-form-body">
          <!-- 1. Metadata & Status -->
          <div class="form-section-card">
            <div class="section-card-header">
              <span class="section-badge">1</span>
              <h4>Informasi Dokumen</h4>
            </div>
            <div class="form-row-3">
              <div class="form-group">
                <label class="form-label" for="inv-num">Nomor Invoice *</label>
                <input type="text" id="inv-num" class="input font-mono" value="${currentInvoice.invoiceNumber}" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="inv-issue">Tanggal Terbit</label>
                <input type="date" id="inv-issue" class="input" value="${currentInvoice.issueDate}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="inv-due">Jatuh Tempo</label>
                <input type="date" id="inv-due" class="input" value="${currentInvoice.dueDate}" />
              </div>
            </div>
            <div class="form-row-2" style="margin-top: 12px;">
              <div class="form-group">
                <label class="form-label" for="inv-status">Status Invoice</label>
                <select id="inv-status" class="input">
                  <option value="DRAFT" ${currentInvoice.status === 'DRAFT' ? 'selected' : ''}>DRAFT (Belum dikirim)</option>
                  <option value="SENT" ${currentInvoice.status === 'SENT' ? 'selected' : ''}>SENT (Sudah dikirim)</option>
                  <option value="PAID" ${currentInvoice.status === 'PAID' ? 'selected' : ''}>PAID (Sudah Lunas)</option>
                  <option value="OVERDUE" ${currentInvoice.status === 'OVERDUE' ? 'selected' : ''}>OVERDUE (Lewat Jatuh Tempo)</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Identitas Bisnis</label>
                <div class="biz-preview-pill">
                  <span class="biz-name-label">🏢 ${business.name || 'Bisnis Anda'}</span>
                  <small class="text-muted">(${business.bankName || 'BCA'})</small>
                </div>
              </div>
            </div>
          </div>

          <!-- 2. Customer Information -->
          <div class="form-section-card">
            <div class="section-card-header">
              <div style="display:flex; align-items:center; gap:8px;">
                <span class="section-badge">2</span>
                <h4>Informasi Pelanggan (Customer)</h4>
              </div>
              <div class="cust-quick-select-wrap">
                <select id="select-saved-customer" class="input input-sm">
                  <option value="">Pilih dari Pelanggan Tersimpan...</option>
                  ${customers.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label class="form-label" for="cust-name">Nama Perusahaan / Pelanggan *</label>
                <input type="text" id="cust-name" class="input" placeholder="Contoh: PT Harapan Jaya atau Bpk. Rudi" value="${currentInvoice.customer?.name || ''}" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="cust-person">Nama Kontak / U.p (Opsional)</label>
                <input type="text" id="cust-person" class="input" placeholder="Contoh: Budi Santoso" value="${currentInvoice.customer?.contactPerson || ''}" />
              </div>
            </div>

            <div class="form-row-2" style="margin-top: 12px;">
              <div class="form-group">
                <label class="form-label" for="cust-phone">WhatsApp / Nomor Telepon</label>
                <input type="text" id="cust-phone" class="input" placeholder="Contoh: 08123456789" value="${currentInvoice.customer?.phone || ''}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="cust-email">Email Pelanggan</label>
                <input type="email" id="cust-email" class="input" placeholder="finance@customer.com" value="${currentInvoice.customer?.email || ''}" />
              </div>
            </div>

            <div class="form-group" style="margin-top: 12px;">
              <label class="form-label" for="cust-address">Alamat Penagihan</label>
              <textarea id="cust-address" class="input input-textarea" rows="2" placeholder="Alamat lengkap kantor atau pelanggan...">${currentInvoice.customer?.address || ''}</textarea>
            </div>
          </div>

          <!-- 3. Items & Services -->
          <div class="form-section-card">
            <div class="section-card-header">
              <span class="section-badge">3</span>
              <h4>Rincian Produk & Jasa</h4>
            </div>

            <div id="items-editor-container" class="items-editor-container">
              <!-- Item rows injected here -->
            </div>

            <button type="button" class="btn btn-secondary btn-sm" id="btn-add-item" style="margin-top: 12px; width: 100%;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              Tambah Baris Produk / Jasa
            </button>
          </div>

          <!-- 4. Taxes, Notes & Summary -->
          <div class="form-section-card">
            <div class="section-card-header">
              <span class="section-badge">4</span>
              <h4>Pajak, Catatan & Total Akhir</h4>
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label class="form-label" for="inv-tax">Pajak / PPN (%)</label>
                <div class="tax-input-group">
                  <input type="number" id="inv-tax" class="input" min="0" max="100" step="0.5" value="${currentInvoice.taxRate ?? 11}" />
                  <div class="tax-presets">
                    <button type="button" class="btn-chip" data-tax="0">0% (Bebas Pajak)</button>
                    <button type="button" class="btn-chip" data-tax="11">11% (PPN)</button>
                  </div>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label" for="inv-notes">Catatan Pembayaran & Rekening</label>
                <textarea id="inv-notes" class="input input-textarea" rows="2">${currentInvoice.notes || ''}</textarea>
              </div>
            </div>

            <!-- Calculation summary banner inside editor -->
            <div class="calc-summary-banner">
              <div class="calc-row">
                <span>Subtotal Barang/Jasa:</span>
                <span id="calc-subtotal" class="font-mono">Rp 0</span>
              </div>
              <div class="calc-row text-red" id="calc-discount-row">
                <span>Total Potongan Diskon:</span>
                <span id="calc-discount" class="font-mono">- Rp 0</span>
              </div>
              <div class="calc-row" id="calc-tax-row">
                <span>Pajak PPN:</span>
                <span id="calc-tax" class="font-mono">Rp 0</span>
              </div>
              <div class="calc-divider"></div>
              <div class="calc-row calc-grand-row">
                <strong>GRAND TOTAL:</strong>
                <strong id="calc-grand" class="text-primary font-mono font-lg">Rp 0</strong>
              </div>
            </div>
          </div>

          <!-- Form Actions Footer -->
          <div class="builder-actions-footer">
            <button type="submit" class="btn btn-primary" id="btn-save-invoice">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
              Simpan Invoice
            </button>
            <button type="button" class="btn btn-secondary" id="btn-print-preview">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
              Cetak / Unduh PDF
            </button>
            <button type="button" class="btn btn-whatsapp" id="btn-wa-share">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
              Kirim WhatsApp
            </button>
          </div>
        </form>
      </div>

      <!-- Right Column: Live Interactive Preview -->
      <div class="builder-preview-pane">
        <div class="preview-toolbar">
          <div class="preview-badge-status">
            <span class="live-dot"></span>
            <span>Live Interactive Preview</span>
          </div>
          <div class="preview-controls">
            <button class="btn-tool" id="btn-zoom-out" title="Perkecil">−</button>
            <span id="zoom-level">85%</span>
            <button class="btn-tool" id="btn-zoom-in" title="Perbesar">+</button>
            <button class="btn-tool" id="btn-zoom-reset" title="Reset Zoom">Fit</button>
          </div>
        </div>

        <div class="preview-viewport-scroll" id="preview-viewport">
          <div class="preview-scale-wrapper" id="preview-scale-wrapper" style="transform: scale(0.85); transform-origin: top center;">
            <div id="live-invoice-container">
              <!-- Invoice HTML dynamically injected here -->
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Scale zoom handlers
  let currentZoom = 0.85;
  const scaleWrapper = document.getElementById('preview-scale-wrapper');
  const zoomLevelLabel = document.getElementById('zoom-level');

  function updateZoom(delta) {
    currentZoom = Math.min(1.2, Math.max(0.5, currentZoom + delta));
    if (scaleWrapper) {
      scaleWrapper.style.transform = `scale(${currentZoom.toFixed(2)})`;
    }
    if (zoomLevelLabel) {
      zoomLevelLabel.textContent = `${Math.round(currentZoom * 100)}%`;
    }
  }

  document.getElementById('btn-zoom-in')?.addEventListener('click', () => updateZoom(0.05));
  document.getElementById('btn-zoom-out')?.addEventListener('click', () => updateZoom(-0.05));
  document.getElementById('btn-zoom-reset')?.addEventListener('click', () => {
    currentZoom = 0.85;
    if (scaleWrapper) scaleWrapper.style.transform = 'scale(0.85)';
    if (zoomLevelLabel) zoomLevelLabel.textContent = '85%';
  });

  // Template switch pills
  document.querySelectorAll('.template-selector-pill .pill-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.template-selector-pill .pill-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeTemplate = btn.getAttribute('data-template');
      currentInvoice.template = activeTemplate;
      updatePreview();
    });
  });

  // Customer dropdown autofill
  const customerSelect = document.getElementById('select-saved-customer');
  customerSelect?.addEventListener('change', () => {
    const custId = customerSelect.value;
    if (!custId) return;
    const selected = customers.find(c => c.id === custId);
    if (selected) {
      document.getElementById('cust-name').value = selected.name || '';
      document.getElementById('cust-person').value = selected.contactPerson || '';
      document.getElementById('cust-phone').value = selected.phone || '';
      document.getElementById('cust-email').value = selected.email || '';
      document.getElementById('cust-address').value = selected.address || '';
      syncFormDataToState();
      updatePreview();
    }
  });

  // Tax presets chips
  document.querySelectorAll('.tax-presets .btn-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const taxVal = chip.getAttribute('data-tax');
      const taxInput = document.getElementById('inv-tax');
      if (taxInput) {
        taxInput.value = taxVal;
        syncFormDataToState();
        updatePreview();
      }
    });
  });

  // Items Editor
  const itemsContainer = document.getElementById('items-editor-container');
  const btnAddItem = document.getElementById('btn-add-item');

  function renderItemsEditorRows() {
    if (!itemsContainer) return;
    itemsContainer.innerHTML = currentInvoice.items.map((item, index) => {
      return `
        <div class="item-editor-row" data-index="${index}">
          <div class="item-row-top">
            <span class="item-index-tag">Item #${index + 1}</span>
            <button type="button" class="btn-remove-item" data-index="${index}" title="Hapus item">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
          </div>

          <div class="item-fields-grid">
            <div class="field-col-name">
              <label class="item-mini-label">Nama Barang / Jasa *</label>
              <input type="text" class="input input-sm item-input-name" value="${item.name || ''}" placeholder="Nama produk/jasa" required />
            </div>

            <div class="field-col-desc">
              <label class="item-mini-label">Keterangan / Spesifikasi</label>
              <input type="text" class="input input-sm item-input-desc" value="${item.description || ''}" placeholder="Rincian / catatan produk" />
            </div>

            <div class="field-col-qty">
              <label class="item-mini-label">Qty</label>
              <input type="number" min="1" step="1" class="input input-sm item-input-qty text-center" value="${item.qty || 1}" />
            </div>

            <div class="field-col-price">
              <label class="item-mini-label">Harga Satuan (Rp)</label>
              <input type="number" min="0" step="1000" class="input input-sm item-input-price text-right font-mono" value="${item.price || 0}" />
            </div>

            <div class="field-col-discount">
              <label class="item-mini-label">Diskon</label>
              <div class="input-split">
                <input type="number" min="0" class="input input-sm item-input-discval text-right" value="${item.discountVal || 0}" />
                <select class="input input-sm item-input-disctype">
                  <option value="percentage" ${item.discountType === 'percentage' ? 'selected' : ''}>%</option>
                  <option value="nominal" ${item.discountType === 'nominal' ? 'selected' : ''}>Rp</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Attach listeners to row fields
    itemsContainer.querySelectorAll('.item-editor-row').forEach(row => {
      const idx = parseInt(row.getAttribute('data-index'), 10);

      const nameInput = row.querySelector('.item-input-name');
      const descInput = row.querySelector('.item-input-desc');
      const qtyInput = row.querySelector('.item-input-qty');
      const priceInput = row.querySelector('.item-input-price');
      const discValInput = row.querySelector('.item-input-discval');
      const discTypeInput = row.querySelector('.item-input-disctype');

      const handleItemChange = () => {
        if (currentInvoice.items[idx]) {
          currentInvoice.items[idx].name = nameInput.value;
          currentInvoice.items[idx].description = descInput.value;
          currentInvoice.items[idx].qty = Math.max(1, Number(qtyInput.value) || 1);
          currentInvoice.items[idx].price = Math.max(0, Number(priceInput.value) || 0);
          currentInvoice.items[idx].discountVal = Math.max(0, Number(discValInput.value) || 0);
          currentInvoice.items[idx].discountType = discTypeInput.value;
          calculateTotals();
          updatePreview();
        }
      };

      nameInput?.addEventListener('input', handleItemChange);
      descInput?.addEventListener('input', handleItemChange);
      qtyInput?.addEventListener('input', handleItemChange);
      priceInput?.addEventListener('input', handleItemChange);
      discValInput?.addEventListener('input', handleItemChange);
      discTypeInput?.addEventListener('change', handleItemChange);

      row.querySelector('.btn-remove-item')?.addEventListener('click', () => {
        if (currentInvoice.items.length <= 1) {
          alert('Minimal harus ada 1 item produk/jasa pada invoice.');
          return;
        }
        currentInvoice.items.splice(idx, 1);
        renderItemsEditorRows();
        calculateTotals();
        updatePreview();
      });
    });
  }

  btnAddItem?.addEventListener('click', () => {
    currentInvoice.items.push({
      id: 'item-' + Date.now(),
      name: '',
      description: '',
      qty: 1,
      price: 0,
      discountType: 'percentage',
      discountVal: 0
    });
    renderItemsEditorRows();
    calculateTotals();
    updatePreview();
  });

  // Calculate Subtotal, Tax, Discount, and Grand Total
  function calculateTotals() {
    let subtotal = 0;
    let totalDiscount = 0;

    currentInvoice.items.forEach(item => {
      const q = Number(item.qty) || 1;
      const p = Number(item.price) || 0;
      const raw = q * p;
      let d = 0;

      if (item.discountType === 'percentage' && item.discountVal > 0) {
        d = (raw * Number(item.discountVal)) / 100;
      } else if (item.discountType === 'nominal' && item.discountVal > 0) {
        d = Number(item.discountVal);
      }
      totalDiscount += d;
      subtotal += Math.max(0, raw - d);
    });

    const taxRate = Number(document.getElementById('inv-tax')?.value ?? currentInvoice.taxRate ?? 0);
    const taxAmount = (subtotal * taxRate) / 100;
    const grandTotal = Math.round(subtotal + taxAmount);

    currentInvoice.totals = {
      subtotal,
      discountAmount: totalDiscount,
      taxAmount,
      grandTotal
    };
    currentInvoice.taxRate = taxRate;

    // Update calculation banner
    const subtotalEl = document.getElementById('calc-subtotal');
    const discountEl = document.getElementById('calc-discount');
    const taxEl = document.getElementById('calc-tax');
    const grandEl = document.getElementById('calc-grand');

    if (subtotalEl) subtotalEl.textContent = formatRupiah(subtotal);
    if (discountEl) discountEl.textContent = totalDiscount > 0 ? `- ${formatRupiah(totalDiscount)}` : 'Rp 0';
    if (taxEl) taxEl.textContent = formatRupiah(taxAmount);
    if (grandEl) grandEl.textContent = formatRupiah(grandTotal);
  }

  function syncFormDataToState() {
    currentInvoice.invoiceNumber = document.getElementById('inv-num')?.value || currentInvoice.invoiceNumber;
    currentInvoice.issueDate = document.getElementById('inv-issue')?.value || currentInvoice.issueDate;
    currentInvoice.dueDate = document.getElementById('inv-due')?.value || currentInvoice.dueDate;
    currentInvoice.status = document.getElementById('inv-status')?.value || currentInvoice.status;
    currentInvoice.notes = document.getElementById('inv-notes')?.value || '';

    currentInvoice.customer = {
      name: document.getElementById('cust-name')?.value || '',
      contactPerson: document.getElementById('cust-person')?.value || '',
      phone: document.getElementById('cust-phone')?.value || '',
      email: document.getElementById('cust-email')?.value || '',
      address: document.getElementById('cust-address')?.value || ''
    };

    calculateTotals();
  }

  // Update Live Preview Canvas
  async function updatePreview() {
    const previewContainer = document.getElementById('live-invoice-container');
    if (!previewContainer) return;

    if (!liveQrUrl) {
      // Generate QR text with bank info & invoice number
      const qrPayload = `RIUMA_PAYMENT:${currentInvoice.invoiceNumber}:${business.bankAccount}:${currentInvoice.totals?.grandTotal || 0}`;
      liveQrUrl = await generateQrDataUrl(qrPayload, 140);
    }

    previewContainer.innerHTML = renderInvoiceTemplate(
      currentInvoice,
      business,
      liveQrUrl,
      activeTemplate
    );
  }

  // Bind input listeners on form fields
  ['inv-num', 'inv-issue', 'inv-due', 'inv-status', 'inv-tax', 'inv-notes', 'cust-name', 'cust-person', 'cust-phone', 'cust-email', 'cust-address'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => {
      syncFormDataToState();
      updatePreview();
    });
    document.getElementById(id)?.addEventListener('change', () => {
      syncFormDataToState();
      updatePreview();
    });
  });

  // Back button
  document.getElementById('btn-builder-back')?.addEventListener('click', onCancel);

  // Form Submit (Save Invoice)
  document.getElementById('invoice-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    syncFormDataToState();

    if (!currentInvoice.customer.name.trim()) {
      alert('Nama pelanggan wajib diisi!');
      document.getElementById('cust-name')?.focus();
      return;
    }

    // Auto save customer if not already in store
    const existingCust = customers.find(c => c.name.toLowerCase() === currentInvoice.customer.name.toLowerCase());
    if (!existingCust && currentInvoice.customer.name.trim()) {
      store.saveCustomer({
        name: currentInvoice.customer.name,
        contactPerson: currentInvoice.customer.contactPerson,
        phone: currentInvoice.customer.phone,
        email: currentInvoice.customer.email,
        address: currentInvoice.customer.address
      });
    }

    currentInvoice.template = activeTemplate;
    store.saveInvoice(currentInvoice);

    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.6 }
    });

    onSaved(currentInvoice);
  });

  // Print Preview
  document.getElementById('btn-print-preview')?.addEventListener('click', () => {
    syncFormDataToState();
    window.print();
  });

  // WhatsApp Share
  document.getElementById('btn-wa-share')?.addEventListener('click', () => {
    syncFormDataToState();
    const phone = (currentInvoice.customer?.phone || '').replace(/[^0-9]/g, '');
    const message = encodeURIComponent(generateWhatsAppMessage(currentInvoice, business));
    const url = phone ? `https://wa.me/${phone.startsWith('0') ? '62' + phone.slice(1) : phone}?text=${message}` : `https://wa.me/?text=${message}`;
    window.open(url, '_blank');
  });

  // Initial render
  renderItemsEditorRows();
  calculateTotals();
  updatePreview();
}
