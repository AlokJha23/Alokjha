import { useState } from 'react';
import { Disc3, Radio } from 'lucide-react';

interface ArtworkProps {
  src?: string;
  alt: string;
  className?: string;
  isRadio?: boolean;
  rounded?: string;
}

export function Artwork({
  src,
  alt,
  className = 'w-11 h-11',
  isRadio = false,
  rounded = 'rounded-md',
}: ArtworkProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${className} ${rounded} shrink-0 flex items-center justify-center border border-[var(--border-subtle)] bg-gradient-to-br from-[var(--bg-elevated)] to-[var(--bg-surface)] text-[var(--text-muted)]`}
        aria-label={alt}
      >
        {isRadio ? <Radio className="w-1/2 h-1/2 max-w-6 max-h-6" /> : <Disc3 className="w-1/2 h-1/2 max-w-6 max-h-6" />}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} ${rounded} shrink-0 object-cover bg-[var(--bg-elevated)]`}
    />
  );
}
