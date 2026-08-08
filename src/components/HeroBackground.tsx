"use client";
import { useState, useEffect } from 'react';

export function HeroBackground() {
  const [shouldPlayVideo, setShouldPlayVideo] = useState(false);

  useEffect(() => {
    let canPlay = true;

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      canPlay = false;
    }

    // Check network connection API if available
    const nav = navigator as any;
    const connection = nav.connection || nav.mozConnection || nav.webkitConnection;
    
    if (connection) {
      // If data saver is on or connection is 3G or slower
      if (connection.saveData || ['slow-2g', '2g', '3g'].includes(connection.effectiveType)) {
        canPlay = false;
      }
    }

    setShouldPlayVideo(canPlay);
  }, []);

  return (
    <div className="absolute inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-transparent z-10" />
      
      {/* Fallback/Poster Image */}
      {!shouldPlayVideo && (
        <img 
          src="/images/hero-bg.png" 
          alt="Premium Barbershop" 
          className="w-full h-full object-cover opacity-50 grayscale origin-center absolute inset-0 animate-slow-pan"
        />
      )}

      {/* Conditional Video Player */}
      {shouldPlayVideo && (
        <video 
          autoPlay 
          muted 
          loop 
          playsInline 
          poster="/images/hero-bg.png"
          className="w-full h-full object-cover opacity-50 grayscale absolute inset-0"
        >
          <source src="/images/hero-video.mp4" type="video/mp4" />
        </video>
      )}
    </div>
  );
}
