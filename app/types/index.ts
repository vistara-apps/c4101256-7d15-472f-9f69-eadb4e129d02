export interface User {
  userId: string;
  walletAddress: string;
  credits: number;
  socialAccountConnected: boolean;
}

export interface AdCampaign {
  campaignId: string;
  userId: string;
  originalImage: string;
  generatedVariations: AdVariation[];
  status: 'generating' | 'completed' | 'posted' | 'failed';
  createdAt: string;
  performanceMetrics?: PerformanceMetrics;
}

export interface AdVariation {
  variationId: string;
  campaignId: string;
  adCopy: string;
  visualAssetUrl: string;
  platform: 'tiktok' | 'instagram';
  postedAt?: string;
  performanceData?: {
    views: number;
    engagement: number;
    clicks: number;
  };
}

export interface PerformanceMetrics {
  totalViews: number;
  totalEngagement: number;
  bestPerforming: string;
  worstPerforming: string;
}

export interface CreditPack {
  id: string;
  name: string;
  credits: number;
  price: number;
  popular?: boolean;
}
