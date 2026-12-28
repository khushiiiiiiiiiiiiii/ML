import { useState } from 'react';
import { Eye } from 'lucide-react';

interface GojoImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function GojoImage({
  src,
  alt,
  className = '',
  fallbackLabel = 'Limitless ML',
}: GojoImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1224] via-[#0F1B35] to-[#080D1A] text-slate-300 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Eye className="w-6 h-6 text-sky-400/70 mb-2" />
        <span className="text-xs font-medium tracking-wide text-slate-400">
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
}
