"use client";
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useEffect } from 'react';
import Image from 'next/image';

const reviews = [
  {
    name: "James T.",
    text: "An absolute game changer. The attention to detail is unmatched and the atmosphere is pure luxury. Highly recommended.",
    service: "Skin Fade & Texture",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop"
  },
  {
    name: "Michael R.",
    text: "I've never felt more confident after a haircut. The barbers here truly understand how to work with different hair types.",
    service: "Classic Scissor Cut",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop"
  },
  {
    name: "David S.",
    text: "The hot towel shave and beard reshaping completely transformed my look. Excellent service and incredible attention to detail.",
    service: "Beard Reshaping",
    image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop"
  },
  {
    name: "Robert L.",
    text: "Professional, punctual, and highly skilled. Best fade I've ever had, hands down. The studio is immaculate.",
    service: "Skin Fade & Texture",
    image: "https://images.unsplash.com/photo-1511367461989-f85a21fda167?q=80&w=200&auto=format&fit=crop"
  },
  {
    name: "William H.",
    text: "Finally found a place that knows how to handle my hair. The consultation before the cut was super helpful.",
    service: "Modern Mullet",
    image: "https://images.unsplash.com/photo-1527980965255-d3b416303d12?q=80&w=200&auto=format&fit=crop"
  },
  {
    name: "Chris P.",
    text: "The color correction saved my hair! Unbelievable results and the staff makes you feel like royalty.",
    service: "Color Correction",
    image: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=200&auto=format&fit=crop"
  },
  {
    name: "Alexander M.",
    text: "Incredible experience from start to finish. The highlights look completely natural and the styling is on point.",
    service: "Highlights & Styling",
    image: "https://images.unsplash.com/photo-1607990281513-2c110a25bd8c?q=80&w=200&auto=format&fit=crop"
  }
];

export function TestimonialSlider() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { clientWidth, scrollLeft, scrollWidth } = scrollRef.current;
      
      // If we're at the end and going right, scroll back to the start
      if (direction === 'right' && scrollLeft + clientWidth >= scrollWidth - 10) {
        scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        return;
      }

      const scrollAmount = direction === 'left' ? -clientWidth : clientWidth;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const startAutoScroll = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      scroll('right');
    }, 5000);
  };

  const stopAutoScroll = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  useEffect(() => {
    startAutoScroll();
    return () => stopAutoScroll();
  }, []);

  return (
    <div 
      className="w-full relative"
      onMouseEnter={stopAutoScroll}
      onMouseLeave={startAutoScroll}
      onTouchStart={stopAutoScroll}
      onTouchEnd={startAutoScroll}
    >
      <div 
        ref={scrollRef} 
        className="flex overflow-x-auto snap-x snap-mandatory gap-6 pb-4 scroll-smooth"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <style dangerouslySetInnerHTML={{__html: `
          .flex::-webkit-scrollbar { display: none; }
        `}} />
        {reviews.map((review, i) => (
          <div 
            key={i} 
            className="glass-card p-8 flex flex-col gap-6 relative overflow-hidden group snap-start flex-none w-full md:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
          >
            <div className="flex items-center gap-4 z-10">
              <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-gold/30">
                <Image 
                  src={review.image} 
                  alt={review.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <p className="text-sm font-display text-gold uppercase font-bold">{review.name}</p>
                <p className="text-xs font-mono text-muted">{review.service}</p>
              </div>
            </div>
            
            <p className="text-foreground/90 italic leading-relaxed z-10">"{review.text}"</p>
          </div>
        ))}
      </div>
      
      <div className="flex flex-col items-center justify-center mt-8 gap-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => { scroll('left'); startAutoScroll(); }}
            className="p-3 rounded-full border border-gold/30 text-gold hover:bg-gold hover:text-background transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button 
            onClick={() => { scroll('right'); startAutoScroll(); }}
            className="p-3 rounded-full border border-gold/30 text-gold hover:bg-gold hover:text-background transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
