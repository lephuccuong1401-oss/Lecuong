import React, { useState } from 'react';
import { Shield, Sparkles, Swords } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  fallbackLabel: string;
  fallbackKind?: 'hero' | 'monster' | 'arena';
  className?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  fallbackLabel,
  fallbackKind = 'hero',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 text-slate-300 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        {fallbackKind === 'monster' ? (
          <Sparkles className="w-10 h-10 text-emerald-400 mb-2" strokeWidth={1.5} />
        ) : fallbackKind === 'arena' ? (
          <Shield className="w-10 h-10 text-amber-400 mb-2" strokeWidth={1.5} />
        ) : (
          <Swords className="w-10 h-10 text-sky-400 mb-2" strokeWidth={1.5} />
        )}
        <span className="text-xs font-medium tracking-wide text-slate-400 px-3 text-center">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
