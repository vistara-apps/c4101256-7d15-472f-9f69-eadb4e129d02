'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, Heart, MessageCircle, Share } from 'lucide-react';

interface AdCardProps {
  variation: {
    id: string;
    adCopy: string;
    visualAssetUrl: string;
    performanceData?: {
      views: number;
      engagement: number;
      clicks: number;
    };
  };
  variant?: 'generated' | 'preview';
  index?: number;
}

export function AdCard({ variation, variant = 'generated', index = 0 }: AdCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);

  const mockPerformance = {
    views: Math.floor(Math.random() * 10000) + 1000,
    engagement: Math.floor(Math.random() * 500) + 50,
    clicks: Math.floor(Math.random() * 200) + 20,
  };

  const performance = variation.performanceData || mockPerformance;

  return (
    <motion.div
      className="card overflow-hidden"
      initial={{ scale: 0.9, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={{ 
        delay: index * 0.1,
        duration: 0.4,
        ease: [0.22, 1, 0.36, 1]
      }}
      whileHover={{ scale: 1.02 }}
    >
      {/* Visual Asset */}
      <div className="relative mb-4">
        <div className="aspect-square bg-surface rounded-lg overflow-hidden">
          {!imageLoaded && (
            <div className="w-full h-full flex items-center justify-center">
              <div className="animate-spin w-6 h-6 border-2 border-accent border-t-transparent rounded-full"></div>
            </div>
          )}
          <img
            src={variation.visualAssetUrl}
            alt={`Ad variation ${variation.id}`}
            className={`w-full h-full object-cover transition-opacity duration-300 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageLoaded(true)}
          />
        </div>
        
        {variant === 'preview' && (
          <div className="absolute top-2 left-2 bg-accent text-black text-xs px-2 py-1 rounded-full font-semibold">
            Variation {index + 1}
          </div>
        )}
      </div>

      {/* Ad Copy */}
      <div className="mb-4">
        <p className="text-text-primary text-sm leading-relaxed">
          {variation.adCopy}
        </p>
      </div>

      {/* Performance Metrics */}
      {variant === 'generated' && (
        <div className="flex items-center justify-between text-text-secondary text-xs border-t border-white border-opacity-10 pt-4">
          <div className="flex items-center gap-1">
            <Eye size={12} />
            <span>{performance.views.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1">
            <Heart size={12} />
            <span>{performance.engagement}</span>
          </div>
          <div className="flex items-center gap-1">
            <MessageCircle size={12} />
            <span>{Math.floor(performance.engagement * 0.3)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Share size={12} />
            <span>{performance.clicks}</span>
          </div>
        </div>
      )}
    </motion.div>
  );
}
