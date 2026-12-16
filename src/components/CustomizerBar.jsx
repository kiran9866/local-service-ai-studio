import React from 'react';
import { Sliders, Share2, Check, RotateCcw, EyeOff } from 'lucide-react';
import { PRESETS } from '../data/presets';
import { ACCENT_THEMES } from '../data/themes';

export function CustomizerBar({
  config,
  onSelectPreset,
  onUpdateField,
  onCopyShareUrl,
  onReset,
  onHideBar,
  copiedLink,
}) {
  return (
    <div className="bg-slate-900 border-b border-slate-800 text-slate-100 text-xs">
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 font-semibold text-amber-400">
          <Sliders className="w-4 h-4" />
          <span>60-Sec Prospect Customizer</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[260px]">
          <select
            aria-label="Select business preset"
            value={config.id}
            onChange={(e) => onSelectPreset(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100 font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            {Object.values(PRESETS).map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>

          <input
            type="text"
            aria-label="Business Name"
            value={config.businessName}
            onChange={(e) => onUpdateField('businessName', e.target.value)}
            placeholder="Business Name"
            className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100 w-48 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />

          <input
            type="text"
            aria-label="City"
            value={config.city}
            onChange={(e) => onUpdateField('city', e.target.value)}
            placeholder="City (e.g., Leeds, UK)"
            className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100 w-36 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />

          <input
            type="text"
            aria-label="Phone"
            value={config.phone}
            onChange={(e) => onUpdateField('phone', e.target.value)}
            placeholder="Phone"
            className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100 w-32 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />

          <div className="flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1">
            <span className="text-slate-400">★</span>
            <input
              type="text"
              aria-label="Rating"
              value={config.rating}
              onChange={(e) => onUpdateField('rating', e.target.value)}
              className="bg-transparent w-8 text-center text-slate-100 focus:outline-none"
            />
            <span className="text-slate-600">/</span>
            <input
              type="text"
              aria-label="Review Count"
              value={config.reviewCount}
              onChange={(e) => onUpdateField('reviewCount', e.target.value)}
              className="bg-transparent w-10 text-center text-slate-100 focus:outline-none"
            />
          </div>

          <div className="flex items-center bg-slate-800 border border-slate-700 rounded-lg p-0.5">
            {['$', '£'].map((cur) => (
              <button
                key={cur}
                type="button"
                onClick={() => onUpdateField('currency', cur)}
                className={`px-2 py-1 rounded-md font-bold transition ${
                  config.currency === cur
                    ? 'bg-slate-100 text-slate-900'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {cur}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1">
            {Object.values(ACCENT_THEMES).map((t) => (
              <button
                key={t.id}
                type="button"
                title={t.name}
                onClick={() => onUpdateField('accent', t.id)}
                className={`w-4 h-4 rounded-full ${t.swatch} transition ${
                  config.accent === t.id ? 'ring-2 ring-white ring-offset-1 ring-offset-slate-900 scale-110' : 'opacity-70 hover:opacity-100'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCopyShareUrl}
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-3 py-1.5 rounded-lg transition"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copiedLink ? 'Copied Client Link!' : 'Copy Client Link'}</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            title="Reset to preset defaults"
            className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1.5 rounded-lg border border-slate-700 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={onHideBar}
            className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1.5 rounded-lg border border-slate-700 transition"
          >
            <EyeOff className="w-3.5 h-3.5" />
            <span>Client View</span>
          </button>
        </div>
      </div>
    </div>
  );
}
