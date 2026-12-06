import React, { useState } from 'react';

interface EditorialImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  aspectClass?: string;
  loading?: 'eager' | 'lazy';
}

export const EditorialImage: React.FC<EditorialImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  aspectClass = 'aspect-[16/10]',
  loading = 'lazy',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative overflow-hidden bg-paper-secondary border border-hairline flex flex-col items-center justify-center p-6 text-center ${aspectClass} ${className}`}
      >
        <svg
          className="w-8 h-8 text-accent/60 mb-2"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
        >
          <rect x="4" y="6" width="24" height="20" stroke="currentColor" strokeWidth="1.25" />
          <line x1="4" y1="12" x2="28" y2="12" stroke="currentColor" strokeWidth="1" />
          <line x1="16" y1="12" x2="16" y2="26" stroke="currentColor" strokeWidth="1" />
        </svg>
        <span className="font-display text-sm text-ink-muted max-w-[18ch] leading-snug">
          {fallbackTitle || 'Folio Editorial Plate'}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-paper-secondary ${aspectClass} ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-700 ease-out"
      />
    </div>
  );
};
