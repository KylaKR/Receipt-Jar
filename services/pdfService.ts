import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Jar } from '../types';

export const generateReimbursementReport = (jar: Jar) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;
  let currentY = 20;

  // --- Colors ---
  // Slate-900
  const colorDark = [15, 23, 42];
  // Slate-500
  const colorGray = [100, 116, 139];
  // Indigo-600
  const colorPrimary = [79, 70, 229];

  // --- Title Section ---
  doc.setFontSize(24);
  doc.setTextColor(colorDark[0], colorDark[1], colorDark[2]);
  doc.setFont("helvetica", "bold");
  doc.text("Reimbursement Report", margin, currentY);
  currentY += 10;

  doc.setFontSize(10);
  doc.setTextColor(colorGray[0], colorGray[1], colorGray[2]);
  doc.setFont("helvetica", "normal");
  doc.text(`Project Reference: ${jar.name}`, margin, currentY);
  doc.text(`Generated On: ${new Date().toLocaleDateString()}`, margin, currentY + 6);
  
  if (jar.description) {
      doc.text(`Description: ${jar.description}`, margin, currentY + 12);
      currentY += 20;
  } else {
      currentY += 12;
  }

  // --- Calculations ---
  const grandTotals: Record<string, number> = {};
  const categoryTotals: Record<string, Record<string, number>> = {};

  jar.receipts.forEach((r) => {
    const curr = r.currency || 'CNY';
    const cat = r.category || 'Uncategorized';

    // Aggregate Grand Totals
    grandTotals[curr] = (grandTotals[curr] || 0) + r.amount;

    // Aggregate Category Totals
    if (!categoryTotals[cat]) categoryTotals[cat] = {};
    categoryTotals[cat][curr] = (categoryTotals[cat][curr] || 0) + r.amount;
  });

  // --- Summary Section ---
  doc.setDrawColor(226, 232, 240); // Slate-200
  doc.line(margin, currentY, pageWidth - margin, currentY);
  currentY += 10;

  doc.setFontSize(14);
  doc.setTextColor(colorDark[0], colorDark[1], colorDark[2]);
  doc.setFont("helvetica", "bold");
  doc.text("Financial Summary", margin, currentY);
  currentY += 8;

  // 1. Grand Totals
  doc.setFontSize(11);
  doc.setTextColor(colorPrimary[0], colorPrimary[1], colorPrimary[2]); // Indigo accent
  doc.text("Total Expenditure:", margin, currentY);
  currentY += 6;
  
  doc.setFont("helvetica", "normal");
  doc.setTextColor(colorDark[0], colorDark[1], colorDark[2]);
  doc.setFontSize(10);
  if (Object.keys(grandTotals).length === 0) {
      doc.text("- 0.00", margin + 5, currentY);
      currentY += 6;
  } else {
      Object.entries(grandTotals).forEach(([curr, amount]) => {
        doc.text(`• ${amount.toFixed(2)} ${curr}`, margin + 5, currentY);
        currentY += 5;
      });
  }
  currentY += 4;

  // 2. Category Breakdown
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(colorPrimary[0], colorPrimary[1], colorPrimary[2]);
  doc.text("Category Breakdown:", margin, currentY);
  currentY += 6;

  doc.setFont("helvetica", "normal");
  doc.setTextColor(colorDark[0], colorDark[1], colorDark[2]);
  doc.setFontSize(10);
  
  if (Object.keys(categoryTotals).length === 0) {
      doc.text("- No categories found", margin + 5, currentY);
      currentY += 6;
  } else {
      Object.entries(categoryTotals).forEach(([cat, totals]) => {
        const totalStr = Object.entries(totals)
          .map(([c, a]) => `${a.toFixed(2)} ${c}`)
          .join(', ');
        doc.text(`• ${cat}: ${totalStr}`, margin + 5, currentY);
        currentY += 5;
      });
  }
  
  currentY += 10;

  // --- Receipt Table ---
  const tableBody = jar.receipts.map(r => [
    r.date,
    r.category, // Used as the main identifier
    `${r.amount.toFixed(2)} ${r.currency}`
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [['Date', 'Category', 'Amount']],
    body: tableBody,
    theme: 'grid',
    headStyles: { 
        fillColor: [79, 70, 229], // Indigo-600
        textColor: 255,
        fontStyle: 'bold'
    },
    styles: { 
        fontSize: 10, 
        cellPadding: 4,
        textColor: [51, 65, 85] // Slate-700
    },
    alternateRowStyles: {
        fillColor: [248, 250, 252] // Slate-50
    },
    columnStyles: {
        2: { fontStyle: 'bold', halign: 'right' }
    }
  });

  let finalY = (doc as any).lastAutoTable.finalY + 20;

  // --- Image Attachments Section ---
  doc.addPage();
  currentY = 20;
  doc.setFontSize(16);
  doc.setTextColor(colorDark[0], colorDark[1], colorDark[2]);
  doc.setFont("helvetica", "bold");
  doc.text("Receipt Proofs", margin, currentY);
  currentY += 15;

  const maxImgHeight = 100;
  const maxImgWidth = pageWidth - (margin * 2);

  jar.receipts.forEach((receipt, index) => {
    // Check if we need a new page
    if (currentY + maxImgHeight + 30 > doc.internal.pageSize.getHeight()) {
      doc.addPage();
      currentY = 20;
    }

    // Divider
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, currentY, pageWidth - margin, currentY);
    currentY += 10;

    doc.setFontSize(12);
    doc.setTextColor(colorPrimary[0], colorPrimary[1], colorPrimary[2]);
    doc.setFont("helvetica", "bold");
    doc.text(`#${index + 1} - ${receipt.category}`, margin, currentY);
    
    doc.setFontSize(10);
    doc.setTextColor(colorGray[0], colorGray[1], colorGray[2]);
    doc.setFont("helvetica", "normal");
    doc.text(`${receipt.date} | ${receipt.amount.toFixed(2)} ${receipt.currency}`, margin, currentY + 6);

    currentY += 12;
    
    try {
        // Add Image
        doc.addImage(receipt.imageUrl, 'JPEG', margin, currentY, maxImgWidth, maxImgHeight, undefined, 'FAST');
        currentY += maxImgHeight + 10;
    } catch (e) {
        doc.setTextColor(220, 38, 38); // Red
        doc.text("Error loading image source.", margin, currentY + 10);
        currentY += 30;
    }
  });

  // Save
  doc.save(`${jar.name.replace(/\s+/g, '_')}_Report.pdf`);
};