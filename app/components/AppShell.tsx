'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface AppShellProps {
  children: ReactNode;
  className?: string;
}

export function AppShell({ children, className = '' }: AppShellProps) {
  return (
    <motion.div 
      className={`min-h-screen gradient-bg ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="container max-w-xl mx-auto px-4 py-6">
        <motion.header 
          className="text-center mb-8"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.4 }}
        >
          <h1 className="text-4xl font-bold text-text-primary mb-2">
            AdSparkr
          </h1>
          <p className="text-text-secondary">
            Instantly create and test ad variations for social media
          </p>
        </motion.header>

        <motion.main
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          {children}
        </motion.main>
      </div>
    </motion.div>
  );
}
