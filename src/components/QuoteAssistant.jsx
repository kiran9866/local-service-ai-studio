import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  X,
  Send,
  Sparkles,
  Calculator,
  CheckCircle2,
  ArrowRight,
  Loader2,
  Phone,
  ChevronLeft,
} from 'lucide-react';

const SCOPE_MULTIPLIERS = {
  'Small / Quick Fix': { low: 0.85, high: 0.95 },
  'Standard / Medium': { low: 1, high: 1 },
  'Large / Full Project': { low: 1.25, high: 1.45 },
};

function parseNum(str) {
  const n = Number(String(str || '0').replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

function formatNum(num) {
  return Math.round(num).toLocaleString();
}

function buildSmartLocalReply(userMessage, siteConfig) {
  const lower = userMessage.toLowerCase();
  const firstService = siteConfig.services[0];
  const secondService = siteConfig.services[1] || firstService;

  if (
    lower.includes('price') ||
    lower.includes('cost') ||
    lower.includes('much') ||
    lower.includes('quote') ||
    lower.includes('rate')
  ) {
    const startPrice =
      parseNum(firstService?.priceFrom) === 0
        ? 'FREE inspections'
        : `from ${siteConfig.currency}${firstService?.priceFrom || '85'}`;
    return `For ${siteConfig.niche.toLowerCase()} in ${siteConfig.city}, typical jobs start ${startPrice} (up to ${siteConfig.currency}${secondService?.priceMax || '1,200'} for major work). Tap "Start 3-Step Instant Quote" below for a personalized estimate in 20 seconds.`;
  }

  if (
    lower.includes('emergency') ||
    lower.includes('today') ||
    lower.includes('available') ||
    lower.includes('soon') ||
    lower.includes('fast') ||
    lower.includes('hour')
  ) {
    return `Yes — we currently have ${siteConfig.responseTime.toLowerCase()} availability across ${siteConfig.city}. Tap "Start 3-Step Instant Quote" to lock in priority callback, or call our local desk directly at ${siteConfig.phone}.`;
  }

  if (
    lower.includes('warranty') ||
    lower.includes('guarantee') ||
    lower.includes('insured') ||
    lower.includes('certified') ||
    lower.includes('license')
  ) {
    return `Every job by ${siteConfig.businessName} is fully licensed, insured, and backed by our ${siteConfig.warranty}. We also carry a ${siteConfig.rating}★ rating across ${siteConfig.reviewCount} local reviews.`;
  }

  if (lower.includes('area') || lower.includes('where') || lower.includes('cover') || lower.includes('near')) {
    return `We cover all of ${siteConfig.city} including ${siteConfig.serviceAreas.slice(0, 5).join(', ')}. Start the 3-step quote below and we'll confirm the nearest team slot.`;
  }

  return `Thanks for reaching out to ${siteConfig.businessName} in ${siteConfig.city}! Our team handles ${siteConfig.services
    .slice(0, 2)
    .map((s) => s.title)
    .join(' & ')} with ${siteConfig.responseTime.toLowerCase()}. Tap "Start 3-Step Instant Quote" below for an exact range or call ${siteConfig.phone}.`;
}

async function generateAssistantReply(userMessage, chatHistory, siteConfig) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    await new Promise((res) => setTimeout(res, 420));
    return buildSmartLocalReply(userMessage, siteConfig);
  }

  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  const servicesSummary = siteConfig.services
    .map(
      (s) =>
        `- ${s.title}: ${
          parseNum(s.priceFrom) === 0
            ? 'FREE'
            : `${siteConfig.currency}${s.priceFrom}–${siteConfig.currency}${s.priceMax}`
        } (${s.turnaround}) — ${s.description}`
    )
    .join('\n');

  const systemPrompt = `You are the friendly AI Quote & Customer Concierge for "${siteConfig.businessName}", a top-rated ${siteConfig.niche} company serving ${siteConfig.city} (${siteConfig.serviceAreas.join(', ')}).
Phone: ${siteConfig.phone}
Rating: ${siteConfig.rating} stars (${siteConfig.reviewCount} reviews)
Response Time: ${siteConfig.responseTime}
Warranty: ${siteConfig.warranty}
Services:
${servicesSummary}
Answer in 2–3 concise sentences using ${siteConfig.currency} and encourage clicking "Start 3-Step Instant Quote" below.`;

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          ...chatHistory.slice(-6).map((m) => ({
            role: m.sender === 'user' ? 'user' : 'model',
            parts: [{ text: m.text }],
          })),
          { role: 'user', parts: [{ text: userMessage }] },
        ],
        systemInstruction: { parts: [{ text: systemPrompt }] },
      }),
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (reply) return reply.trim();
  } catch {
    // Graceful local concierge fallback
  }

  return buildSmartLocalReply(userMessage, siteConfig);
}

