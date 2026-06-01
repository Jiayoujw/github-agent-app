'use client';

import { useState } from 'react';
import { getLang, switchLang, type Lang } from '@/lib/i18n';

export default function LangToggle() {
  const [lang] = useState<Lang>(getLang());

  return (
    <button
      onClick={() => switchLang(lang)}
      className="text-xs font-mono font-semibold text-[#94A3B8] hover:text-[#F8FAFC] px-2 py-1 rounded transition-colors duration-200 cursor-pointer border border-[#334155] hover:border-[#3B82F6]"
      title={lang === 'zh' ? 'Switch to English' : '切换到中文'}
    >
      {lang === 'zh' ? 'EN' : '中文'}
    </button>
  );
}
