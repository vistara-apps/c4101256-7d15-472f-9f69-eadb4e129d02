'use client';

import { motion } from 'framer-motion';
import { Zap, Plus } from 'lucide-react';

interface CreditCounterProps {
  credits: number;
  onBuyCredits: () => void;
  isLow?: boolean;
}

export function CreditCounter({ credits, onBuyCredits, isLow = false }: CreditCounterProps) {
  return (
    <motion.div 
      className="card flex items-center justify-between"
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.25 }}
    >
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${isLow ? 'bg-red-500' : 'bg-accent'} bg-opacity-20`}>
          <Zap 
            size={20} 
            className={isLow ? 'text-red-400' : 'text-accent'} 
          />
        </div>
        <div>
          <p className="text-text-primary font-semibold">
            {credits} Credits
          </p>
          <p className="text-text-secondary text-sm">
            {isLow ? 'Running low!' : 'Available for use'}
          </p>
        </div>
      </div>

      <motion.button
        className="btn-secondary flex items-center gap-2"
        onClick={onBuyCredits}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Plus size={16} />
        <span className="hidden sm:inline">Get Credits</span>
      </motion.button>
    </motion.div>
  );
}
