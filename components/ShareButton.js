'use client';

import { useState } from 'react';
import { Check, Share2 } from 'lucide-react';

/** Bagikan lowongan: share sheet bawaan HP bila ada, selain itu salin tautan. */
export default function ShareButton({ title, className = '' }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* dibatalkan pengguna, lanjut salin */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this link:', url);
    }
  };

  return (
    <button
      type="button"
      onClick={share}
      className={`focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold ring-1 transition-all duration-300 active:scale-95 ${
        copied ? 'bg-taupe/25 text-cocoa ring-taupe' : 'bg-white text-ink ring-line hover:ring-ink/25'
      } ${className}`}
    >
      {copied ? <Check size={16} strokeWidth={2.6} aria-hidden="true" /> : <Share2 size={16} strokeWidth={2.2} aria-hidden="true" />}
      <span aria-live="polite">{copied ? 'Copied' : 'Share'}</span>
    </button>
  );
}
