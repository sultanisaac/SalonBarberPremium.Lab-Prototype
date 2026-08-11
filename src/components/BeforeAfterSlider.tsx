"use client";
import { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

export function BeforeAfterSlider({ 
  beforeLabel = "Before", 
  afterLabel = "After",
  beforeImage = "https://images.unsplash.com/photo-1621644788484-699742a129d5?q=80&w=1000&auto=format&fit=crop",
  afterImage = "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?q=80&w=1000&auto=format&fit=crop",
  imagePosition = "object-center"
}: { 
  beforeLabel?: string, 
  afterLabel?: string,
  beforeImage?: string,
  afterImage?: string,
  imagePosition?: string
}) {
  const [position, setPosition] = useState(50);

  return (
    <div className="glass-card rounded-2xl overflow-hidden relative group aspect-[5/4] select-none bg-background/50 border border-white/5">
      <div className="relative w-full h-full">
        {/* Background Image (After) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={afterImage} alt="After" 
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${imagePosition}`} 
          style={{ clipPath: `inset(0 0 0 ${position}%)` }}
        />
        
        {/* Foreground Image (Before) with Clip Path */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={beforeImage} alt="Before" 
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none grayscale opacity-70 ${imagePosition}`}
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }} 
        />

        {/* Handle */}
        <div 
          className="absolute inset-y-0 w-[2px] bg-white/70 pointer-events-none z-10"
          style={{ left: `${position}%`, transform: 'translateX(-50%)' }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 bg-background/90 backdrop-blur text-gold text-[10px] md:text-xs font-mono uppercase tracking-widest rounded-full shadow-[0_0_20px_rgba(0,0,0,0.5)] border border-white/10 flex items-center gap-1">
            <MoveHorizontal className="w-3 h-3 md:w-4 md:h-4" />
            <span>Drag</span>
          </div>
        </div>

        {/* Invisible Native Range Input */}
        <input
          type="range"
          min="0"
          max="100"
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20 m-0"
          style={{ WebkitAppearance: 'slider-horizontal' }}
        />

        {/* Labels */}
        <div className="absolute top-6 left-6 px-3 py-1 bg-background/80 backdrop-blur text-xs font-mono text-muted uppercase rounded-sm z-30 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          {beforeLabel}
        </div>
        <div className="absolute top-6 right-6 px-3 py-1 bg-gold text-background text-xs font-mono uppercase rounded-sm z-30 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          {afterLabel}
        </div>
      </div>
    </div>
  );
}
