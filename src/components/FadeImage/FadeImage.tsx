'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';

/**
 * next/image that develops in: blurred and transparent until its bytes have
 * arrived, then a slow fade to sharp. Styling lives in globals.scss
 * (.fade-image) so every image on the site shares one develop curve.
 */
export function FadeImage({ className, onLoad, alt, ...rest }: ImageProps) {
  const [loaded, setLoaded] = useState(false);
  return (
    <Image
      {...rest}
      alt={alt}
      className={['fade-image', className].filter(Boolean).join(' ')}
      data-loaded={loaded}
      onLoad={(e) => {
        setLoaded(true);
        onLoad?.(e);
      }}
    />
  );
}
