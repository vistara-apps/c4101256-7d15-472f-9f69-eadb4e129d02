'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ConnectWallet } from '@coinbase/onchainkit/wallet';
import { AppShell } from './components/AppShell';
import { ImageUploader } from './components/ImageUploader';
import { AdCard } from './components/AdCard';
import { CreditCounter } from './components/CreditCounter';
import { CTAButton } from './components/CTAButton';
import { AnalyticsChart } from './components/AnalyticsChart';
import { CreditPurchase } from './components/CreditPurchase';
import { useUser } from './hooks/useUser';
import { generateAdCopy, generateImageVariations, analyzeImageForDescription } from './lib/ai';
import { storage } from './lib/storage';
import { AdCampaign, AdVariation, CreditPack } from './types';
import { Sparkles, TrendingUp, Zap } from 'lucide-react';

export default function Home() {
  const { user, isConnected, spendCredits, addCredits } = useUser();
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [currentCampaign, setCurrentCampaign] = useState<AdCampaign | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showCreditPurchase, setShowCreditPurchase] = useState(false);
  const [selectedVariations, setSelectedVariations] = useState(3);

  const handleImageUpload = (file: File) => {
    setUploadedImage(file);
    setCurrentCampaign(null);
  };

  const handleGenerateAds = async () => {
    if (!uploadedImage || !user || user.credits < selectedVariations) {
      return;
    }

    setIsGenerating(true);

    try {
      // Spend credits
      const success = spendCredits(selectedVariations);
      if (!success) {
        throw new Error('Insufficient credits');
      }

      // Analyze uploaded image
      const productDescription = await analyzeImageForDescription(uploadedImage);

      // Generate ad copy and image variations
      const [adCopies, imageVariations] = await Promise.all([
        generateAdCopy(productDescription, selectedVariations),
        generateImageVariations(URL.createObjectURL(uploadedImage), selectedVariations)
      ]);

      // Create ad variations
      const variations: AdVariation[] = adCopies.map((copy, index) => ({
        variationId: `var_${Date.now()}_${index}`,
        campaignId: `campaign_${Date.now()}`,
        adCopy: copy.text,
        visualAssetUrl: imageVariations[index]?.url || URL.createObjectURL(uploadedImage),
        platform: 'tiktok',
      }));

      // Create campaign
      const campaign: AdCampaign = {
        campaignId: `campaign_${Date.now()}`,
        userId: user.walletAddress,
        originalImage: URL.createObjectURL(uploadedImage),
        generatedVariations: variations,
        status: 'completed',
        createdAt: new Date().toISOString(),
      };

      // Save campaign
      storage.saveCampaign({
        id: campaign.campaignId,
        userId: campaign.userId,
        originalImage: campaign.originalImage,
        variations: campaign.generatedVariations,
        createdAt: campaign.createdAt,
        status: campaign.status,
      });

      setCurrentCampaign(campaign);
    } catch (error) {
      console.error('Error generating ads:', error);
      // Refund credits on error
      addCredits(selectedVariations);
    }

    setIsGenerating(false);
  };

  const handleCreditPurchase = (pack: CreditPack) => {
    // Simulate credit purchase
    addCredits(pack.credits);
    setShowCreditPurchase(false);
    
    // In a real implementation, this would integrate with Base wallet
    console.log(`Purchasing ${pack.credits} credits for ${pack.price} ETH`);
  };

  const mockAnalyticsData = currentCampaign?.generatedVariations.map((variation, index) => ({
    name: `Var ${index + 1}`,
    views: Math.floor(Math.random() * 5000) + 1000,
    engagement: Math.floor(Math.random() * 300) + 50,
    clicks: Math.floor(Math.random() * 100) + 20,
  })) || [];

  if (!isConnected) {
    return (
      <AppShell>
        <motion.div 
          className="text-center py-12"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          <div className="card max-w-md mx-auto">
            <Sparkles size={48} className="mx-auto text-accent mb-4" />
            <h2 className="text-2xl font-bold text-text-primary mb-4">
              Welcome to AdSparkr
            </h2>
            <p className="text-text-secondary mb-6">
              Connect your Base wallet to start creating AI-powered ad variations
            </p>
            <ConnectWallet className="w-full" />
          </div>
        </motion.div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Credit Counter */}
        <CreditCounter
          credits={user?.credits || 0}
          onBuyCredits={() => setShowCreditPurchase(true)}
          isLow={(user?.credits || 0) < 3}
        />

        {/* Image Upload */}
        <ImageUploader
          onImageUpload={handleImageUpload}
          isLoading={isGenerating}
        />

        {/* Generation Controls */}
        {uploadedImage && !currentCampaign && (
          <motion.div 
            className="card space-y-4"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.25 }}
          >
            <div className="flex justify-between items-center">
              <h3 className="text-text-primary font-semibold">Ad Variations</h3>
              <select
                value={selectedVariations}
                onChange={(e) => setSelectedVariations(Number(e.target.value))}
                className="input w-24"
              >
                <option value={3}>3 ads</option>
                <option value={4}>4 ads</option>
                <option value={5}>5 ads</option>
              </select>
            </div>
            
            <CTAButton
              onClick={handleGenerateAds}
              disabled={!user || user.credits < selectedVariations}
              loading={isGenerating}
              className="text-lg py-4"
            >
              <Sparkles size={20} />
              {isGenerating ? 'Generating Ads...' : `Generate ${selectedVariations} Ad Variations`}
              <span className="text-sm opacity-75">({selectedVariations} credits)</span>
            </CTAButton>
          </motion.div>
        )}

        {/* Generated Ads */}
        <AnimatePresence>
          {currentCampaign && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp size={20} className="text-accent" />
                <h2 className="text-xl font-semibold text-text-primary">
                  Your Ad Variations
                </h2>
              </div>

              <div className="grid gap-4 mb-6">
                {currentCampaign.generatedVariations.map((variation, index) => (
                  <AdCard
                    key={variation.variationId}
                    variation={variation}
                    variant="preview"
                    index={index}
                  />
                ))}
              </div>

              {/* Performance Analytics */}
              <AnalyticsChart data={mockAnalyticsData} />

              {/* Actions */}
              <div className="flex gap-4 mt-6">
                <CTAButton
                  onClick={() => {
                    setCurrentCampaign(null);
                    setUploadedImage(null);
                  }}
                  variant="secondary"
                  className="flex-1"
                >
                  Create New Campaign
                </CTAButton>
                <CTAButton
                  onClick={handleGenerateAds}
                  disabled={!user || user.credits < selectedVariations}
                  className="flex-1"
                >
                  <Zap size={16} />
                  Generate More
                </CTAButton>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Credit Purchase Modal */}
        <AnimatePresence>
          {showCreditPurchase && (
            <CreditPurchase
              isOpen={showCreditPurchase}
              onClose={() => setShowCreditPurchase(false)}
              onPurchase={handleCreditPurchase}
            />
          )}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}