async function dispatchLeadWebhook(payload) {
  const webhookUrl = import.meta.env.VITE_LEAD_WEBHOOK_URL;
  if (!webhookUrl) return;
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // Non-blocking notification failure
  }
}

export function QuoteAssistant({
  config,
  theme,
  chatOpen,
  setChatOpen,
  quoteStep,
  setQuoteStep,
  quoteFlowData,
  setQuoteFlowData,
}) {
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [capturedLeadCard, setCapturedLeadCard] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: 'welcome-1',
      sender: 'bot',
      text: `Hi there! I'm the instant quote assistant for ${config.businessName} in ${config.city}. Ask any question about pricing or availability, or tap "Start 3-Step Instant Quote" below!`,
    },
  ]);

  const chatEndRef = useRef(null);

  useEffect(() => {
    setCapturedLeadCard(null);
    setMessages([
      {
        id: `welcome-${config.id}-${config.businessName}`,
        sender: 'bot',
        text: `Hi there! I'm the instant quote assistant for ${config.businessName} in ${config.city}. Ask any question about pricing or availability, or tap "Start 3-Step Instant Quote" below!`,
      },
    ]);
  }, [config.id, config.businessName, config.city]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, quoteStep, capturedLeadCard, chatOpen]);

  const activeService = config.services[quoteFlowData.serviceIndex] || config.services[0];
  const mult = SCOPE_MULTIPLIERS[quoteFlowData.scope] || SCOPE_MULTIPLIERS['Standard / Medium'];
  const baseMin = parseNum(activeService?.priceFrom);
  const baseMax = parseNum(activeService?.priceMax);
  const estLow = baseMin === 0 ? 0 : formatNum(baseMin * mult.low);
  const estHigh = baseMax === 0 ? 0 : formatNum(baseMax * mult.high);
  const estimateLabel =
    baseMin === 0
      ? `FREE (${activeService?.turnaround || 'No Obligation'})`
      : `${config.currency}${estLow} – ${config.currency}${estHigh}`;

  const handleSendMessage = async (textOverride) => {
    const text = (textOverride ?? chatInput).trim();
    if (!text || isTyping) return;

    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!textOverride) setChatInput('');
    setQuoteStep(0);
    setIsTyping(true);

    const reply = await generateAssistantReply(text, nextHistory, config);
    setIsTyping(false);
    setMessages((prev) => [...prev, { id: `b-${Date.now()}`, sender: 'bot', text: reply }]);
  };

  const handleCompleteQuote = async (e) => {
    e.preventDefault();
    if (!quoteFlowData.name.trim() || !quoteFlowData.contact.trim()) return;

    const leadSummary = {
      businessName: config.businessName,
      city: config.city,
      service: activeService?.title,
      scope: quoteFlowData.scope,
      urgency: quoteFlowData.urgency,
      estimate: estimateLabel,
      visitorName: quoteFlowData.name.trim(),
      visitorContact: quoteFlowData.contact.trim(),
      submittedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    await dispatchLeadWebhook(leadSummary);
    setCapturedLeadCard(leadSummary);
    setQuoteStep(0);
    setMessages((prev) => [
      ...prev,
      {
        id: `lead-${Date.now()}`,
        sender: 'bot',
        text: `Estimate ready (${estimateLabel})! Your priority callback request has been routed to ${config.businessName}.`,
      },
    ]);
  };

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50">
      {!chatOpen ? (
        <button
          type="button"
          onClick={() => setChatOpen(true)}
          className={`${theme.primaryBtn} flex items-center gap-3 px-5 py-3.5 rounded-full font-bold text-sm transition transform hover:scale-105`}
        >
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-white" />
          </span>
          <MessageSquare className="w-5 h-5" />
          <span>Instant Quote &amp; FAQ</span>
        </button>
      ) : (
        <div className="w-[calc(100vw-2rem)] sm:w-[390px] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[80vh]">
          {/* Header */}
          <div className={`bg-gradient-to-r ${theme.gradientHero} text-white px-4 py-3.5 flex items-center justify-between`}>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className={`w-9 h-9 rounded-xl ${theme.primaryBg} flex items-center justify-center shrink-0`}>
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm truncate">{config.businessName}</p>
                <p className="text-[11px] text-slate-300 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                  <span>24/7 AI Quote Concierge • {config.responseTime}</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close assistant"
              onClick={() => setChatOpen(false)}
              className="text-slate-300 hover:text-white p-1 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50 min-h-[260px]">
            {quoteStep === 0 && (
              <>
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                        msg.sender === 'user'
                          ? `${theme.primaryBg} text-white rounded-br-sm`
                          : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm shadow-sm'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}

                {capturedLeadCard && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 text-xs space-y-2 shadow-sm">
                    <div className="flex items-center gap-2 font-bold text-emerald-900">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Lead Captured — Sent to {capturedLeadCard.businessName}</span>
                    </div>
                    <div className="text-emerald-800 space-y-1">
                      <p>
                        <strong>Service:</strong> {capturedLeadCard.service}
                      </p>
                      <p>
                        <strong>Ballpark Estimate:</strong> {capturedLeadCard.estimate}
                      </p>
                      <p>
                        <strong>Callback:</strong> {capturedLeadCard.visitorName} ({capturedLeadCard.visitorContact})
                      </p>
                    </div>
                  </div>
                )}

                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs text-slate-500 flex items-center gap-2 shadow-sm">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Checking availability &amp; rates...</span>
                    </div>
                  </div>
                )}

                {/* Quick prompts */}
                {messages.length <= 2 && !capturedLeadCard && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {['What are your prices?', 'Any availability today?', 'Are you insured?'].map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => handleSendMessage(q)}
                        className="text-[11px] bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-full px-2.5 py-1 transition"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* 3-Step Quote Calculator */}
            {quoteStep === 1 && (
              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Step 1 of 3 • Select Service</span>
                  <button
                    type="button"
                    onClick={() => setQuoteStep(0)}
                    className="text-slate-400 hover:text-slate-700"
                  >
                    Back to Chat
                  </button>
                </div>
                <div className="space-y-2">
                  {config.services.map((svc, idx) => (
                    <button
                      key={svc.title}
                      type="button"
                      onClick={() => {
                        setQuoteFlowData((prev) => ({ ...prev, serviceIndex: idx }));
                        setQuoteStep(2);
                      }}
                      className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between gap-2 ${
                        quoteFlowData.serviceIndex === idx
                          ? `${theme.softBg} ${theme.softBorder} ${theme.softText}`
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div>
                        <p className="font-bold text-xs sm:text-sm text-slate-900">{svc.title}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{svc.turnaround}</p>
                      </div>
                      <span className="text-xs font-bold shrink-0 text-slate-700">
                        {parseNum(svc.priceFrom) === 0 ? 'FREE' : `${config.currency}${svc.priceFrom}+`}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {quoteStep === 2 && (
              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <button
                    type="button"
                    onClick={() => setQuoteStep(1)}
                    className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Step 2 of 3 • Scope &amp; Urgency</span>
                  </button>
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-700 mb-2">
                    Selected: <span className={theme.primaryText}>{activeService?.title}</span>
                  </p>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                    Job Size / Scope
                  </label>
                  <div className="grid grid-cols-1 gap-1.5">
                    {Object.keys(SCOPE_MULTIPLIERS).map((scopeOpt) => (
                      <button
                        key={scopeOpt}
                        type="button"
                        onClick={() => setQuoteFlowData((prev) => ({ ...prev, scope: scopeOpt }))}
                        className={`text-left px-3 py-2 rounded-lg border text-xs font-medium transition ${
                          quoteFlowData.scope === scopeOpt
                            ? `${theme.softBg} ${theme.softBorder} ${theme.softText} font-bold`
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {scopeOpt}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                    When do you need this?
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {['Today / Urgent', 'This Week', 'Flexible'].map((urg) => (
                      <button
                        key={urg}
                        type="button"
                        onClick={() => setQuoteFlowData((prev) => ({ ...prev, urgency: urg }))}
                        className={`px-2 py-2 rounded-lg border text-[11px] font-semibold text-center transition ${
                          quoteFlowData.urgency === urg
                            ? `${theme.softBg} ${theme.softBorder} ${theme.softText}`
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {urg}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setQuoteStep(3)}
                  className={`w-full ${theme.primaryBtn} py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition`}
                >
                  <span>Reveal Instant Estimate</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {quoteStep === 3 && (
              <form
                onSubmit={handleCompleteQuote}
                className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 shadow-sm"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <button
                    type="button"
                    onClick={() => setQuoteStep(2)}
                    className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Step 3 of 3 • Your Estimate</span>
                  </button>
                </div>

                <div className={`${theme.softBg} border ${theme.softBorder} rounded-xl p-3 text-center`}>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                    Estimated Ballpark Range
                  </p>
                  <p className={`text-xl font-extrabold mt-0.5 ${theme.primaryText}`}>{estimateLabel}</p>
                  <p className="text-[11px] text-slate-600 mt-1">
                    {activeService?.title} • {quoteFlowData.scope}
                  </p>
                </div>

                <div className="space-y-2">
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    value={quoteFlowData.name}
                    onChange={(e) => setQuoteFlowData((prev) => ({ ...prev, name: e.target.value }))}
                    className={`w-full border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 ${theme.ring}`}
                  />
                  <input
                    type="text"
                    required
                    placeholder="Phone or Email for Written Quote"
                    value={quoteFlowData.contact}
                    onChange={(e) => setQuoteFlowData((prev) => ({ ...prev, contact: e.target.value }))}
                    className={`w-full border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 ${theme.ring}`}
                  />
                </div>

                <button
                  type="submit"
                  className={`w-full ${theme.primaryBtn} py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition`}
                >
                  <span>Lock In Free Exact Quote</span>
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              </form>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Footer Controls */}
          <div className="bg-white border-t border-slate-200 p-3 space-y-2">
            {quoteStep === 0 && (
              <button
                type="button"
                onClick={() => setQuoteStep(1)}
                className={`w-full ${theme.primaryBtn} py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition`}
              >
                <Calculator className="w-4 h-4" />
                <span>Start 3-Step Instant Quote</span>
              </button>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask pricing, warranty, or availability..."
                className={`flex-1 border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 ${theme.ring}`}
              />
              <button
                type="submit"
                aria-label="Send message"
                disabled={!chatInput.trim() || isTyping}
                className="bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white p-2.5 rounded-xl transition"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
              <span>Or call directly:</span>
              <a
                href={`tel:${config.phone.replace(/[^+\d]/g, '')}`}
                className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-slate-900"
              >
                <Phone className="w-3 h-3" />
                <span>{config.phone}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
