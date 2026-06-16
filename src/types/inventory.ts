export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  category: string;
  subcategory?: string;
  condition: ItemCondition;
  purchasePrice?: number;
  suggestedPrice: number;
  listedPrice?: number;
  soldPrice?: number;
  status: ItemStatus;
  photos: string[]; // base64 encoded images
  tags: string[];
  notes: string;
  createdAt: string;
  updatedAt: string;
  soldAt?: string;
  platform?: SalesPlatform;
  aiSuggestions?: AISuggestions;
}

export type ItemCondition = 'new' | 'like-new' | 'good' | 'fair' | 'poor';
export type ItemStatus = 'draft' | 'listed' | 'sold' | 'archived';
export type SalesPlatform = 'ebay' | 'facebook' | 'poshmark' | 'mercari' | 'depop' | 'etsy' | 'local' | 'other';

export interface AISuggestions {
  suggestedPrice: { min: number; max: number; recommended: number; reasoning: string };
  suggestedDescription: string;
  suggestedCategory: string;
  suggestedSubcategory?: string;
  suggestedTags: string[];
  marketAnalysis: MarketAnalysis;
  sellingStrategy: SellingStrategy;
  generatedAt: string;
}

export interface MarketAnalysis {
  averagePrice: number;
  priceRange: { min: number; max: number };
  demandLevel: 'high' | 'medium' | 'low';
  competitionLevel: 'high' | 'medium' | 'low';
  bestPlatforms: SalesPlatform[];
  seasonalTrends: string;
  recentSales: RecentSale[];
}

export interface RecentSale {
  platform: SalesPlatform;
  price: number;
  condition: ItemCondition;
  date: string;
  title: string;
  url?: string;
}

export interface SellingStrategy {
  recommendedPlatform: SalesPlatform;
  pricingStrategy: 'competitive' | 'premium' | 'quick-sale';
  timingAdvice: string;
  photoTips: string[];
  descriptionTips: string[];
  shippingAdvice: string;
}

export interface AppSettings {
  openRouterApiKey: string;
  openRouterModel: string;
  defaultCurrency: string;
  autoBackup: boolean;
  theme: 'light' | 'dark' | 'system';
}

export const DEFAULT_SETTINGS: AppSettings = {
  openRouterApiKey: '',
  openRouterModel: 'anthropic/claude-3.5-sonnet',
  defaultCurrency: 'USD',
  autoBackup: true,
  theme: 'system',
};

export const CATEGORIES = [
  { id: 'electronics', name: 'Electronics', icon: 'smartphone', subcategories: ['Phones', 'Laptops', 'Tablets', 'Audio', 'Cameras', 'Gaming', 'Accessories'] },
  { id: 'clothing', name: 'Clothing', icon: 'shirt', subcategories: ['Men', 'Women', 'Kids', 'Shoes', 'Accessories', 'Vintage'] },
  { id: 'home', name: 'Home & Garden', icon: 'home', subcategories: ['Furniture', 'Decor', 'Kitchen', 'Bedding', 'Tools', 'Outdoor'] },
  { id: 'books', name: 'Books & Media', icon: 'book', subcategories: ['Fiction', 'Non-Fiction', 'Textbooks', 'Comics', 'Movies', 'Music', 'Games'] },
  { id: 'sports', name: 'Sports & Outdoors', icon: 'dumbbell', subcategories: ['Fitness', 'Outdoor Gear', 'Team Sports', 'Water Sports', 'Cycling', 'Winter Sports'] },
  { id: 'toys', name: 'Toys & Hobbies', icon: 'puzzle', subcategories: ['Action Figures', 'Board Games', 'LEGO', 'Dolls', 'Collectibles', 'Crafts'] },
  { id: 'beauty', name: 'Health & Beauty', icon: 'sparkles', subcategories: ['Skincare', 'Makeup', 'Hair Care', 'Fragrance', 'Wellness', 'Tools'] },
  { id: 'automotive', name: 'Automotive', icon: 'car', subcategories: ['Parts', 'Accessories', 'Tools', 'Electronics', 'Motorcycle'] },
  { id: 'collectibles', name: 'Collectibles', icon: 'gem', subcategories: ['Coins', 'Stamps', 'Trading Cards', 'Antiques', 'Art', 'Memorabilia'] },
  { id: 'other', name: 'Other', icon: 'package', subcategories: [] },
];

export const CONDITION_LABELS: Record<ItemCondition, string> = {
  'new': 'New with tags',
  'like-new': 'Like new',
  'good': 'Good',
  'fair': 'Fair',
  'poor': 'Poor',
};

export const STATUS_LABELS: Record<ItemStatus, string> = {
  'draft': 'Draft',
  'listed': 'Listed',
  'sold': 'Sold',
  'archived': 'Archived',
};

export const PLATFORM_LABELS: Record<SalesPlatform, string> = {
  'ebay': 'eBay',
  'facebook': 'Facebook Marketplace',
  'poshmark': 'Poshmark',
  'mercari': 'Mercari',
  'depop': 'Depop',
  'etsy': 'Etsy',
  'local': 'Local Sale',
  'other': 'Other',
};