/**
 * Settings Component
 * Manages Business Profile, Logo, Bank/QRIS payment details, default terms, and data backup.
 */

import { store } from '../store.js';

export function renderSettings(container, { onSaved }) {
  const business = store.getBusiness();
  const settings = store.getSettings();

  container.innerHTML = `
    <div class="settings-page">
      <div class="dashboard-header">
        <div>
          <h2 class="page-title">Pengaturan Profil & Sistem</h2>
          <p class="page-subtitle">Sesuaikan data identitas bisnis, rekening tujuan, dan QRIS agar tercetak otomatis di seluruh invoice.</p>
        </div>
      </div>

      <div class="settings-layout">
        <form id="settings-form" class="settings-form">
          <!-- 1. Identitas Bisnis -->
          <div class="card settings-card">
            <div class="settings-card-header">
              <div class="settings-card-icon">🏢</div>
              <div>
                <h3 class="card-title">Profil & Identitas Bisnis</h3>
                <p class="card-subtitle">Nama dan kontak ini akan menjadi kepala surat (header) pada invoice Anda.</p>
              </div>
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label class="form-label" for="set-biz-name">Nama Perusahaan / Bisnis *</label>
                <input type="text" id="set-biz-name" class="input" value="${business.name || ''}" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="set-biz-tagline">Slogan / Tagline Bisnis</label>
                <input type="text" id="set-biz-tagline" class="input" placeholder="Contoh: Digital Agency & Creative Studio" value="${business.tagline || ''}" />
              </div>
            </div>

            <div class="form-row-2" style="margin-top: 12px;">
              <div class="form-group">
                <label class="form-label" for="set-biz-phone">Nomor Telepon / WhatsApp</label>
                <input type="text" id="set-biz-phone" class="input" value="${business.phone || ''}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="set-biz-email">Email Bisnis</label>
                <input type="email" id="set-biz-email" class="input" value="${business.email || ''}" />
              </div>
            </div>

            <div class="form-group" style="margin-top: 12px;">
              <label class="form-label" for="set-biz-address">Alamat Bisnis / Kantor</label>
              <textarea id="set-biz-address" class="input input-textarea" rows="2">${business.address || ''}</textarea>
            </div>

            <div class="form-group" style="margin-top: 12px;">
              <label class="form-label">Logo Bisnis</label>
              <div class="logo-upload-box">
                <div class="logo-preview-area" id="logo-preview-area">
                  ${business.logoUrl ? `<img src="${business.logoUrl}" alt="Logo Preview" class="logo-preview-img" />` : '<div class="no-logo-placeholder">Belum Ada Logo</div>'}
                </div>
                <div class="logo-upload-controls">
                  <input type="file" id="logo-file-input" accept="image/*" class="file-input-hidden" />
                  <label for="logo-file-input" class="btn btn-secondary btn-sm">Pilih Gambar Logo</label>
                  ${business.logoUrl ? '<button type="button" class="btn btn-secondary btn-sm text-red" id="btn-remove-logo">Hapus Logo</button>' : ''}
                  <small class="text-muted">Format PNG/JPG transparan direkomendasikan (maks. 2MB).</small>
                </div>
              </div>
            </div>
          </div>

          <!-- 2. Pembayaran & QRIS -->
          <div class="card settings-card">
            <div class="settings-card-header">
              <div class="settings-card-icon">💳</div>
              <div>
                <h3 class="card-title">Instruksi Pembayaran & QRIS</h3>
                <p class="card-subtitle">Rincian rekening dan QRIS yang ditampilkan untuk kemudahan pembayaran pelanggan.</p>
              </div>
            </div>

            <div class="form-row-3">
              <div class="form-group">
                <label class="form-label" for="set-bank-name">Nama Bank / E-Wallet *</label>
                <input type="text" id="set-bank-name" class="input" placeholder="Contoh: BCA, Mandiri, BRI, SeaBank" value="${business.bankName || ''}" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="set-bank-account">Nomor Rekening *</label>
                <input type="text" id="set-bank-account" class="input font-mono" placeholder="882-019-3482" value="${business.bankAccount || ''}" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="set-bank-holder">Atas Nama (Rekening) *</label>
                <input type="text" id="set-bank-holder" class="input" placeholder="PT RIUMA KREATIF" value="${business.bankHolder || ''}" required />
              </div>
            </div>

            <div class="form-group" style="margin-top: 14px;">
              <label class="form-label">Gambar Barcode QRIS (Opsional)</label>
              <div class="qris-upload-box">
                <div class="qris-preview-area" id="qris-preview-area">
                  ${business.qrisImageUrl ? `<img src="${business.qrisImageUrl}" alt="QRIS" class="qris-preview-img" />` : '<div class="no-logo-placeholder">Auto Generate QR Code</div>'}
                </div>
                <div class="logo-upload-controls">
                  <input type="file" id="qris-file-input" accept="image/*" class="file-input-hidden" />
                  <label for="qris-file-input" class="btn btn-secondary btn-sm">Unggah Foto QRIS</label>
                  ${business.qrisImageUrl ? '<button type="button" class="btn btn-secondary btn-sm text-red" id="btn-remove-qris">Hapus Foto QRIS</button>' : ''}
                  <small class="text-muted">Jika tidak diunggah, sistem akan membuatkan QR Code dinamis otomatis dari invoice.</small>
                </div>
              </div>
            </div>
          </div>

          <!-- 3. Preferensi Default -->
          <div class="card settings-card">
            <div class="settings-card-header">
              <div class="settings-card-icon">⚙️</div>
              <div>
                <h3 class="card-title">Preferensi & Catatan Standar</h3>
                <p class="card-subtitle">Pengaturan bawaan saat membuat lembar invoice baru.</p>
              </div>
            </div>

            <div class="form-row-3">
              <div class="form-group">
                <label class="form-label" for="set-due-days">Batas Jatuh Tempo Bawaan (Hari)</label>
                <input type="number" id="set-due-days" class="input" min="1" max="90" value="${settings.defaultDueDays || 14}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="set-tax-rate">Tarif Pajak PPN Standar (%)</label>
                <input type="number" id="set-tax-rate" class="input" min="0" max="100" step="0.5" value="${settings.defaultTaxRate ?? 11}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="set-template">Desain Invoice Standar</label>
                <select id="set-template" class="input">
                  <option value="modern" ${settings.activeTemplate === 'modern' ? 'selected' : ''}>Modern Accent</option>
                  <option value="minimal" ${settings.activeTemplate === 'minimal' ? 'selected' : ''}>Minimalist Swiss</option>
                  <option value="professional" ${settings.activeTemplate === 'professional' ? 'selected' : ''}>Professional Corporate</option>
                </select>
              </div>
            </div>

            <div class="form-group" style="margin-top: 12px;">
              <label class="form-label" for="set-default-notes">Catatan & Syarat Ketentuan Bawaan</label>
              <textarea id="set-default-notes" class="input input-textarea" rows="3">${business.notesDefault || ''}</textarea>
            </div>
          </div>

          <!-- Submit Bar -->
          <div class="settings-actions-bar">
            <button type="submit" class="btn btn-primary btn-lg">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
              Simpan Perubahan Pengaturan
            </button>
          </div>
        </form>

        <!-- Data Backup & Reset Panel -->
        <div class="card settings-card" style="margin-top: 24px; border-color: rgba(239, 68, 68, 0.2);">
          <div class="settings-card-header">
            <div class="settings-card-icon" style="background: rgba(239,68,68,0.1); color: #ef4444;">💾</div>
            <div>
              <h3 class="card-title">Cadangan & Reset Data</h3>
              <p class="card-subtitle">Unduh cadangan data lokal (JSON) atau muat ulang data sampel demonstrasi.</p>
            </div>
          </div>
          <div class="backup-btn-row">
            <button class="btn btn-secondary btn-sm" id="btn-export-json">
              📥 Ekspor Cadangan Data (JSON)
            </button>
            <button class="btn btn-secondary btn-sm text-red" id="btn-reset-data">
              ⚠️ Reset ke Data Contoh Bawaan
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  let currentLogoUrl = business.logoUrl || '';
  let currentQrisUrl = business.qrisImageUrl || '';

  // File logo handler
  document.getElementById('logo-file-input')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      currentLogoUrl = evt.target.result;
      document.getElementById('logo-preview-area').innerHTML = `<img src="${currentLogoUrl}" alt="Logo" class="logo-preview-img" />`;
    };
    reader.readAsDataURL(file);
  });

  document.getElementById('btn-remove-logo')?.addEventListener('click', () => {
    currentLogoUrl = '';
    document.getElementById('logo-preview-area').innerHTML = '<div class="no-logo-placeholder">Belum Ada Logo</div>';
  });

  // QRIS image handler
  document.getElementById('qris-file-input')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      currentQrisUrl = evt.target.result;
      document.getElementById('qris-preview-area').innerHTML = `<img src="${currentQrisUrl}" alt="QRIS" class="qris-preview-img" />`;
    };
    reader.readAsDataURL(file);
  });

  document.getElementById('btn-remove-qris')?.addEventListener('click', () => {
    currentQrisUrl = '';
    document.getElementById('qris-preview-area').innerHTML = '<div class="no-logo-placeholder">Auto Generate QR Code</div>';
  });

  // Export JSON
  document.getElementById('btn-export-json')?.addEventListener('click', () => {
    const backupData = {
      business: store.getBusiness(),
      settings: store.getSettings(),
      customers: store.getCustomers(),
      invoices: store.getInvoices(),
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `riuma-invoice-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  // Reset sample data
  document.getElementById('btn-reset-data')?.addEventListener('click', () => {
    if (confirm('Kembalikan ke data contoh bawaan? Semua data saat ini akan diganti dengan data contoh.')) {
      localStorage.clear();
      store.init();
      alert('Data telah direset ke data contoh bawaan.');
      location.reload();
    }
  });

  // Form Submit
  document.getElementById('settings-form')?.addEventListener('submit', (e) => {
    e.preventDefault();

    const updatedBiz = {
      ...business,
      name: document.getElementById('set-biz-name').value.trim(),
      tagline: document.getElementById('set-biz-tagline').value.trim(),
      phone: document.getElementById('set-biz-phone').value.trim(),
      email: document.getElementById('set-biz-email').value.trim(),
      address: document.getElementById('set-biz-address').value.trim(),
      bankName: document.getElementById('set-bank-name').value.trim(),
      bankAccount: document.getElementById('set-bank-account').value.trim(),
      bankHolder: document.getElementById('set-bank-holder').value.trim(),
      notesDefault: document.getElementById('set-default-notes').value.trim(),
      logoUrl: currentLogoUrl,
      qrisImageUrl: currentQrisUrl
    };

    const updatedSettings = {
      ...settings,
      defaultDueDays: Number(document.getElementById('set-due-days').value) || 14,
      defaultTaxRate: Number(document.getElementById('set-tax-rate').value) || 0,
      activeTemplate: document.getElementById('set-template').value
    };

    store.saveBusiness(updatedBiz);
    store.saveSettings(updatedSettings);

    alert('Pengaturan profil bisnis dan preferensi berhasil disimpan!');
    if (onSaved) onSaved();
  });
}
