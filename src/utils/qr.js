import QRCode from 'qrcode';

/**
 * Generate QR Code data URL asynchronously
 */
export async function generateQrDataUrl(text, size = 160) {
  if (!text) return '';
  try {
    return await QRCode.toDataURL(text, {
      width: size,
      margin: 1,
      color: {
        dark: '#1e293b',
        light: '#ffffff'
      }
    });
  } catch (err) {
    console.error('Error generating QR code:', err);
    return '';
  }
}
