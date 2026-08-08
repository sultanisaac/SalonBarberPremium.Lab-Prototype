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
          initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
          className="w-full bg-gold text-background z-[60] px-4 flex items-center justify-center text-sm font-medium tracking-wide overflow-hidden relative"
        >
          <div className="py-2 flex items-center justify-center w-full">
            <Zap className="w-4 h-4 mr-2 shrink-0" />
            <span className="text-center">This is a prototype. Booking data is reset periodically.</span>
            <button onClick={() => setVisible(false)} className="absolute right-4 top-1/2 -translate-y-1/2 opacity-70 hover:opacity-100 p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
