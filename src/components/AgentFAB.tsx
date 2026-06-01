'use client';

import { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import AgentPanel from '@/components/AgentPanel';

export default function AgentFAB() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* ---- Floating Action Button ---- */}
      <button
        onClick={() => setIsOpen(true)}
        className="
          fixed bottom-6 right-6 z-50
          w-14 h-14 rounded-full
          bg-gradient-to-br from-[#3B82F6] to-[#22C55E]
          shadow-lg hover:shadow-xl
          flex items-center justify-center
          cursor-pointer
          focus:ring-2 focus:ring-[#3B82F6] focus:outline-none
          transition-all duration-200
          hover:scale-105
          agent-fab-pulse
        "
        aria-label="Ask Agent"
        title="Ask Agent"
      >
        <MessageSquare className="w-6 h-6 text-[#F8FAFC]" />
      </button>

      {/* ---- Agent Panel Overlay ---- */}
      <AgentPanel isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
