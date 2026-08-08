"use client";
import { Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';

const reviews = [
  {
    name: "James T.",
    text: "An absolute game changer. The attention to detail is unmatched and the atmosphere is pure luxury. Highly recommended.",
    service: "Skin Fade & Texture"
  },
  {
    name: "Michael R.",
    text: "I've never felt more confident after a haircut. The barbers here truly understand how to work with different hair types.",
    service: "Classic Scissor Cut"
  },
  {
    name: "David S.",
    text: "The hot towel shave and beard reshaping completely transformed my look. Excellent service and incredible attention to detail.",
    service: "Beard Reshaping"
  },
  {
    name: "Robert L.",
    text: "Professional, punctual, and highly skilled. Best fade I've ever had, hands down. The studio is immaculate.",
    service: "Skin Fade & Texture"
  },
  {
    name: "William H.",
    text: "Finally found a place that knows how to handle my hair. The consultation before the cut was super helpful.",
    service: "Modern Mullet"
  },
  {
    name: "Chris P.",
    text: "The color correction saved my hair! Unbelievable results and the staff makes you feel like royalty.",
    service: "Color Correction"
  },
  {
    name: "Alexander M.",
    text: "Incredible experience from start to finish. The highlights look completely natural and the styling is on point.",
    service: "Highlights & Styling"
  }
];

export function TestimonialSlider() {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      // Calculate how much to scroll based on screen size (1 card + gap)
      // On mobile w-full, on tablet 50%, on desktop 33.333%
      // A safe way is to scroll by the width of the container divided by how many items are visible
      // but clientWidth gives the visible area, so scrolling by clientWidth scrolls one full page.
      const { clientWidth } = scrollRef.current;
      const scrollAmount = direction === 'left' ? -clientWidth : clientWidth;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full relative">
      <div 
        ref={scrollRef} 
        className="flex overflow-x-auto snap-x snap-mandatory gap-6 pb-4"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <style dangerouslySetInnerHTML={{__html: `
          .flex::-webkit-scrollbar { display: none; }
        `}} />
        {reviews.map((review, i) => (
          <div 
            key={i} 
            className="glass-card p-8 flex flex-col gap-4 relative overflow-hidden group snap-start flex-none w-full md:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
          >
            <div className="flex text-gold mb-2">
              {[1, 2, 3, 4, 5].map(s => <Star key={s} className="w-4 h-4 fill-current" />)}
            </div>
            <p className="text-foreground/90 italic leading-relaxed z-10">"{review.text}"</p>
            <div className="mt-auto pt-6 z-10">
              <p className="text-sm font-display text-gold uppercase">{review.name}</p>
              <p className="text-xs font-mono text-muted">{review.service}</p>
            </div>
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
              <Star className="w-24 h-24 text-gold fill-current" />
            </div>
          </div>
        ))}
      </div>
      
      <div className="flex flex-col items-center justify-center mt-8 gap-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => scroll('left')}
            className="p-3 rounded-full border border-gold/30 text-gold hover:bg-gold hover:text-background transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button 
            onClick={() => scroll('right')}
            className="p-3 rounded-full border border-gold/30 text-gold hover:bg-gold hover:text-background transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
        <p className="text-sm font-mono text-muted uppercase tracking-wider">
          Click the arrows to see the rest of the reviews
        </p>
      </div>
    </div>
  );
}
