"use client";
import { ReactCompareSlider, ReactCompareSliderImage } from 'react-compare-slider';
import { useState, useEffect } from 'react';
import { MoveHorizontal } from 'lucide-react';

export function BeforeAfterSlider({ 
  beforeLabel = "Before", 
  afterLabel = "After",
  beforeImage = "https://images.unsplash.com/photo-1621644788484-699742a129d5?q=80&w=1000&auto=format&fit=crop",
  afterImage = "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?q=80&w=1000&auto=format&fit=crop"
}: { 
  beforeLabel?: string, 
  afterLabel?: string,
  beforeImage?: string,
  afterImage?: string
}) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className="glass-card p-2 rounded-2xl overflow-hidden relative aspect-[4/5] bg-background/50">
      </div>
    );
  }

  return (
    <div className="glass-card p-2 rounded-2xl overflow-hidden relative group">
      <ReactCompareSlider
        className="rounded-xl overflow-hidden aspect-[4/5]"
        itemOne={<ReactCompareSliderImage src={beforeImage} alt="Before" className="grayscale opacity-70 object-cover w-full h-full" />}
        itemTwo={<ReactCompareSliderImage src={afterImage} alt="After" className="object-cover w-full h-full" />}
        handle={
          <div className="h-full flex items-center justify-center relative pointer-events-none">
            <div className="w-[2px] h-full bg-white/70 absolute inset-y-0 left-1/2 -translate-x-1/2" />
            <div className="relative px-3 py-1.5 bg-background/90 backdrop-blur text-gold text-[10px] md:text-xs font-mono uppercase tracking-widest rounded-full shadow-[0_0_20px_rgba(0,0,0,0.5)] border border-white/10 flex items-center gap-1">
              <MoveHorizontal className="w-3 h-3 md:w-4 md:h-4" />
              <span>Drag</span>
            </div>
          </div>
        }
      />
      <div className="absolute top-6 left-6 px-3 py-1 bg-background/80 backdrop-blur text-xs font-mono text-muted uppercase rounded-sm z-10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        {beforeLabel}
      </div>
      <div className="absolute top-6 right-6 px-3 py-1 bg-gold text-background text-xs font-mono uppercase rounded-sm z-10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        {afterLabel}
      </div>
    </div>
  );
}
