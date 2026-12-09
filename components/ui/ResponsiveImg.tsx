import React from 'react';
import { getAssetPath } from '@/lib/asset';

export interface ResponsiveImgProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> {
  src: string;
  alt: string;
  src640?: string;
  has640?: boolean;
  fullWidth?: number;
  priority?: boolean;
}

/**
 * Lightweight responsive <img> wrapper for static export (`output: 'export'`).
 * Serves `-640.webp` at 640w alongside the full-resolution `.webp` asset.
 */
export function ResponsiveImg({
  src,
  alt,
  src640,
  has640 = true,
  fullWidth = 1440,
  sizes,
  className,
  style,
  priority = false,
  decoding = 'async',
  ...rest
}: ResponsiveImgProps) {
  const resolvedSrc = getAssetPath(src);
  const derived640 =
    has640 && (src640 || (src.endsWith('.webp') && !src.endsWith('-640.webp')))
      ? (src640 ?? src.replace(/\.webp$/, '-640.webp'))
      : undefined;

  const srcSet = derived640
    ? `${getAssetPath(derived640)} 640w, ${resolvedSrc} ${fullWidth}w`
    : undefined;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolvedSrc}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      className={className}
      style={style}
      decoding={decoding}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      {...rest}
    />
  );
}
