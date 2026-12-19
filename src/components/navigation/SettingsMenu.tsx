import React, { useEffect, useRef, useState } from 'react';
import { Settings, History, Smartphone, X } from 'lucide-react';
import { GravityConstant } from '../../types';
import { useLanguage } from '../../i18n/LanguageContext';
import { useRecentTools } from '../../context/RecentToolsContext';

interface SettingsMenuProps {
  gravity: GravityConstant;
  onGravityChange: (g: GravityConstant) => void;
  onOpenAndroid: () => void;
}

/**
 * Header gear menu: holds the less-used controls (g value, recently used, Android install)
 * so the header fits a 360px phone. Keyboard: Enter/Space opens, Esc closes and returns focus.
 */
export const SettingsMenu: React.FC<SettingsMenuProps> = ({ gravity, onGravityChange, onOpenAndroid }) => {
  const { t, isBangla, formatNumberLocalized } = useLanguage();
  const { toggleSidebar, recentTools } = useRecentTools();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = (returnFocus = true) => {
    setOpen(false);
    if (returnFocus) btnRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    document.addEventListener('keydown', onKey);
    // Move focus into the panel for keyboard users
    panelRef.current?.querySelector<HTMLElement>('button')?.focus();
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const label = isBangla ? 'সেটিংস' : 'Settings';

  return (
    <div className="relative" ref={wrapRef}>
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="ps-settings-panel"
        aria-label={label}
        title={label}
        className={`ps-focus w-9 h-9 flex items-center justify-center rounded-xl border transition cursor-pointer ${
          open
            ? 'ps-ring-brand text-cyan-300'
            : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800'
        }`}
      >
        <Settings className={`w-4 h-4 ${open ? 'rotate-45' : ''} transition-transform`} />
      </button>

      {open && (
        <div
          ref={panelRef}
          id="ps-settings-panel"
          role="dialog"
          aria-label={label}
          className="ps-pop ps-glass absolute right-0 top-full mt-2 w-[min(19rem,calc(100vw-1.5rem))] rounded-2xl p-3 z-[60] space-y-3"
        >
          <div className="flex items-center justify-between px-1">
            <span className="text-sm font-bold text-white">{label}</span>
            <button
              type="button"
              onClick={() => close()}
              aria-label={isBangla ? 'বন্ধ করুন' : 'Close'}
              className="ps-focus p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Gravity */}
          <div role="group" aria-label={t.gravityLabel} className="space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-400 px-1">
              {isBangla ? 'অভিকর্ষজ ত্বরণ' : 'Gravity'} (g, m/s²)
            </div>
            <div className="grid grid-cols-3 gap-1.5 bg-slate-950/60 border border-slate-800 rounded-xl p-1">
              {([9.8, 9.81, 10] as GravityConstant[]).map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => onGravityChange(val)}
                  aria-pressed={gravity === val}
                  className={`ps-focus py-1.5 rounded-lg font-mono text-xs transition cursor-pointer ${
                    gravity === val ? 'ps-brand-grad text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {formatNumberLocalized(val)}
                </button>
              ))}
            </div>
          </div>

          {/* Recently used */}
          <button
            type="button"
            onClick={() => {
              close(false);
              toggleSidebar();
            }}
            className="ps-focus w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-950/60 hover:bg-slate-800 border border-slate-800 text-left text-sm text-slate-200 cursor-pointer transition"
          >
            <History className="w-4 h-4 text-cyan-400 shrink-0" />
            <span className="flex-1">{isBangla ? 'সম্প্রতি ব্যবহৃত টুল' : 'Recently used tools'}</span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              {formatNumberLocalized(recentTools.length)}
            </span>
          </button>

          {/* Android / install */}
          <button
            type="button"
            onClick={() => {
              close(false);
              onOpenAndroid();
            }}
            className="ps-focus w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-950/60 hover:bg-slate-800 border border-slate-800 text-left text-sm text-slate-200 cursor-pointer transition"
          >
            <Smartphone className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="flex-1">{isBangla ? 'অ্যান্ড্রয়েড / অ্যাপ ইনস্টল' : 'Android / install app'}</span>
          </button>
        </div>
      )}
    </div>
  );
};
