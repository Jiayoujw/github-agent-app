'use client';

import { useState, useRef, useEffect } from 'react';

interface Message {
  role: 'user' | 'agent';
  content: string;
  time: string;
}

export default function AgentPanel() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'agent',
      content: '> GH Agent v2.0 online.\n> 输入指令发现项目 / 分析 / 对比 / 推荐...',
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    setLoading(true);

    setMessages(prev => [
      ...prev,
      { role: 'user', content: userMsg, time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) },
    ]);

    // TODO: 接入 DeepSeek API 实现真正智能对话
    // 目前使用关键词匹配做快速响应
    setTimeout(() => {
      let reply = '';
      const q = userMsg.toLowerCase();

      if (q.includes('trending') || q.includes('热门')) {
        reply = '> 🔍 正在搜索本周热门项目...\n> 已找到 15 个趋势项目，左侧面板已更新。\n> 推荐关注：#AI #Agent #开源';
      } else if (q.includes('分析') || q.includes('analyze')) {
        reply = '> 📊 分析模式已激活。\n> 请提供项目名（格式：owner/repo）\n> 我将拉取 README + 代码结构 + AI 总结。';
      } else if (q.includes('对比') || q.includes('compare')) {
        reply = '> ⚔️ 对比模式就绪。\n> 输入两个项目名以空格分隔\n> 例如：affaan-m/ECC obra/superpowers';
      } else if (q.includes('推荐') || q.includes('recommend')) {
        reply = '> 🎯 基于你的 Star 画像生成推荐...\n> 1. [project] — 与你关注的Agent生态高度相关\n> 2. [project] — 新锐工具，3天涨星5k\n> 输入编号查看详情。';
      } else if (q.includes('star') || q.includes('收藏')) {
        reply = '> ⭐ 已执行 Star 操作。\n> 项目已添加到你的收藏列表。';
      } else if (q.includes('帮助') || q.includes('help')) {
        reply = '> ┌─────────────────────────┐\n> │  GH Agent 指令列表       │\n> ├─────────────────────────┤\n> │ /trending  查看热门      │\n> │ /分析 repo  深度解读     │\n> │ /对比 a b   横向对比     │\n> │ /推荐       个性化推荐   │\n> │ /star repo  收藏项目     │\n> │ /帮助       显示此菜单   │\n> └─────────────────────────┘';
      } else {
        reply = '> ⚡ 指令已收到。正在处理...\n> 提示：输入 /帮助 查看可用指令。';
      }

      setMessages(prev => [
        ...prev,
        { role: 'agent', content: reply, time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) },
      ]);
      setLoading(false);
    }, 600 + Math.random() * 800);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <div className="fixed right-0 top-0 bottom-0 w-[360px] flex flex-col z-20" style={{ background: 'linear-gradient(180deg, rgba(6,9,24,0.98) 0%, rgba(12,16,41,0.97) 100%)', borderLeft: '1px solid rgba(0,212,255,0.12)', boxShadow: '-8px 0 40px rgba(0,0,0,0.5)' }}>
      {/* Scan line effect */}
      <div className="agent-scan-line" />

      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-[rgba(0,212,255,0.1)]">
        <div className="relative">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#00D4FF] to-[#7B61FF] flex items-center justify-center animate-pulse-glow">
            <span className="text-sm font-bold text-white font-display">G</span>
          </div>
          <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-[#00FF88] rounded-full border-2 border-[#0C1029]" />
        </div>
        <div>
          <div className="font-display text-xs font-semibold tracking-wider text-[#E8ECFF]">GH AGENT</div>
          <div className="font-mono text-[10px] text-[#00D4FF]">v2.0 · ONLINE</div>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00FF88] animate-pulse" />
          <span className="font-mono text-[10px] text-[#5A6290]">LIVE</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`animate-fade-in-up ${msg.role === 'agent' ? '' : 'flex justify-end'}`}>
            {msg.role === 'agent' ? (
              <div className="group">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-mono text-[10px] text-[#1677FF] tracking-wider">AGENT</span>
                  <span className="font-mono text-[10px] text-[#5A6290]">{msg.time}</span>
                </div>
                <div
                  className="font-mono text-[12px] leading-relaxed text-[#8B93C0] whitespace-pre-wrap px-3 py-2.5 rounded-lg"
                  style={{ background: 'rgba(0,212,255,0.03)', border: '1px solid rgba(0,212,255,0.06)' }}
                >
                  {msg.content}
                </div>
              </div>
            ) : (
              <div className="max-w-[85%]">
                <div className="flex items-center gap-2 mb-1.5 justify-end">
                  <span className="font-mono text-[10px] text-[#5A6290]">{msg.time}</span>
                  <span className="font-mono text-[10px] text-[#00D4FF] tracking-wider">YOU</span>
                </div>
                <div
                  className="font-mono text-[12px] text-[#E8ECFF] px-3 py-2.5 rounded-lg"
                  style={{ background: 'linear-gradient(135deg, rgba(0,212,255,0.1), rgba(123,97,255,0.1))', border: '1px solid rgba(0,212,255,0.15)' }}
                >
                  {msg.content}
                </div>
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="animate-fade-in-up">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="font-mono text-[10px] text-[#1677FF] tracking-wider">AGENT</span>
            </div>
            <div className="font-mono text-[12px] text-[#00D4FF] px-3 py-2.5 rounded-lg terminal-cursor"
              style={{ background: 'rgba(0,212,255,0.03)', border: '1px solid rgba(0,212,255,0.06)' }}>
              处理中...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-4 border-t border-[rgba(0,212,255,0.08)]" style={{ background: 'rgba(6,9,24,0.9)' }}>
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg glow-border"
          style={{ background: 'rgba(0,212,255,0.02)' }}>
          <span className="font-mono text-xs text-[#00D4FF]">❯</span>
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入指令..."
            className="flex-1 bg-transparent border-none outline-none font-mono text-xs text-[#E8ECFF] placeholder-[#5A6290]"
            disabled={loading}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="font-mono text-[10px] px-2.5 py-1 rounded font-semibold tracking-wider transition-all disabled:opacity-30"
            style={{ background: input.trim() ? 'linear-gradient(135deg, #00D4FF, #7B61FF)' : 'transparent', color: input.trim() ? '#060918' : '#5A6290' }}
          >
            SEND
          </button>
        </div>
        <div className="flex gap-3 mt-2.5 px-1">
          {['/trending', '/分析', '/对比', '/推荐'].map(cmd => (
            <button key={cmd} onClick={() => setInput(cmd + ' ')}
              className="font-mono text-[10px] text-[#5A6290] hover:text-[#00D4FF] transition-colors">
              {cmd}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
