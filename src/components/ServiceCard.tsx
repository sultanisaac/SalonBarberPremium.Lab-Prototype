"use client";
import Link from 'next/link';
import { motion } from 'framer-motion';
import Image from 'next/image';

export function ServiceCard({ image, title, description }: { image: string, title: string, description: string }) {
  return (
    <motion.div whileHover={{ scale: 1.02 }} className="glass-card overflow-hidden flex flex-col h-full group">
      <div className="relative h-48 w-full overflow-hidden">
        <Image 
          src={image} 
          alt={title}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
      </div>
      <div className="p-8 pt-4 flex flex-col gap-4 flex-grow relative z-10">
        <h3 className="text-xl font-medium text-foreground">{title}</h3>
        <p className="text-muted flex-grow">{description}</p>
        <Link href="/services" className="text-gold font-medium hover:underline mt-2 inline-flex items-center">
          Learn More <span className="ml-2">→</span>
        </Link>
      </div>
    </motion.div>
  );
}
