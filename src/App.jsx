/**
 * App — main single-page application shell.
 * Manages active tab, validation state, streaming results, and API calls.
 * Sections: Navbar → Hero → Validation Panel (tabbed) → How It Works → Footer
 */
import React, { useState, useCallback, useRef } from 'react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import { Upload as UploadIcon, ClipboardList, ArrowRight, Shield } from 'lucide-react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ManualEntryPanel from './components/ManualEntryPanel';
import UploadPanel from './components/UploadPanel';
import ResultsTable from './components/ResultsTable';
import SummaryCards from './components/SummaryCards';
import ExportButtons from './components/ExportButtons';
import LoadingBar from './components/LoadingBar';
import SearchFilterBar from './components/SearchFilterBar';

const API_BASE = '/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('gstin');
  const [showHero, setShowHero] = useState(true);

  // GSTIN state
  const [gstinResults, setGstinResults] = useState([]);
  const [gstinSummary, setGstinSummary] = useState({});
  const [gstinLoading, setGstinLoading] = useState(false);
  const [gstinProgress, setGstinProgress] = useState({ current: 0, total: 0 });
  const [gstinSearch, setGstinSearch] = useState('');
  const [gstinFilter, setGstinFilter] = useState('ALL');

  // HSN state
  const [hsnResults, setHsnResults] = useState([]);
  const [hsnSummary, setHsnSummary] = useState({});
  const [hsnLoading, setHsnLoading] = useState(false);
  const [hsnProgress, setHsnProgress] = useState({ current: 0, total: 0 });
  const [hsnSearch, setHsnSearch] = useState('');
  const [hsnFilter, setHsnFilter] = useState('ALL');

  // Bulk state
  const [bulkProcessing, setBulkProcessing] = useState(false);

  const resultsRef = useRef(null);

  /** Scroll to results section */
  function scrollToResults() {
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /** Navigate and hide hero when starting validation */
  function handleTabChange(tab) {
    setActiveTab(tab);
    if (tab !== 'gstin' || gstinResults.length > 0 || hsnResults.length > 0) {
      setShowHero(false);
    }
  }

  function handleStartValidating() {
    setShowHero(false);
    setActiveTab('gstin');
  }

  function handleUploadCSV() {
    setShowHero(false);
    setActiveTab('bulk');
  }

  /**
   * Validate GSTINs via backend API with chunked processing for streaming feel.
   * @param {string[]} items
   */
  const validateGstins = useCallback(async (items) => {
    const startTime = Date.now();
    setGstinLoading(true);
    setGstinResults([]);
    setGstinSummary({});
    setShowHero(false);

    const CHUNK_SIZE = 20;
    const chunks = [];
    for (let i = 0; i < items.length; i += CHUNK_SIZE) {
      chunks.push(items.slice(i, i + CHUNK_SIZE));
    }

    const allResults = [];
    setGstinProgress({ current: 0, total: items.length });

    for (const chunk of chunks) {
      try {
        const { data } = await axios.post(`${API_BASE}/validate-gstin`, { gstins: chunk });
        if (data.results) {
          allResults.push(...data.results);
          setGstinResults([...allResults]);
        }
      } catch (err) {
        console.error('GSTIN validation error:', err);
        // Provide inline error results for this chunk
        const errorResults = chunk.map((g) => ({
          gstin: g,
          status: 'NOT_FOUND',
          legalName: '',
          tradeName: '',
          taxpayerType: '',
          state: '',
          registrationDate: '',
          address: '',
          jurisdiction: '',
          source: 'NONE',
          error: err.response?.data?.message || 'Network error',
          timestamp: new Date().toISOString(),
        }));
        allResults.push(...errorResults);
        setGstinResults([...allResults]);
      }
      setGstinProgress({ current: allResults.length, total: items.length });
      // Small delay between chunks for streaming feel
      if (chunks.indexOf(chunk) < chunks.length - 1) {
        await new Promise((r) => setTimeout(r, 100));
      }
    }

    // Compute final summary
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    const summary = {
      total: allResults.length,
      active: allResults.filter((r) => r.status === 'ACTIVE').length,
      not_found: allResults.filter((r) => r.status === 'NOT_FOUND').length,
      invalid: allResults.filter((r) =>
        ['INVALID_FORMAT', 'CHECKSUM_ERROR', 'SUSPENDED', 'INACTIVE'].includes(r.status)
      ).length,
      cancelled: allResults.filter((r) => r.status === 'CANCELLED').length,
      errors: allResults.filter((r) => r.status === 'SERVER_ERROR').length,
      processingTime: `${elapsed}s`,
    };
    setGstinSummary(summary);
    setGstinLoading(false);
    scrollToResults();
    toast.success(`Validated ${allResults.length} GSTINs`);
  }, []);

  /**
   * Validate HSN codes via backend API.
   * @param {string[]} items
   */
  const validateHsns = useCallback(async (items) => {
    setHsnLoading(true);
    setHsnResults([]);
    setHsnSummary({});
    setShowHero(false);

    const CHUNK_SIZE = 50;
    const chunks = [];
    for (let i = 0; i < items.length; i += CHUNK_SIZE) {
      chunks.push(items.slice(i, i + CHUNK_SIZE));
    }

    const allResults = [];
    setHsnProgress({ current: 0, total: items.length });

    for (const chunk of chunks) {
      try {
        const { data } = await axios.post(`${API_BASE}/validate-hsn`, { hsncodes: chunk });
        if (data.results) {
          allResults.push(...data.results);
          setHsnResults([...allResults]);
        }
      } catch (err) {
        console.error('HSN validation error:', err);
        const errorResults = chunk.map((c) => ({
          hsnCode: c,
          status: 'API_ERROR',
          description: '',
          gstRate: '',
          chapter: '',
          section: '',
          source: 'NONE',
          type: 'UNKNOWN',
          error: err.response?.data?.message || 'Network error',
          timestamp: new Date().toISOString(),
        }));
        allResults.push(...errorResults);
        setHsnResults([...allResults]);
      }
      setHsnProgress({ current: allResults.length, total: items.length });
    }

    const summary = {
      total: allResults.length,
      valid: allResults.filter((r) => r.status === 'VALID').length,
      invalid: allResults.filter((r) => r.status === 'FORMAT_ERROR').length,
      notFound: allResults.filter((r) => r.status === 'NOT_FOUND').length,
      errors: allResults.filter((r) => r.status === 'API_ERROR').length,
      processingTime: `~${Math.ceil(allResults.length * 0.35)}s`,
    };
    setHsnSummary(summary);
    setHsnLoading(false);
    scrollToResults();
    toast.success(`Validated ${allResults.length} HSN codes`);
  }, []);

  /**
   * Handle bulk file upload — runs both GSTIN and HSN validation.
   * @param {{ gstins: string[], hsncodes: string[] }} data
   */
  const handleBulkUpload = useCallback(async (data) => {
    setBulkProcessing(true);

    if (data.gstins.length > 0) {
      setActiveTab('gstin');
      await validateGstins(data.gstins);
    }

    if (data.hsncodes.length > 0) {
      setActiveTab('hsn');
      await validateHsns(data.hsncodes);
    }

    setBulkProcessing(false);
    if (data.gstins.length > 0) setActiveTab('gstin');
  }, [validateGstins, validateHsns]);

  /**
   * Re-validate a single GSTIN entry.
   * @param {object} item
   */
  async function handleRevalidateGstin(item) {
    try {
      const { data } = await axios.post(`${API_BASE}/validate-gstin`, { gstins: [item.gstin] });
      if (data.results && data.results[0]) {
        setGstinResults((prev) =>
          prev.map((r) => (r.gstin === item.gstin ? data.results[0] : r))
        );
        toast.success(`Re-validated ${item.gstin}`);
      }
    } catch (err) {
      toast.error('Re-validation failed');
    }
  }

  /**
   * Re-validate a single HSN entry.
   * @param {object} item
   */
  async function handleRevalidateHsn(item) {
    try {
      const { data } = await axios.post(`${API_BASE}/validate-hsn`, { hsncodes: [item.hsnCode] });
      if (data.results && data.results[0]) {
        setHsnResults((prev) =>
          prev.map((r) => (r.hsnCode === item.hsnCode ? data.results[0] : r))
        );
        toast.success(`Re-validated ${item.hsnCode}`);
      }
    } catch (err) {
      toast.error('Re-validation failed');
    }
  }

  return (
    <div className="min-h-screen bg-navy-900 text-white">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1e293b',
            color: '#e2e8f0',
            border: '1px solid rgba(255,255,255,0.06)',
            fontSize: '14px',
          },
        }}
      />

      <Navbar activeTab={activeTab} onTabChange={handleTabChange} />

      {showHero && (
        <HeroSection onStartValidating={handleStartValidating} onUploadCSV={handleUploadCSV} />
      )}

      {/* ─── Main Validation Panel ─────────────────────────── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab content */}
        {activeTab === 'gstin' && (
          <section className="animate-fade-in" aria-label="GSTIN validation panel">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
              {/* Left: Input */}
              <div className="lg:col-span-2">
                <div className="glass-card rounded-2xl p-6 gradient-border">
                  <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <ClipboardList className="w-5 h-5 text-emerald-400" aria-hidden="true" />
                    GSTIN Validator
                  </h2>
                  <ManualEntryPanel
                    type="gstin"
                    onValidate={validateGstins}
                    isValidating={gstinLoading}
                  />
                </div>
              </div>

              {/* Right: Results */}
              <div className="lg:col-span-3" ref={resultsRef}>
                <LoadingBar
                  current={gstinProgress.current}
                  total={gstinProgress.total}
                  visible={gstinLoading}
                />
                <SummaryCards summary={gstinSummary} type="gstin" />
                
                {gstinResults.length > 0 && (
                  <SearchFilterBar
                    searchQuery={gstinSearch}
                    onSearchChange={setGstinSearch}
                    activeFilter={gstinFilter}
                    onFilterChange={setGstinFilter}
                  />
                )}

                <ExportButtons 
                  results={gstinResults.filter(r => {
                    const matchesSearch = (r.gstin || '').toLowerCase().includes(gstinSearch.toLowerCase()) || 
                                         (r.legalName || '').toLowerCase().includes(gstinSearch.toLowerCase());
                    const matchesFilter = gstinFilter === 'ALL' || r.status === gstinFilter;
                    return matchesSearch && matchesFilter;
                  })} 
                  summary={gstinSummary} 
                  type="gstin" 
                />
                <ResultsTable
                  results={gstinResults.filter(r => {
                    const matchesSearch = (r.gstin || '').toLowerCase().includes(gstinSearch.toLowerCase()) || 
                                         (r.legalName || '').toLowerCase().includes(gstinSearch.toLowerCase());
                    const matchesFilter = gstinFilter === 'ALL' || r.status === gstinFilter;
                    return matchesSearch && matchesFilter;
                  })}
                  type="gstin"
                  onRevalidate={handleRevalidateGstin}
                />
              </div>
            </div>
          </section>
        )}

        {activeTab === 'hsn' && (
          <section className="animate-fade-in" aria-label="HSN validation panel">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
              <div className="lg:col-span-2">
                <div className="glass-card rounded-2xl p-6 gradient-border">
                  <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <ClipboardList className="w-5 h-5 text-emerald-400" aria-hidden="true" />
                    HSN / SAC Validator
                  </h2>
                  <ManualEntryPanel
                    type="hsn"
                    onValidate={validateHsns}
                    isValidating={hsnLoading}
                  />
                </div>
              </div>

              <div className="lg:col-span-3">
                <LoadingBar
                  current={hsnProgress.current}
                  total={hsnProgress.total}
                  visible={hsnLoading}
                />
                <SummaryCards summary={hsnSummary} type="hsn" />
                <ExportButtons results={hsnResults} summary={hsnSummary} type="hsn" />
                <ResultsTable
                  results={hsnResults}
                  type="hsn"
                  onRevalidate={handleRevalidateHsn}
                />
              </div>
            </div>
          </section>
        )}

        {activeTab === 'bulk' && (
          <section className="animate-fade-in max-w-2xl mx-auto" aria-label="Bulk upload panel">
            <div className="glass-card rounded-2xl p-6 gradient-border">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <UploadIcon className="w-5 h-5 text-emerald-400" aria-hidden="true" />
                Bulk Upload
              </h2>
              <UploadPanel onFileParsed={handleBulkUpload} isProcessing={bulkProcessing} />
            </div>

            {/* Show both result sets if bulk processed */}
            {(gstinResults.length > 0 || hsnResults.length > 0) && (
              <div className="mt-8 space-y-8">
                {gstinResults.length > 0 && (
                  <div>
                    <h3 className="text-md font-semibold text-slate-300 mb-3">GSTIN Results</h3>
                    <SummaryCards summary={gstinSummary} type="gstin" />
                    <ExportButtons results={gstinResults} summary={gstinSummary} type="gstin" />
                    <ResultsTable results={gstinResults} type="gstin" onRevalidate={handleRevalidateGstin} />
                  </div>
                )}
                {hsnResults.length > 0 && (
                  <div>
                    <h3 className="text-md font-semibold text-slate-300 mb-3">HSN Results</h3>
                    <SummaryCards summary={hsnSummary} type="hsn" />
                    <ExportButtons results={hsnResults} summary={hsnSummary} type="hsn" />
                    <ResultsTable results={hsnResults} type="hsn" onRevalidate={handleRevalidateHsn} />
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </main>

      {/* ─── How It Works ─────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-4 py-16" aria-label="How it works">
        <h2 className="text-2xl font-bold text-center text-white mb-10">How It Works</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            {
              step: '1',
              title: 'Upload or Paste',
              desc: 'Paste GSTINs/HSN codes or upload a CSV file with your data.',
              icon: '📋',
            },
            {
              step: '2',
              title: 'Live Validation',
              desc: 'We verify each entry against live GST APIs in real-time.',
              icon: '⚡',
            },
            {
              step: '3',
              title: 'Export Report',
              desc: 'Download results as CSV or Excel. Copy invalid entries instantly.',
              icon: '📊',
            },
          ].map(({ step, title, desc, icon }) => (
            <div
              key={step}
              className="glass-card rounded-2xl p-6 text-center hover:border-emerald-500/20 transition-all duration-300 group"
            >
              <div className="text-4xl mb-4" aria-hidden="true">{icon}</div>
              <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 text-sm font-bold mb-3">
                {step}
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
        {/* Connector arrows (desktop only) */}
        <div className="hidden sm:flex justify-center items-center gap-40 -mt-[160px] mb-[100px] pointer-events-none" aria-hidden="true">
          <ArrowRight className="w-6 h-6 text-emerald-500/30" />
          <ArrowRight className="w-6 h-6 text-emerald-500/30" />
        </div>
      </section>

      {/* ─── Footer ───────────────────────────────────────── */}
      <footer className="border-t border-slate-800/50 py-8 px-4" role="contentinfo">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-500 text-sm">
            <Shield className="w-4 h-4 text-emerald-500/50" aria-hidden="true" />
            GSTVerify Pro | Built for Indian GST Compliance
          </div>
          <div className="flex items-center gap-6 text-sm text-slate-600">
            <a href="https://github.com/search?q=GST+Verification+India" target="_blank" rel="noopener noreferrer" className="hover:text-slate-400 transition" aria-label="GitHub repository">GitHub</a>
            <a href="https://developer.gst.gov.in/api-details/" target="_blank" rel="noopener noreferrer" className="hover:text-slate-400 transition" aria-label="API documentation">API Docs</a>
            <a href="https://www.gst.gov.in/help/helpandtaxpayer" target="_blank" rel="noopener noreferrer" className="hover:text-slate-400 transition" aria-label="Support & Help">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
