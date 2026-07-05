export interface TransactionHistoryEntry {
  from: string;
  to: string;
  price: number; // in ETH
  timestamp: string;
  txHash?: string;
}

export interface NFTTrait {
  trait_type: string;
  value: string;
}

export interface NFTItem {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  creator: string;
  owner: string;
  price: number; // in ETH
  traits: NFTTrait[];
  category: string;
  likes: number;
  isMinted: boolean;
  transactionHash?: string;
  mintedAt?: string;
  views: number;
  filterName?: string;
  borderStyle?: string;
  signatureText?: string;
  transactionHistory?: TransactionHistoryEntry[];
  coSigners?: string[];
  royaltySplit?: string;
}

export interface MarketCollection {
  id: string;
  name: string;
  category: string;
  floorPrice: number;
  volume24h: number;
  change24h: number;
  itemsCount: number;
  ownersCount: number;
  chartData: { name: string; price: number }[];
}

export interface PricePredictionPoint {
  day: string;
  price: number;
  confidence: number;
}

export interface MarketAnalysisResponse {
  trendDirection: "BULLISH" | "BEARISH" | "NEUTRAL";
  trendExplanation: string;
  riskScore: number;
  rarityImpact: string;
  pricePredictions: PricePredictionPoint[];
  strategicAdvice: "BUY" | "SELL" | "HOLD";
  strategicExplanation: string;
  hotSectors: string[];
}

export interface PromptSuggestionResponse {
  englishPrompt: string;
  suggestedName: string;
  suggestedDescription: string;
  suggestedTraits: NFTTrait[];
}

export interface CustomizationOptions {
  filter: string; // "none" | "cyber" | "vintage" | "persian" | "golden" | "mono"
  border: string; // "none" | "cyber" | "gold" | "glass" | "pixel"
  signature: string;
}
