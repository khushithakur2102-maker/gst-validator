/**
 * HeroSection — landing hero with headline, subheadline, CTA buttons, and trust badges.
 * @param {{ onStartValidating: () => void, onUploadCSV: () => void }} props
 */
import React from 'react';
import { ArrowRight, Upload, Zap, UserX, FileSpreadsheet, Layers } from 'lucide-react';

const TRUST_BADGES = [
  { icon: Zap, label: 'Live GST Data' },
  { icon: UserX, label: 'No Login Needed' },
  { icon: FileSpreadsheet, label: 'Export to Excel' },
  { icon: Layers, label: 'Bulk Ready' },
];

export default function HeroSection({ onStartValidating, onUploadCSV }) {
  return (
    <section className="relative overflow-hidden py-16 sm:py-24 px-4" aria-label="Hero section">
      {/* Background gradient blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-emerald-500/3 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium mb-6 animate-fade-in">
          <Zap className="w-3.5 h-3.5" aria-hidden="true" />
          India's GST Compliance Tool
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-5 animate-fade-in">
          <span className="text-white">Validate GSTINs & HSN Codes</span>
          <br />
          <span className="bg-gradient-to-r from-emerald-400 to-emerald-300 bg-clip-text text-transparent">
            in Seconds
          </span>
        </h1>

        <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-8 leading-relaxed animate-fade-in">
          Bulk verify GST compliance data — live, accurate, export-ready.
          <span className="text-slate-300 font-medium"> No login required.</span>
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12 animate-slide-up">
          <button
            onClick={onStartValidating}
            className="group flex items-center gap-2 px-8 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-navy-900 font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 hover:scale-[1.02]"
            aria-label="Start validating GSTINs"
          >
            Start Validating
            <ArrowRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
          </button>
          <button
            onClick={onUploadCSV}
            className="flex items-center gap-2 px-8 py-3.5 border border-slate-600 hover:border-emerald-500/50 text-slate-300 hover:text-white font-medium rounded-xl transition-all duration-200 hover:bg-emerald-500/5"
            aria-label="Upload a CSV file"
          >
            <Upload className="w-5 h-5" aria-hidden="true" />
            Upload CSV
          </button>
        </div>

        {/* Trust Badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 animate-slide-up">
          {TRUST_BADGES.map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2 text-slate-500 text-sm">
              <Icon className="w-4 h-4 text-emerald-500/50" aria-hidden="true" />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
