"use client";
import { motion } from 'framer-motion';

export function TeamCard({ name, title, image, specialties }: { name: string, title: string, image: string, specialties: string[] }) {
  return (
    <motion.div whileHover={{ scale: 1.02 }} className="glass-card overflow-hidden group cursor-pointer border border-white/5 hover:border-gold/30 transition-colors">
      <div className="aspect-[4/5] bg-background/50 overflow-hidden relative">
        <img 
          src={image} 
          alt={name} 
          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity grayscale group-hover:grayscale-0 duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
      </div>
      <div className="p-6 relative z-10 bg-background/40">
        <h3 className="text-xl font-display text-gold mb-1">{name}</h3>
        <p className="text-foreground font-medium mb-4">{title}</p>
        <div className="flex flex-wrap gap-2">
          {specialties.map(s => (
            <span key={s} className="px-2 py-1 bg-warm/20 text-xs font-mono text-muted rounded-sm border border-white/5">
              {s}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
