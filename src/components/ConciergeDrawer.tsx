import React, { useEffect, useRef, useState } from 'react';
import { MessageSquare, RotateCcw, Send, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

type ConciergePersona = 'collective' | 'hellbound' | 'glasskin' | 'draken';
type ConciergeModel = 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  model?: string;
}

const PERSONA_OPTIONS: { id: ConciergePersona; label: string; hint: string }[] = [
  { id: 'collective', label: 'Collective', hint: 'All three Kathmandu & Lalitpur worlds' },
  { id: 'hellbound', label: 'Hell Bound', hint: 'Biker streetwear, fits & heavyweight cotton' },
  { id: 'glasskin', label: 'Glasskin', hint: 'Skincare, makeup services & scented vessels' },
  { id: 'draken', label: 'Draken', hint: 'Japanese mythology cuts & archive fabrics' },
];

const STARTER_PROMPTS: Record<ConciergePersona, string[]> = {
  collective: [
    'Which Kathmandu/Lalitpur studio carries each brand?',
    'Help me pair a gift set in NPR across the collective.',
  ],
  hellbound: [
    'Compare Heavyweight Oversized Tee vs Cropped Hoodie fit.',
    'Which garment colors pair best with the Hellbound & Skull designs?',
  ],
  glasskin: [
    'Recommend an evening skincare + candle ritual in NPR.',
    'What details do I need before booking bridal makeup?',
  ],
  draken: [
    'Explain the 420 GSM French Terry vs 240 GSM Combed Cotton.',
    'Which clothing cut works best for the Dragon & Yakuza designs?',
  ],
};

export function ConciergeDrawer() {
  const { activePage } = useStore();
  const [open, setOpen] = useState(false);
  const [persona, setPersona] = useState<ConciergePersona>('collective');
  const [model, setModel] = useState<ConciergeModel>('gemini-4-hydrogen');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const threadEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (activePage === 'hellbound') setPersona('hellbound');
    else if (activePage === 'glasskin') setPersona('glasskin');
    else if (activePage === 'draken' || activePage === 'design') setPersona('draken');
    else if (activePage === 'about') setPersona('collective');
  }, [activePage]);

  useEffect(() => {
    if (open) {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, sending]);

  if (activePage === 'landing' || activePage === 'admin') {
    return null;
  }

  const sendMessage = async (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historyPayload = messages.map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setError(null);
    setSending(true);

    try {
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          model,
          persona,
          history: historyPayload,
        }),
      });
      const data = (await res.json()) as { reply?: string; model?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Concierge could not answer right now.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: data.reply!,
          model: data.model,
        },
      ]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage();
  };

  const currentPersona = PERSONA_OPTIONS.find((p) => p.id === persona) ?? PERSONA_OPTIONS[0];

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Studio Concierge"
          className="fixed bottom-5 right-5 z-40 px-4 py-3 bg-[#121216] text-white border border-neutral-700 hover:border-white shadow-2xl inline-flex items-center gap-2.5 text-xs uppercase tracking-[0.16em] transition-colors"
        >
          <MessageSquare className="w-4 h-4 text-amber-400" />
          <span>Studio Concierge</span>
        </button>
      )}

      {open && (
        <aside
          aria-label="Studio Concierge"
          className="fixed bottom-4 right-4 z-50 w-[min(420px,calc(100vw-2rem))] h-[min(620px,calc(100vh-2rem))] bg-[#0d0d11] border border-neutral-700 shadow-2xl flex flex-col text-neutral-100"
        >
          {/* Header */}
          <div className="px-4 py-3.5 border-b border-neutral-800 flex items-center justify-between gap-2 bg-[#121218]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white">
                Studio Concierge
              </p>
              <p className="text-[11px] text-neutral-400">{currentPersona.hint}</p>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setMessages([]);
                    setError(null);
                  }}
                  title="New conversation"
                  aria-label="New conversation"
                  className="p-2 text-neutral-400 hover:text-white transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Studio Concierge"
                className="p-2 text-neutral-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Persona & Mode Strip */}
          <div className="px-4 py-2.5 border-b border-neutral-800 bg-[#101015] space-y-2">
            <div className="flex flex-wrap gap-1">
              {PERSONA_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPersona(opt.id)}
                  className={`px-2 py-1 text-[11px] border transition-colors ${
                    persona === opt.id
                      ? 'bg-white text-black border-white font-semibold'
                      : 'border-neutral-800 text-neutral-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-neutral-500 uppercase tracking-wider">Response Mode</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setModel('gemini-4-hydrogen')}
                  className={`px-2 py-0.5 border ${
                    model === 'gemini-4-hydrogen'
                      ? 'border-amber-400 text-amber-300 bg-amber-500/10'
                      : 'border-neutral-800 text-neutral-400 hover:text-white'
                  }`}
                >
                  Balanced
                </button>
                <button
                  type="button"
                  onClick={() => setModel('gemini-3.5-flash-lite')}
                  className={`px-2 py-0.5 border ${
                    model === 'gemini-3.5-flash-lite'
                      ? 'border-amber-400 text-amber-300 bg-amber-500/10'
                      : 'border-neutral-800 text-neutral-400 hover:text-white'
                  }`}
                >
                  Fast
                </button>
              </div>
            </div>
          </div>

          {/* Scrollable Conversation Thread */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 ? (
              <div className="space-y-3 pt-2">
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Ask about sizing, GSM textiles, Kathmandu &amp; Lalitpur pickup, skincare rituals, or custom mockup proportions.
                </p>
                <div className="space-y-2">
                  {STARTER_PROMPTS[persona].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="w-full text-left p-3 border border-neutral-800 bg-[#14141a] hover:border-neutral-600 text-xs text-neutral-200 transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-white text-neutral-950 font-medium'
                        : 'bg-[#17171f] border border-neutral-800 text-neutral-200'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))
            )}

            {sending && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2.5 bg-[#17171f] border border-neutral-800 text-xs text-neutral-400">
                  Drafting reply...
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 border border-red-900/70 bg-red-950/30 text-xs text-red-200">
                {error}
              </div>
            )}

            <div ref={threadEndRef} />
          </div>

          {/* Message Input */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-neutral-800 bg-[#111116] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Message ${currentPersona.label} concierge...`}
              className="flex-1 px-3 py-2 bg-neutral-900 border border-neutral-700 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-white"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="p-2.5 bg-white text-neutral-950 hover:bg-neutral-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
