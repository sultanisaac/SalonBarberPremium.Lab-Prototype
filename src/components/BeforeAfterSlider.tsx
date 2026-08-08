"use client";
import { ReactCompareSlider, ReactCompareSliderImage } from 'react-compare-slider';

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
  return (
    <div className="glass-card p-2 rounded-2xl overflow-hidden relative group">
      <ReactCompareSlider
        className="rounded-xl overflow-hidden aspect-[4/5]"
        itemOne={<ReactCompareSliderImage src={beforeImage} alt="Before" className="grayscale opacity-70 object-cover w-full h-full" />}
        itemTwo={<ReactCompareSliderImage src={afterImage} alt="After" className="object-cover w-full h-full" />}
      />
      <div className="absolute top-6 left-6 px-3 py-1 bg-background/80 backdrop-blur text-xs font-mono text-muted uppercase rounded-sm z-10 opacity-0 group-hover:opacity-100 transition-opacity">
        {beforeLabel}
      </div>
      <div className="absolute top-6 right-6 px-3 py-1 bg-gold text-background text-xs font-mono uppercase rounded-sm z-10 opacity-0 group-hover:opacity-100 transition-opacity">
        {afterLabel}
      </div>
    </div>
  );
}
