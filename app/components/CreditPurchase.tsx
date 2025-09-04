'use client';

import { motion } from 'framer-motion';
import { Check, X, Zap } from 'lucide-react';
import { CreditPack } from '../types';

interface CreditPurchaseProps {
  isOpen: boolean;
  onClose: () => void;
  onPurchase: (pack: CreditPack) => void;
}

const creditPacks: CreditPack[] = [
  {
    id: 'starter',
    name: 'Starter Pack',
    credits: 10,
    price: 0.001, // ETH
  },
  {
    id: 'growth',
    name: 'Growth Pack',
    credits: 25,
    price: 0.002,
    popular: true,
  },
  {
    id: 'pro',
    name: 'Pro Pack',
    credits: 50,
    price: 0.003,
  },
];

export function CreditPurchase({ isOpen, onClose, onPurchase }: CreditPurchaseProps) {
  if (!isOpen) return null;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-surface rounded-lg shadow-card max-w-md w-full p-6"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-text-primary">Get Credits</h2>
          <button
            onClick={onClose}
            className="text-text-secondary hover:text-text-primary transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="space-y-4">
          {creditPacks.map((pack) => (
            <motion.div
              key={pack.id}
              className={`border rounded-lg p-4 cursor-pointer transition-all ${
                pack.popular
                  ? 'border-accent bg-accent bg-opacity-10'
                  : 'border-white border-opacity-10 hover:border-accent'
              }`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onPurchase(pack)}
            >
              <div className="flex justify-between items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-text-primary">{pack.name}</h3>
                    {pack.popular && (
                      <span className="bg-accent text-black text-xs px-2 py-1 rounded-full font-semibold">
                        Popular
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-text-secondary text-sm mt-1">
                    <Zap size={14} />
                    <span>{pack.credits} Credits</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-text-primary">{pack.price} ETH</p>
                  <p className="text-text-secondary text-xs">
                    ~${(pack.price * 3000).toFixed(2)} USD
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-bg rounded-lg">
          <div className="flex items-center gap-2 text-accent text-sm">
            <Check size={16} />
            <span>Instant delivery</span>
          </div>
          <div className="flex items-center gap-2 text-accent text-sm mt-1">
            <Check size={16} />
            <span>No subscription required</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
