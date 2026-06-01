'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Send, Flame, Bot, Search, GitCompare, Sparkles, X } from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Types & constants                                                   */
/* ------------------------------------------------------------------ */

interface Message {
  role: 'agent' | 'user';
  content: string;
  time: string;
}

interface AgentPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const WELCOME_MSG = `Welcome to GH Agent

I can help you:
- Discover trending GitHub projects
- Deep-dive into project code
- Compare multiple projects side-by-side
- Get personalized recommendations

Type /help to see all commands`;

const HELP_MSG = `Available commands:
/trending       View trending projects
/trending AI    Filter by category
/analyze owner/repo  Deep analysis
/compare a b    Side-by-side comparison
/recommend      Personalized picks
/star repo      Star a repository
/help           Show this menu`;

const QUICK_COMMANDS = [
  { cmd: "What's trending on GitHub this week?", label: 'Trending', icon: Flame },
  { cmd: 'Show me popular AI projects', label: 'AI Projects', icon: Bot },
  { cmd: 'Analyze repository: ', label: 'Analyze', icon: Search },
  { cmd: 'Compare: ', label: 'Compare', icon: GitCompare },
  { cmd: 'Recommend projects based on my interests', label: 'Recommend', icon: Sparkles },
];

/* ------------------------------------------------------------------ */
/*  API helper                                                          */
/* ------------------------------------------------------------------ */

async function callAgent(userMessage: string): Promise<string> {
  const res = await fetch('/api/agent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: userMessage }),
  });
  if (!res.ok) throw new Error('Agent API error');
  const data = await res.json();
  return data.reply;
}

/* ------------------------------------------------------------------ */
/*  Component                                                           */
/* ------------------------------------------------------------------ */

