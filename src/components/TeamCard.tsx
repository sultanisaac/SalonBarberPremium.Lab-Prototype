"use client";
import { motion } from 'framer-motion';

export function TeamCard({ name, title, image, specialties, imagePosition = "object-center", experience }: { name: string, title: string, image: string, specialties: string[], imagePosition?: string, experience?: string }) {
  return (
    <motion.div whileHover={{ scale: 1.02 }} className="glass-card overflow-hidden group cursor-pointer border border-white/5 hover:border-gold/30 transition-colors flex flex-col h-full relative">
      {experience && (
        <div className="absolute top-2 right-2 z-20 px-2 py-1 bg-background/80 backdrop-blur-sm border border-gold/30 text-gold text-xs font-mono rounded-sm">
          {experience} Exp
        </div>
      )}
      <div className="aspect-[3/2] bg-background/50 overflow-hidden relative">
        <img 
          src={image} 
          alt={name} 
          className={`w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity grayscale group-hover:grayscale-0 duration-500 ${imagePosition}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
      </div>
      <div className="p-4 relative z-10 bg-background/40 flex-1 flex flex-col">
        <h3 className="text-lg font-display text-gold mb-1">{name}</h3>
        <p className="text-sm text-foreground font-medium mb-3">{title}</p>
        <div className="flex flex-wrap gap-1.5 mt-auto">
          {specialties.map(s => (
            <span key={s} className="px-2 py-0.5 bg-warm/20 text-[10px] font-mono text-muted rounded-sm border border-white/5">
              {s}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
