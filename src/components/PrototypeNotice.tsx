"use client";
import { useState } from 'react';
import { X, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function PrototypeNotice() {
  const [visible, setVisible] = useState(true);
  
  return (
    <AnimatePresence>
      {visible && (
        <motion.div 
          initial={{ y: -50 }} animate={{ y: 0 }} exit={{ y: -50 }}
          className="fixed top-0 left-0 right-0 bg-gold text-background z-[60] px-4 py-2 flex items-center justify-center text-sm font-medium tracking-wide"
        >
          <Zap className="w-4 h-4 mr-2" />
          This is a prototype. Booking data is reset periodically.
          <button onClick={() => setVisible(false)} className="absolute right-4 top-1/2 -translate-y-1/2 opacity-70 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
