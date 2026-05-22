/**
 * Navbar — sticky top navigation bar.
 * Left: Shield icon + "GSTVerify Pro" brand.
 * Right: Tab buttons for GSTIN / HSN / Bulk Upload.
 * Includes dark mode toggle and shadow on scroll.
 * @param {{ activeTab: string, onTabChange: (tab: string) => void }} props
 */
import React, { useState, useEffect } from 'react';
import { Shield, FileText, Hash, Upload, Moon, Sun } from 'lucide-react';

const TABS = [
  { id: 'gstin', label: 'GSTIN', icon: FileText },
  { id: 'hsn', label: 'HSN', icon: Hash },
  { id: 'bulk', label: 'Bulk Upload', icon: Upload },
];

export default function Navbar({ activeTab, onTabChange }) {
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(true);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  return (
    <nav
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-navy-900/95 backdrop-blur-md shadow-lg shadow-black/20'
          : 'bg-navy-900/80 backdrop-blur-sm'
      }`}
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <div className="flex items-center gap-2.5 cursor-pointer group" onClick={() => onTabChange('gstin')}>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 group-hover:bg-emerald-500/20 transition-colors">
              <Shield className="w-6 h-6 text-emerald-400" aria-hidden="true" />
            </div>
            <span className="text-lg font-bold bg-gradient-to-r from-emerald-400 to-emerald-300 bg-clip-text text-transparent">
              GSTVerify Pro
            </span>
          </div>

          {/* Tabs */}
          <div className="hidden sm:flex items-center gap-1 bg-slate-800/50 rounded-xl p-1">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => onTabChange(id)}
                aria-label={`Switch to ${label} tab`}
                aria-selected={activeTab === id}
                role="tab"
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === id
                    ? 'bg-emerald-500/15 text-emerald-400 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>

          {/* Mobile tabs + dark mode toggle */}
          <div className="flex items-center gap-2">
            {/* Mobile tabs */}
            <div className="flex sm:hidden items-center gap-1">
              {TABS.map(({ id, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => onTabChange(id)}
                  aria-label={`Switch to ${id} tab`}
                  className={`p-2 rounded-lg transition ${
                    activeTab === id
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </button>
              ))}
            </div>

            <button
              onClick={() => setDark((d) => !d)}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition"
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Official Links */}
            <div className="hidden lg:flex items-center gap-4 ml-4 pl-4 border-l border-slate-800">
              <a 
                href="https://services.gst.gov.in/services/searchtp" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-slate-500 hover:text-emerald-400 transition"
              >
                Search GSTIN
              </a>
              <a 
                href="https://services.gst.gov.in/services/searchhsn" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-slate-500 hover:text-emerald-400 transition"
              >
                Search HSN
              </a>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
