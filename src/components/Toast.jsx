import React from 'react';
import { Check } from 'lucide-react';

export default function Toast({ message }) {
  if (!message) return null;

  return (
    <div
      role="status"
      className="fixed bottom-6 right-6 z-50 bg-[#1a1e28] text-[#eef0f5] px-4 h-10 rounded-lg text-[13px] font-medium flex items-center gap-2 border border-[rgba(238,240,245,0.12)] enter-rise"
    >
      <Check className="w-4 h-4 text-[#4cc38a] shrink-0" strokeWidth={1.5} />
      <span>{message}</span>
    </div>
  );
}
