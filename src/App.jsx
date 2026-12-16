import React, { useState, useEffect } from 'react';
import {
  Phone,
  Star,
  ShieldCheck,
  Clock,
  CheckCircle2,
  MapPin,
  ArrowRight,
  Award,
  ChevronDown,
  ChevronUp,
  Sliders,
  Calendar,
  ThumbsUp,
  Building2,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { PRESETS } from './data/presets';
import { ACCENT_THEMES } from './data/themes';
import { STORAGE_KEY, getInitialState, buildClientShareUrl } from './utils/config';
import { ServiceIcon } from './components/ServiceIcon';
import { CustomizerBar } from './components/CustomizerBar';
import { QuoteAssistant } from './components/QuoteAssistant';

export default function App() {
  const [initial] = useState(getInitialState);
  const [config, setConfig] = useState(initial.config);
  const [isClientLink] = useState(initial.isClientLink);
  const [showPreviewBanner] = useState(initial.showPreviewBanner);
  const [clientViewMode, setClientViewMode] = useState(initial.isClientLink);
  const [copiedLink, setCopiedLink] = useState(false);

  const [heroForm, setHeroForm] = useState({
    name: '',
    phone: '',
    service: initial.config.services[0]?.title || '',
    notes: '',
  });
  const [heroSubmitted, setHeroSubmitted] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const [chatOpen, setChatOpen] = useState(false);
  const [quoteStep, setQuoteStep] = useState(0);
  const [quoteFlowData, setQuoteFlowData] = useState({
    serviceIndex: 0,
    scope: 'Standard / Medium',
    urgency: 'This Week',
    name: '',
    contact: '',
  });

  const theme = ACCENT_THEMES[config.accent] || ACCENT_THEMES.amber;

  useEffect(() => {
    document.title = `${config.businessName} | ${config.city}`;
  }, [config.businessName, config.city]);

  useEffect(() => {
    if (isClientLink) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota errors
    }
  }, [config, isClientLink]);

  useEffect(() => {
    setHeroForm((prev) => ({
      ...prev,
      service: config.services[0]?.title || 'General Estimate',
    }));
  }, [config.services]);

  const handleSelectPreset = (presetKey) => {
    const selected = PRESETS[presetKey];
    if (!selected) return;
    setConfig({ ...selected });
    setHeroSubmitted(false);
    setQuoteStep(0);
  };

  const handleUpdateField = (field, value) => {
    setConfig((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === 'city') {
        updated.tagline = `Top-Rated ${prev.niche} in ${value}`;
      }
      return updated;
    });
  };

  const handleCopyShareUrl = () => {
    const shareUrl = buildClientShareUrl(config);
    navigator.clipboard?.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleReset = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    const basePreset = PRESETS[config.id] || PRESETS.usRoofing;
    setConfig({ ...basePreset });
  };

  const handleOpenServiceQuote = (serviceIndex) => {
    setQuoteFlowData((prev) => ({ ...prev, serviceIndex }));
    setQuoteStep(2);
    setChatOpen(true);
  };

  const handleHeroSubmit = (e) => {
    e.preventDefault();
    if (!heroForm.name.trim() || !heroForm.phone.trim()) return;
    setHeroSubmitted(true);
  };

  const telHref = `tel:${config.phone.replace(/[^+\d]/g, '')}`;
  const whatsappPitchHref = `https://wa.me/919866584342?text=${encodeURIComponent(
    `Hi Kiran, I saw the live website preview you built for ${config.businessName} (${config.city}) and want to launch it on our domain.`
  )}`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 md:pb-0">
      {/* Studio Customizer Toolbar (hidden completely on client links) */}
      {!clientViewMode && (
        <CustomizerBar
          config={config}
          onSelectPreset={handleSelectPreset}
          onUpdateField={handleUpdateField}
          onCopyShareUrl={handleCopyShareUrl}
          onReset={handleReset}
          onHideBar={() => setClientViewMode(true)}
          copiedLink={copiedLink}
        />
      )}

      {/* Restore Customizer Pill (only when manually hidden in studio mode) */}
      {clientViewMode && !isClientLink && (
        <button
          type="button"
          onClick={() => setClientViewMode(false)}
          className="fixed bottom-20 md:bottom-6 left-4 z-40 inline-flex items-center gap-1.5 bg-slate-900/90 hover:bg-slate-900 text-white text-xs font-semibold px-3 py-2 rounded-full shadow-lg border border-slate-700 transition"
        >
          <Sliders className="w-3.5 h-3.5 text-amber-400" />
          <span>Edit Demo</span>
        </button>
      )}

      {/* Sticky Site Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`w-10 h-10 rounded-xl ${theme.primaryBg} text-white flex items-center justify-center shrink-0 shadow-sm`}>
              <Building2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-extrabold text-slate-900 text-sm sm:text-base truncate">
                {config.businessName}
              </p>
              <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
                <MapPin className="w-3 h-3 shrink-0" />
                <span>Serving {config.city}</span>
              </p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <a href="#services" className="hover:text-slate-900 transition">
              Services
            </a>
            <a href="#reviews" className="hover:text-slate-900 transition">
              Reviews
            </a>
            <a href="#faq" className="hover:text-slate-900 transition">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={telHref}
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-bold text-slate-800 hover:text-slate-950 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition"
            >
              <Phone className="w-4 h-4" />
              <span>{config.phone}</span>
            </a>
            <button
              type="button"
              onClick={() => {
                setQuoteStep(1);
                setChatOpen(true);
              }}
              className={`${theme.primaryBtn} text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl transition`}
            >
              Instant Quote
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className={`bg-gradient-to-br ${theme.gradientHero} text-white`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 backdrop-blur px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-100">
                <span className={`w-2 h-2 rounded-full ${theme.badgeDot}`} />
                <span>{config.badgeText}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12]">
                {config.tagline}
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                {config.subheadline}
              </p>

              {/* Review + Action Row */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <div className="flex items-center gap-2 bg-white/10 border border-white/15 rounded-xl px-4 py-2.5">
                  <div className="flex items-center text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  <span className="font-bold text-sm">{config.rating}</span>
                  <span className="text-xs text-slate-300">
                    ({config.reviewCount} verified Google reviews)
                  </span>
                </div>

                <a
                  href={telHref}
                  className="inline-flex items-center gap-2 bg-white text-slate-900 hover:bg-slate-100 font-bold text-sm px-5 py-3 rounded-xl transition shadow-lg"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call {config.phone}</span>
                </a>
              </div>

              {/* 4-Metric Trust Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/10">
                <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                  <p className="text-lg font-extrabold">{config.yearsExperience}</p>
                  <p className="text-xs text-slate-300">Local Experience</p>
                </div>
                <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                  <p className="text-lg font-extrabold">{config.jobsCompleted}</p>
                  <p className="text-xs text-slate-300">Jobs Completed</p>
                </div>
                <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                  <p className="text-lg font-extrabold">{config.responseTime}</p>
                  <p className="text-xs text-slate-300">Fast Dispatch</p>
                </div>
                <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                  <p className="text-lg font-extrabold">{config.warranty}</p>
                  <p className="text-xs text-slate-300">Backed Work</p>
                </div>
              </div>
            </div>

            {/* Right Quote Card */}
            <div className="lg:col-span-5">
              <div className="bg-white text-slate-900 rounded-2xl shadow-2xl p-6 sm:p-7 border border-slate-200">
                {heroSubmitted ? (
                  <div className="text-center py-6 space-y-4">
                    <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-extrabold text-slate-900">
                      Quote Request Received!
                    </h3>
                    <p className="text-sm text-slate-600">
                      Thanks <strong>{heroForm.name}</strong> — our {config.city} coordinator is reviewing your request for{' '}
                      <strong>{heroForm.service}</strong> and will reach out to <strong>{heroForm.phone}</strong> shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setHeroSubmitted(false);
                        setHeroForm((p) => ({ ...p, name: '', phone: '', notes: '' }));
                      }}
                      className="text-xs font-bold text-slate-500 hover:text-slate-800 underline"
                    >
                      Submit another inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleHeroSubmit} className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className={`inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${theme.softBg} ${theme.softText}`}>
                          Free, No-Obligation Estimate
                        </span>
                        <h2 className="text-xl font-extrabold mt-2">
                          Get a Fast Quote in {config.city.split(',')[0]}
                        </h2>
                      </div>
                      <Clock className={`w-5 h-5 shrink-0 ${theme.primaryText}`} />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Your Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Alex Morgan"
                        value={heroForm.name}
                        onChange={(e) => setHeroForm((p) => ({ ...p, name: e.target.value }))}
                        className={`w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${theme.ring}`}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder={config.currency === '£' ? '07700 900123' : '(555) 234-5678'}
                        value={heroForm.phone}
                        onChange={(e) => setHeroForm((p) => ({ ...p, phone: e.target.value }))}
                        className={`w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${theme.ring}`}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Service Needed
                      </label>
                      <select
                        value={heroForm.service}
                        onChange={(e) => setHeroForm((p) => ({ ...p, service: e.target.value }))}
                        className={`w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 ${theme.ring}`}
                      >
                        {config.services.map((s) => (
                          <option key={s.title} value={s.title}>
                            {s.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Brief Details (Optional)
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Tell us what you need done..."
                        value={heroForm.notes}
                        onChange={(e) => setHeroForm((p) => ({ ...p, notes: e.target.value }))}
                        className={`w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 ${theme.ring}`}
                      />
                    </div>

                    <button
                      type="submit"
                      className={`w-full ${theme.primaryBtn} py-3.5 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition`}
                    >
                      <span>Request Free Estimate</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <p className="text-[11px] text-center text-slate-500 flex items-center justify-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Zero spam • Upfront pricing before any work starts</span>
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-14 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className={`text-xs font-extrabold uppercase tracking-wider ${theme.primaryText}`}>
              The Local Difference
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Why {config.city.split(',')[0]} Homeowners Trust {config.businessName}
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {config.whyChoose.map((item, idx) => (
              <div
                key={item.title}
                className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5"
              >
                <div className={`w-10 h-10 rounded-xl ${theme.softBg} ${theme.primaryText} flex items-center justify-center font-extrabold text-sm`}>
                  {idx === 0 ? <Award className="w-5 h-5" /> : idx === 1 ? <ShieldCheck className="w-5 h-5" /> : <ThumbsUp className="w-5 h-5" />}
                </div>
                <h3 className="font-bold text-lg text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section id="services" className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className={`text-xs font-extrabold uppercase tracking-wider ${theme.primaryText}`}>
                Transparent Ballpark Pricing
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Our Core {config.niche} Services
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setQuoteStep(1);
                setChatOpen(true);
              }}
              className="inline-flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-slate-950"
            >
              <Sparkles className={`w-4 h-4 ${theme.primaryText}`} />
              <span>Use 3-Step Instant Quote Calculator</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {config.services.map((svc, idx) => {
              const isFree = Number(String(svc.priceFrom).replace(/[^0-9]/g, '')) === 0;
              return (
                <div
                  key={svc.title}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className={`w-11 h-11 rounded-xl ${theme.softBg} ${theme.primaryText} flex items-center justify-center shrink-0`}>
                        <ServiceIcon name={svc.icon} className="w-5 h-5" />
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold bg-slate-100 text-slate-700 px-3 py-1 rounded-full">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{svc.turnaround}</span>
                      </span>
                    </div>

                    <h3 className="text-lg font-extrabold text-slate-900">{svc.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{svc.description}</p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-wide font-semibold text-slate-400">
                        Typical Range
                      </p>
                      <p className="text-lg font-extrabold text-slate-900">
                        {isFree
                          ? 'FREE Inspection'
                          : `${config.currency}${svc.priceFrom} – ${config.currency}${svc.priceMax}`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenServiceQuote(idx)}
                      className={`${theme.primaryBtn} text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl inline-flex items-center gap-1.5 transition`}
                    >
                      <span>Request This Service</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Reviews & Service Areas */}
      <section id="reviews" className="py-16 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className={`text-xs font-extrabold uppercase tracking-wider ${theme.primaryText}`}>
                Verified Customer Feedback
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Rated {config.rating}★ Across {config.reviewCount}+ Local Clients
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 px-4 py-2.5 rounded-xl">
              <div className="flex text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-500" />
                ))}
              </div>
              <span className="text-sm font-bold text-amber-900">Top Local Choice</span>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {config.reviews.map((rev) => (
              <div
                key={rev.name}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">“{rev.text}”</p>
                </div>
                <div className="pt-3 border-t border-slate-200">
                  <p className="font-bold text-sm text-slate-900">{rev.name}</p>
                  <p className="text-xs text-slate-500">
                    {rev.neighborhood} • {rev.service}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Service Areas */}
          <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Local Dispatch Coverage
              </p>
              <h3 className="text-xl font-extrabold">
                Proudly Serving {config.city} &amp; Surrounding Neighborhoods
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {config.serviceAreas.map((area) => (
                <span
                  key={area}
                  className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 px-3 py-1.5 rounded-full text-xs font-semibold"
                >
                  <MapPin className="w-3 h-3 text-emerald-400" />
                  <span>{area}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-16 bg-slate-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className={`text-xs font-extrabold uppercase tracking-wider ${theme.primaryText}`}>
              Common Questions
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {config.faqs.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={item.q}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-slate-900"
                  >
                    <span>{item.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className={`bg-gradient-to-r ${theme.gradientHero} text-white py-14`}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <h2 className="text-2xl sm:text-3xl font-extrabold">
            Need {config.niche} in {config.city.split(',')[0]} Today?
          </h2>
          <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto">
            Get a clear, itemized quote in 60 seconds with zero obligation, or call our local desk directly.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setQuoteStep(1);
                setChatOpen(true);
              }}
              className={`${theme.primaryBtn} px-6 py-3.5 rounded-xl font-extrabold text-sm inline-flex items-center gap-2 transition`}
            >
              <span>Launch 3-Step Quote</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={telHref}
              className="bg-white text-slate-900 hover:bg-slate-100 px-6 py-3.5 rounded-xl font-extrabold text-sm inline-flex items-center gap-2 transition"
            >
              <Phone className="w-4 h-4" />
              <span>Call {config.phone}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Preview Attribution Ribbon (shown only when ?preview=1 is passed to prospect) */}
      {showPreviewBanner && (
        <div className="bg-slate-950 border-t border-slate-800 text-slate-200 px-4 py-3 text-xs">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
            <p>
              <span className="font-bold text-emerald-400">Custom Preview</span> crafted for{' '}
              <strong>{config.businessName}</strong> by <strong>Kiran Dev Studio</strong> • Go live on your domain in 48 hours ({config.currency === '£' ? '£400' : '$500'} flat, zero retainers)
            </p>
            <div className="flex items-center gap-3 shrink-0">
              <a
                href={whatsappPitchHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-1.5 rounded-lg transition"
              >
                <span>Claim This Site</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-8 border-t border-slate-900 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-semibold text-slate-300">
            © {new Date().getFullYear()} {config.businessName} • {config.city}
          </p>
          <p>
            {config.badgeText} • {config.phone}
          </p>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-white border-t border-slate-200 p-2.5 grid grid-cols-2 gap-2 shadow-lg">
        <a
          href={telHref}
          className="bg-slate-900 text-white font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-1.5"
        >
          <Phone className="w-4 h-4" />
          <span>Call Now</span>
        </a>
        <button
          type="button"
          onClick={() => {
            setQuoteStep(1);
            setChatOpen(true);
          }}
          className={`${theme.primaryBtn} font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-1.5`}
        >
          <span>30-Sec Quote</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Floating AI Instant Quote Assistant */}
      <QuoteAssistant
        config={config}
        theme={theme}
        chatOpen={chatOpen}
        setChatOpen={setChatOpen}
        quoteStep={quoteStep}
        setQuoteStep={setQuoteStep}
        quoteFlowData={quoteFlowData}
        setQuoteFlowData={setQuoteFlowData}
      />
    </div>
  );
}
