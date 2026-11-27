import { jsPDF } from 'jspdf';
import type { Quotation, SiteSettings } from '../types/furniture';

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function downloadQuotationPdf(quotation: Quotation, settings: SiteSettings): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 44;
  let y = 48;

  // Header Band
  doc.setFillColor(37, 37, 34); // Charcoal #252522
  doc.rect(0, 0, pageWidth, 96, 'F');

  doc.setTextColor(244, 240, 232); // Cream #F4F0E8
  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  doc.text(settings.businessName || 'Furniture Vibe', margin, 44);

  doc.setTextColor(197, 167, 125); // Beige #C5A77D
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(settings.tagline || 'Design • Craft • Quality', margin, 64);

  doc.setTextColor(244, 240, 232);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('OFFICIAL QUOTATION', pageWidth - margin, 42, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Quote No: ${quotation.quotationNumber}`, pageWidth - margin, 58, { align: 'right' });
  doc.text(`Date: ${new Date(quotation.createdAt).toLocaleDateString('en-IN')}`, pageWidth - margin, 73, { align: 'right' });

  y = 124;

  // Customer & Business Info Two Columns
  doc.setTextColor(37, 37, 34);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('PREPARED FOR:', margin, y);
  doc.text('PREPARED BY:', pageWidth / 2 + 12, y);

  y += 16;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(quotation.customerName, margin, y);
  doc.text(settings.businessName || 'Furniture Vibe', pageWidth / 2 + 12, y);

  y += 14;
  doc.text(`Mobile: ${quotation.customerMobile}`, margin, y);
  doc.text(`Phone: ${settings.phone}`, pageWidth / 2 + 12, y);

  y += 14;
  if (quotation.customerCity) {
    doc.text(`City: ${quotation.customerCity}`, margin, y);
  }
  const addressLines = doc.splitTextToSize(settings.address, pageWidth / 2 - margin - 20);
  doc.text(addressLines, pageWidth / 2 + 12, y);

  if (quotation.customerAddress) {
    y += 14;
    const custAddr = doc.splitTextToSize(`Address: ${quotation.customerAddress}`, pageWidth / 2 - margin - 20);
    doc.text(custAddr, margin, y);
  }

  y += Math.max(addressLines.length * 12, 24) + 18;

  // Divider
  doc.setDrawColor(197, 167, 125);
  doc.setLineWidth(1);
  doc.line(margin, y, pageWidth - margin, y);
  y += 22;

  // Specification Table Header
  doc.setFillColor(244, 240, 232);
  doc.rect(margin, y - 14, pageWidth - margin * 2, 24, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(37, 37, 34);
  doc.text('ITEM & SPECIFICATION', margin + 8, y + 2);
  doc.text('QTY / UNIT', margin + 275, y + 2);
  doc.text('RATE (INR)', margin + 355, y + 2);
  doc.text('AMOUNT (INR)', pageWidth - margin - 8, y + 2, { align: 'right' });

  y += 26;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);

  const descLines = doc.splitTextToSize(
    `${quotation.furnitureDescription}\nMeasurements: ${quotation.measurements}\nMaterial: ${quotation.material}`,
    255
  );
  doc.text(descLines, margin + 8, y);
  doc.text(`${quotation.quantity} ${quotation.unitLabel}`, margin + 275, y);
  doc.text(`Rs. ${quotation.rateInr.toLocaleString('en-IN')}`, margin + 355, y);
  const baseTotal = quotation.quantity * quotation.rateInr;
  doc.text(`Rs. ${baseTotal.toLocaleString('en-IN')}`, pageWidth - margin - 8, y, { align: 'right' });

  y += descLines.length * 13 + 16;

  if (quotation.additionalChargesInr > 0) {
    doc.setDrawColor(230, 224, 212);
    doc.line(margin, y - 8, pageWidth - margin, y - 8);
    doc.text(quotation.additionalChargesLabel || 'Additional Charges / Installation', margin + 8, y + 6);
    doc.text(`Rs. ${quotation.additionalChargesInr.toLocaleString('en-IN')}`, pageWidth - margin - 8, y + 6, {
      align: 'right',
    });
    y += 24;
  }

  // Total Box
  doc.setFillColor(37, 37, 34);
  doc.rect(pageWidth - margin - 230, y, 230, 32, 'F');
  doc.setTextColor(244, 240, 232);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('ESTIMATED TOTAL:', pageWidth - margin - 218, y + 20);
  doc.setTextColor(197, 167, 125);
  doc.text(`Rs. ${quotation.totalAmountInr.toLocaleString('en-IN')}`, pageWidth - margin - 12, y + 20, {
    align: 'right',
  });

  y += 54;

  // Validity & Terms
  doc.setTextColor(37, 37, 34);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`Quotation Validity: ${quotation.validityDays} Days from Issue Date`, margin, y);
  y += 18;

  doc.text('Terms & Conditions:', margin, y);
  y += 14;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 74);
  const termsLines = doc.splitTextToSize(quotation.termsText, pageWidth - margin * 2);
  doc.text(termsLines, margin, y);

  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 36;
  doc.setDrawColor(215, 207, 194);
  doc.line(margin, footerY - 12, pageWidth - margin, footerY - 12);
  doc.setFontSize(8.5);
  doc.setTextColor(118, 86, 59);
  doc.text(
    `${settings.businessName || 'Furniture Vibe'} · ${settings.serviceAreas || 'Aligarh, Uttar Pradesh'} · ${settings.email}`,
    pageWidth / 2,
    footerY,
    { align: 'center' }
  );

  doc.save(`${quotation.quotationNumber}_${quotation.customerName.replace(/\s+/g, '_')}.pdf`);
}

export function buildQuotationWhatsAppShareUrl(quotation: Quotation, settings: SiteSettings): string {
  const cleanDigits = (quotation.customerMobile || '').replace(/\D/g, '');
  const phone = cleanDigits.length === 10 ? `91${cleanDigits}` : cleanDigits;
  const text = encodeURIComponent(
    `Hello ${quotation.customerName},\n\nHere is your quotation from *${settings.businessName || 'Furniture Vibe'}*:\n` +
      `Quotation No: ${quotation.quotationNumber}\n` +
      `Item: ${quotation.furnitureDescription}\n` +
      `Measurements: ${quotation.measurements}\n` +
      `Material: ${quotation.material}\n` +
      `Qty: ${quotation.quantity} ${quotation.unitLabel} @ ₹${quotation.rateInr.toLocaleString('en-IN')}\n` +
      `Additional Charges: ₹${quotation.additionalChargesInr.toLocaleString('en-IN')}\n` +
      `*Total Estimated Amount: ₹${quotation.totalAmountInr.toLocaleString('en-IN')}*\n` +
      `Validity: ${quotation.validityDays} days\n\n` +
      `Thank you,\n${settings.businessName || 'Furniture Vibe'}`
  );
  return phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
}
