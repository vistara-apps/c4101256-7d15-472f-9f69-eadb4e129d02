'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { storage, StoredUser } from '../lib/storage';

export function useUser() {
  const { address, isConnected } = useAccount();
  const [user, setUser] = useState<StoredUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isConnected && address) {
      // Load or create user
      let userData = storage.getUser(address);
      if (!userData) {
        userData = storage.createUser(address);
      }
      setUser(userData);
    } else {
      setUser(null);
    }
    setLoading(false);
  }, [address, isConnected]);

  const updateCredits = (newCredits: number) => {
    if (address && user) {
      storage.updateUserCredits(address, newCredits);
      setUser(prev => prev ? { ...prev, credits: newCredits } : null);
    }
  };

  const addCredits = (amount: number) => {
    if (user) {
      const newCredits = user.credits + amount;
      updateCredits(newCredits);
    }
  };

  const spendCredits = (amount: number): boolean => {
    if (user && user.credits >= amount) {
      const newCredits = user.credits - amount;
      updateCredits(newCredits);
      return true;
    }
    return false;
  };

  return {
    user,
    loading,
    isConnected,
    updateCredits,
    addCredits,
    spendCredits,
  };
}
