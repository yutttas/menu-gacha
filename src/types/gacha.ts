export type Rarity = 'N' | 'R' | 'SR' | 'SSR';

export interface CardData {
  id: string;
  timestamp: number;
  title: string;
  rarity: Rarity;
  description: string;
  ingredients: string[];
  steps: string[];
  search_query: string;
  image_prompt: string;
  imageUrl?: string;
}

export type AppPhase = 'input' | 'opening' | 'result' | 'history';

export type Language = 'ja' | 'en';
