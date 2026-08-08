"use client";
import { ReactNode } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export function ServiceCard({ icon, title, description }: { icon: ReactNode, title: string, description: string }) {
  return (
    <motion.div whileHover={{ scale: 1.02 }} className="glass-card p-8 flex flex-col gap-4 h-full">
      <div className="bg-background rounded-full w-16 h-16 flex items-center justify-center border border-white/10 mb-2">
        {icon}
      </div>
      <h3 className="text-xl font-medium text-foreground">{title}</h3>
      <p className="text-muted flex-grow">{description}</p>
      <Link href="/services" className="text-gold font-medium hover:underline mt-4 inline-flex items-center">
        Learn More <span className="ml-2">→</span>
      </Link>
    </motion.div>
  );
}
