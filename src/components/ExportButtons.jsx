/**
 * ExportButtons — CSV, Excel, PDF, and Copy Invalid List buttons.
 * All exports happen entirely client-side.
 * @param {{ results: object[], summary: object, type: 'gstin'|'hsn' }} props
 */
import React from 'react';
import { Download, FileSpreadsheet, Copy, FileText } from 'lucide-react';
import { exportToCSV, exportToExcel, copyToClipboard } from '../utils/exportUtils';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import toast from 'react-hot-toast';

export default function ExportButtons({ results = [], summary = {}, type = 'gstin' }) {
  if (!results || results.length === 0) return null;

  const prefix = type === 'hsn' ? 'HSN_Results' : 'GSTIN_Results';

  /**
   * Flatten results for export (remove nested objects).
   * @returns {object[]}
   */
  function flattenForExport() {
    return results.map((r) => {
      const flat = { ...r };
      delete flat.timestamp;
      return flat;
    });
  }

  function handleCSV() {
    exportToCSV(flattenForExport(), prefix);
    toast.success('CSV downloaded!');
  }

  function handleExcel() {
    exportToExcel(flattenForExport(), summary, prefix);
    toast.success('Excel downloaded!');
  }

  function handlePDF() {
    try {
      const doc = new jsPDF('l', 'mm', 'a4');
      const title = type === 'gstin' ? 'GSTIN Validation Report' : 'HSN Validation Report';
      
      doc.setFontSize(18);
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text(title, 14, 20);
      
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139); // slate-500
      doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 28);

      const tableData = results.map(r => 
        type === 'gstin' 
          ? [r.gstin, r.status, r.legalName || '-', r.state || '-', r.taxpayerType || '-']
          : [r.hsnCode, r.status, r.description || '-', r.gstRate || '-']
      );

      const headers = type === 'gstin'
        ? [['GSTIN', 'Status', 'Legal Name', 'State', 'Type']]
        : [['HSN Code', 'Status', 'Description', 'Rate']];

      doc.autoTable({
        startY: 35,
        head: headers,
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [16, 185, 129], textColor: 255, fontStyle: 'bold' }, // emerald-500
        styles: { fontSize: 8, font: 'helvetica' },
        columnStyles: { 0: { fontStyle: 'bold' } }
      });

      doc.save(`${prefix}_${Date.now()}.pdf`);
      toast.success('PDF report generated!');
    } catch (err) {
      console.error('PDF generation error:', err);
      toast.error('Failed to generate PDF');
    }
  }

  async function handleCopyInvalid() {
    const invalids = results
      .filter((r) => {
        const s = r.status || '';
        return ['INVALID_FORMAT', 'CHECKSUM_ERROR', 'CANCELLED', 'SUSPENDED', 'INACTIVE', 'NOT_FOUND'].includes(s);
      })
      .map((r) => r.gstin || r.hsnCode || '');

    if (invalids.length === 0) {
      toast('No invalid entries to copy', { icon: 'ℹ️' });
      return;
    }

    const ok = await copyToClipboard(invalids);
    if (ok) {
      toast.success(`${invalids.length} invalid entries copied!`);
    } else {
      toast.error('Copy failed — try manually.');
    }
  }

  return (
    <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="Export options">
      <button
        onClick={handleCSV}
        className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-all duration-150"
      >
        <Download className="w-4 h-4" />
        Export CSV
      </button>
      <button
        onClick={handleExcel}
        className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-all duration-150"
      >
        <FileSpreadsheet className="w-4 h-4" />
        Export Excel
      </button>
      <button
        onClick={handlePDF}
        className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-all duration-150"
      >
        <FileText className="w-4 h-4" />
        PDF Report
      </button>
      <button
        onClick={handleCopyInvalid}
        className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-all duration-150"
      >
        <Copy className="w-4 h-4" />
        Copy Invalid
      </button>
    </div>
  );
}
