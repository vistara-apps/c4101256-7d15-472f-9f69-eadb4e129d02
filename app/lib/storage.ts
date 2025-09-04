// Simple client-side storage for demo purposes
// In production, this would be replaced with a proper database

export interface StoredUser {
  walletAddress: string;
  credits: number;
  campaigns: string[];
}

export interface StoredCampaign {
  id: string;
  userId: string;
  originalImage: string;
  variations: any[];
  createdAt: string;
  status: string;
}

class LocalStorage {
  private getItem(key: string): any {
    if (typeof window === 'undefined') return null;
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  }

  private setItem(key: string, value: any): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(value));
  }

  getUser(walletAddress: string): StoredUser | null {
    const users = this.getItem('adsparkr_users') || {};
    return users[walletAddress] || null;
  }

  saveUser(user: StoredUser): void {
    const users = this.getItem('adsparkr_users') || {};
    users[user.walletAddress] = user;
    this.setItem('adsparkr_users', users);
  }

  createUser(walletAddress: string): StoredUser {
    const user: StoredUser = {
      walletAddress,
      credits: 3, // Free starter credits
      campaigns: [],
    };
    this.saveUser(user);
    return user;
  }

  updateUserCredits(walletAddress: string, credits: number): void {
    const user = this.getUser(walletAddress) || this.createUser(walletAddress);
    user.credits = credits;
    this.saveUser(user);
  }

  getCampaign(campaignId: string): StoredCampaign | null {
    const campaigns = this.getItem('adsparkr_campaigns') || {};
    return campaigns[campaignId] || null;
  }

  saveCampaign(campaign: StoredCampaign): void {
    const campaigns = this.getItem('adsparkr_campaigns') || {};
    campaigns[campaign.id] = campaign;
    this.setItem('adsparkr_campaigns', campaigns);

    // Add to user's campaigns
    const user = this.getUser(campaign.userId);
    if (user && !user.campaigns.includes(campaign.id)) {
      user.campaigns.push(campaign.id);
      this.saveUser(user);
    }
  }

  getUserCampaigns(walletAddress: string): StoredCampaign[] {
    const user = this.getUser(walletAddress);
    if (!user) return [];

    const campaigns = this.getItem('adsparkr_campaigns') || {};
    return user.campaigns.map(id => campaigns[id]).filter(Boolean);
  }
}

export const storage = new LocalStorage();
