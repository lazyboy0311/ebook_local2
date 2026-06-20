/**
 * PageFlip Component
 * Handles page flip animation with 3D effect
 */

import React, { useState, useEffect } from 'react';
import './PageFlip.css';

interface PageFlipProps {
  children: React.ReactNode;
  direction?: 'forward' | 'backward';
  onAnimationComplete?: () => void;
}

export function PageFlip({
  children,
  direction = 'forward',
  onAnimationComplete,
}: PageFlipProps) {
  const [animationClass, setAnimationClass] = useState<string>('');

  useEffect(() => {
    if (direction === 'forward') {
      setAnimationClass('page-flip-enter');
    } else {
      setAnimationClass('page-flip-exit');
    }

    const timer = setTimeout(() => {
      onAnimationComplete?.();
    }, 400);

    return () => clearTimeout(timer);
  }, [direction, onAnimationComplete]);

  return (
    <div className={`page-container ${animationClass}`}>
      <div className="page-content">{children}</div>
    </div>
  );
}