export default function AgentPanel({ isOpen, onClose }: AgentPanelProps) {
  const [messages, setMessages] = useState<Message[]>([{
    role: 'agent', content: WELCOME_MSG, time: formatTime(),
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // ---- Auto-scroll to bottom on new messages ----
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ---- Reset collapsed state when panel opens ----
  useEffect(() => {
    if (isOpen) {
      setCollapsed(false);
    }
  }, [isOpen]);

  // =====================================================================
  // Chat logic
  // =====================================================================

  const handleSend = useCallback(async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    setLoading(true);
    setMessages(prev => [...prev, { role: 'user', content: userMsg, time: formatTime() }]);

    try {
      const reply = await callAgent(userMsg);
      setMessages(prev => [...prev, { role: 'agent', content: reply, time: formatTime() }]);
    } catch {
      setMessages(prev => [...prev, { role: 'agent', content: 'Sorry, something went wrong. Please try again later.', time: formatTime() }]);
    } finally {
      setLoading(false);
    }
  }, [input, loading]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  // =====================================================================
  // Render
  // =====================================================================

  return (
    <>
      {/* ---- Backdrop ---- */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* ---- Slide-in panel ---- */}
      <div
        ref={containerRef}
        className={`fixed top-0 right-0 bottom-0 z-40 flex flex-col shadow-2xl transition-all duration-300 border-l border-[#334155]`}
        style={{
          background: '#0F172A',
          width: isOpen ? (collapsed ? 48 : 420) : 0,
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
        }}
      >
        {/* ===================================================================== */}
        {/* COLLAPSED STATE                                                       */}
        {/* ===================================================================== */}
        {collapsed ? (
          <div className="flex flex-col items-center py-4 gap-3 animate-fade-in-up w-12 shrink-0">
            {/* Logo */}
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs shrink-0"
              style={{ background: 'linear-gradient(135deg, #3B82F6, #22C55E)' }}
            >
              G
            </div>

            {/* Expand button */}
            <button
              onClick={() => setCollapsed(false)}
              className="w-7 h-7 rounded-lg border flex items-center justify-center transition-colors duration-200 cursor-pointer focus:ring-2 focus:ring-[#3B82F6] focus:outline-none"
              style={{ borderColor: '#334155', color: '#94A3B8' }}
              onMouseEnter={e => {
                e.currentTarget.style.color = '#F8FAFC';
                e.currentTarget.style.borderColor = '#3B82F6';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.color = '#94A3B8';
                e.currentTarget.style.borderColor = '#334155';
              }}
              title="Expand panel"
              aria-label="Expand panel"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          /* ===================================================================== */
          /* EXPANDED STATE                                                       */
          /* ===================================================================== */
          <>
            {/* Header */}
            <div
              className="shrink-0 px-5 py-3.5 flex items-center gap-3"
              style={{ borderBottom: '1px solid #334155' }}
            >
              {/* Logo */}
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs shrink-0"
                style={{ background: 'linear-gradient(135deg, #3B82F6, #22C55E)' }}
              >
                G
              </div>

              {/* Title + status */}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold" style={{ color: '#F8FAFC' }}>GH Agent</div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: '#22C55E' }} />
                  <span className="text-[10px] font-mono" style={{ color: '#94A3B8' }}>ONLINE</span>
                </div>
              </div>

              {/* Collapse button */}
              <button
                onClick={() => setCollapsed(true)}
                className="w-7 h-7 rounded-lg border flex items-center justify-center transition-colors duration-200 cursor-pointer focus:ring-2 focus:ring-[#3B82F6] focus:outline-none"
                style={{ borderColor: '#334155', color: '#94A3B8' }}
                onMouseEnter={e => {
                  e.currentTarget.style.color = '#F8FAFC';
                  e.currentTarget.style.borderColor = '#3B82F6';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.color = '#94A3B8';
                  e.currentTarget.style.borderColor = '#334155';
                }}
                title="Collapse panel"
                aria-label="Collapse panel"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              {/* Close (X) button */}
              <button
                onClick={onClose}
                className="w-7 h-7 rounded-lg border flex items-center justify-center transition-colors duration-200 cursor-pointer focus:ring-2 focus:ring-[#3B82F6] focus:outline-none"
                style={{ borderColor: '#334155', color: '#94A3B8' }}
                onMouseEnter={e => {
                  e.currentTarget.style.color = '#F8FAFC';
                  e.currentTarget.style.borderColor = '#EF4444';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.color = '#94A3B8';
                  e.currentTarget.style.borderColor = '#334155';
                }}
                title="Close panel"
                aria-label="Close panel"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {messages.map((msg, i) => (
                <div key={i} className={`animate-fade-in-up ${msg.role === 'user' ? 'flex justify-end' : ''}`}>
                  {msg.role === 'agent' ? (
                    <div className="flex gap-3 max-w-[92%]">
                      {/* Agent Avatar */}
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                        style={{ background: '#1E293B', border: '1px solid #334155' }}
                      >
                        <span className="text-xs font-bold font-mono" style={{ color: '#3B82F6' }}>G</span>
                      </div>
                      <div>
                        <div
                          className="rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap"
                          style={{ background: '#1E293B', border: '1px solid #334155', color: '#F8FAFC' }}
                        >
                          {msg.content}
                        </div>
                        <div className="mt-1 text-[10px] font-mono ml-1" style={{ color: '#64748B' }}><span suppressHydrationWarning>{msg.time}</span></div>
                      </div>
                    </div>
                  ) : (
                    <div className="max-w-[85%]">
                      <div
                        className="rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap text-white"
                        style={{ background: '#3B82F6' }}
                      >
                        {msg.content}
                      </div>
                      <div className="mt-1 text-[10px] font-mono text-right mr-1" style={{ color: '#64748B' }}><span suppressHydrationWarning>{msg.time}</span></div>
                    </div>
                  )}
                </div>
              ))}

              {/* Loading indicator */}
              {loading && (
                <div className="animate-fade-in-up flex gap-3">
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: '#1E293B', border: '1px solid #334155' }}
                  >
                    <span className="text-xs font-bold font-mono" style={{ color: '#3B82F6' }}>G</span>
                  </div>
                  <div
                    className="rounded-xl px-4 py-3 flex items-center gap-1.5"
                    style={{ background: '#1E293B', border: '1px solid #334155' }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#3B82F6', animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#3B82F6', animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#3B82F6', animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick Commands */}
            <div
              className="shrink-0 px-5 py-3 flex flex-wrap gap-2.5"
              style={{ borderTop: '1px solid #334155' }}
            >
              {QUICK_COMMANDS.map(c => {
                const Icon = c.icon;
                return (
                  <button
                    key={c.cmd}
                    onClick={() => setInput(c.cmd + ' ')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border transition-colors duration-200 cursor-pointer focus:ring-2 focus:ring-[#3B82F6] focus:outline-none"
                    style={{ background: '#1E293B', borderColor: '#334155', color: '#94A3B8' }}
                    onMouseEnter={e => {
                      e.currentTarget.style.color = '#F8FAFC';
                      e.currentTarget.style.borderColor = '#3B82F6';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.color = '#94A3B8';
                      e.currentTarget.style.borderColor = '#334155';
                    }}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{c.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Input */}
            <div
              className="shrink-0 px-5 py-5"
              style={{ borderTop: '1px solid #334155' }}
            >
              <div
                className="flex items-center gap-3 p-3 rounded-xl border transition-colors duration-200"
                style={{ background: '#1E293B', borderColor: '#334155' }}
              >
                <input
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type a command, Enter to send..."
                  disabled={loading}
                  className="flex-1 bg-transparent border-none outline-none text-sm placeholder-[#94A3B8] focus:ring-0"
                  style={{ color: '#F8FAFC' }}
                />
                <button
                  onClick={handleSend}
                  disabled={loading || !input.trim()}
                  className="shrink-0 w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-200 cursor-pointer focus:ring-2 focus:ring-[#3B82F6] focus:outline-none disabled:opacity-30"
                  style={{
                    background: input.trim() ? '#3B82F6' : '#334155',
                    color: '#F8FAFC',
                  }}
                  title="Send message"
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}

function formatTime() {
  return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}
