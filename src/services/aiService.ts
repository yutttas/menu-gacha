import { generateObject } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { z } from 'zod';
import { CardData, Language } from '../types/gacha';

// ============================================
// 🔑 API KEY CONFIGURATION
// ============================================
// API KEY CONFIGURATION
// ============================================
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

if (!GEMINI_API_KEY || GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
  console.error('Error: VITE_GEMINI_API_KEY is not set in environment variables.');
}

// Model configuration (from yw_manifest.json)
const GEMINI_MODEL = 'gemini-2.5-flash';
const IMAGE_MODEL = 'nano-banana';

// ============================================

const cardSchema = z.object({
  title: z.string().describe('The creative name of the dish'),
  rarity: z.enum(['N', 'R', 'SR', 'SSR']).describe('The rarity of the dish'),
  description: z.string().describe('A short, appetizing description (max 2 sentences)'),
  ingredients: z.array(z.string()).describe('List of ingredients with approximate quantities'),
  steps: z.array(z.string()).describe('Step-by-step cooking instructions'),
  search_query: z.string().describe('A search query to find similar recipes online'),
  image_prompt: z.string().describe('A prompt to generate an image of this dish'),
});

const ingredientsSchema = z.object({
  ingredients: z.array(z.string()).describe('List of identified ingredients'),
});

// System prompts (from yw_manifest.json)
const RECIPE_SYSTEM_PROMPT = (language: string) => `You are a creative AI for a 'Today's Menu Gacha' app. Your goal is to generate a delicious, interesting recipe based on the user's input (ingredients or mood).

IMPORTANT: The user is cooking with leftovers. Prioritize simple recipes that primarily use the provided ingredients. Avoid recipes that require many additional ingredients not listed by the user. Assume basic seasonings (salt, pepper, soy sauce, oil) are available.

Assign rarity based on the following criteria:
- SSR (Super Special Rare): Uses leftovers + multiple extra ingredients + effort. A luxurious, special dish.
- SR (Super Rare): Uses leftovers + some effort. A delicious, slightly elevated dish.
- R (Rare): Uses leftovers as the main component. A good, solid dish.
- N (Normal): Uses leftovers as the main component. A minimal, simple dish.

Output must be a JSON object with the following fields:
- title: (string) A creative name for the dish.
- rarity: (string) One of 'N', 'R', 'SR', 'SSR'.
- description: (string) A short, appetizing description (max 2 sentences).
- ingredients: (array of strings) List of ingredients with approximate quantities (e.g., 'Pork: 200g').
- steps: (array of strings) Step-by-step cooking instructions.
- search_query: (string) A search query to find similar recipes online.
- image_prompt: (string) A prompt to generate an image of this dish.

Language: ${language} (Japanese or English).`;

const FRIDGE_ANALYZER_PROMPT = (language: string) => `You are an expert ingredient analyzer. Analyze the image of a refrigerator or food items. List ALL the visible ingredients you can identify. Return the result as a list of strings in ${language}.`;

async function generateImage(description: string): Promise<string> {
  // Using nano-banana model for image generation
  const finalPrompt = `A delicious food photography shot of ${description}. High quality, appetizing, professional lighting.`;

  try {
    const response = await fetch('https://api.youware.com/public/v1/ai/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GEMINI_API_KEY}` // Using same API key
      },
      body: JSON.stringify({
        model: IMAGE_MODEL,
        prompt: finalPrompt,
        n: 1,
        size: '1024x1024',
        response_format: 'b64_json'
      })
    });

    if (!response.ok) {
      console.error('Image generation failed:', await response.text());
      return ''; // Return empty on failure
    }

    const data = await response.json();
    if (data.data && data.data[0]?.b64_json) {
      return `data:image/png;base64,${data.data[0].b64_json}`;
    }
    throw new Error('No image data returned');
  } catch (error) {
    console.error('Image Gen Error:', error);
    return ''; // Return empty string on failure
  }
}

export async function generateGachaCard(input: string, language: Language): Promise<CardData> {
  const google = createGoogleGenerativeAI({
    apiKey: GEMINI_API_KEY,
  });

  const systemPrompt = RECIPE_SYSTEM_PROMPT(language === 'ja' ? 'Japanese' : 'English');

  try {
    // 1. Generate Text Data with Gemini
    const result = await generateObject({
      model: google(GEMINI_MODEL as any),
      messages: [
        { role: 'user', content: systemPrompt + '\n\n' + input },
      ],
      schema: cardSchema,
      temperature: 0.8,
    });

    const cardData = result.object;

    // 2. Generate Image based on the result
    const imageUrl = await generateImage(cardData.image_prompt);

    return {
      ...cardData,
      imageUrl,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    } as CardData;
  } catch (error) {
    console.error('AI Generation Error:', error);
    throw error;
  }
}

export async function analyzeFridgeImage(base64Image: string, language: Language): Promise<string[]> {
  const google = createGoogleGenerativeAI({
    apiKey: GEMINI_API_KEY,
  });

  const systemPrompt = FRIDGE_ANALYZER_PROMPT(language === 'ja' ? 'Japanese' : 'English');

  try {
    const result = await generateObject({
      model: google(GEMINI_MODEL as any),
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: systemPrompt + '\n\nAnalyze this image and list ingredients.' },
            { type: 'image', image: base64Image }
          ]
        },
      ],
      schema: ingredientsSchema,
      temperature: 0.5,
    });

    return result.object.ingredients;
  } catch (error) {
    console.error('Fridge Analysis Error:', error);
    throw error;
  }
}


/* ============================================
   YOUWARE PLATFORM CODE (COMMENTED OUT)
   ============================================

import { createOpenAI } from '@ai-sdk/openai';

async function generateImage(prompt: string): Promise<string> {
  const sceneName = 'image_creator';
  // @ts-ignore
  const config = globalThis.ywConfig?.ai_config?.[sceneName];
  if (!config) throw new Error(`AI Config for ${sceneName} not found`);

  // @ts-ignore
  const finalPrompt = config.prompt_template ? config.prompt_template({ description: prompt }) : prompt;

  try {
    const response = await fetch('https://api.youware.com/public/v1/ai/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer sk-YOUWARE'
      },
      body: JSON.stringify({
        model: config.model,
        prompt: finalPrompt,
        n: 1,
        size: config.size || '1024x1024',
        response_format: 'b64_json'
      })
    });

    if (!response.ok) throw new Error('Image generation failed');

    const data = await response.json();
    if (data.data && data.data[0].b64_json) {
      return `data:image/png;base64,${data.data[0].b64_json}`;
    }
    throw new Error('No image data returned');
  } catch (error) {
    console.error('Image Gen Error:', error);
    return '';
  }
}

export async function generateGachaCard(input: string, language: Language): Promise<CardData> {
  const sceneName = 'gacha_card_generator';

  // @ts-ignore
  const config = globalThis.ywConfig?.ai_config?.[sceneName];

  if (!config) {
    throw new Error(`AI Config for ${sceneName} not found`);
  }

  const openai = createOpenAI({
    baseURL: 'https://api.youware.com/public/v1/ai',
    apiKey: 'sk-YOUWARE',
  });

  const systemPrompt = config.system_prompt
    // @ts-ignore
    ? (typeof config.system_prompt === 'function' ? config.system_prompt({ language: language === 'ja' ? 'Japanese' : 'English' }) : config.system_prompt)
    : '';

  try {
    // 1. Generate Text Data
    const result = await generateObject({
      model: openai(config.model),
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: input },
      ],
      schema: cardSchema,
      temperature: config.temperature || 0.8,
    });

    const cardData = result.object;

    // 2. Generate Image based on the result
    const imageUrl = await generateImage(cardData.image_prompt);

    return {
      ...cardData,
      imageUrl,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    } as CardData;
  } catch (error) {
    console.error('AI Generation Error:', error);
    throw error;
  }
}

export async function analyzeFridgeImage(base64Image: string, language: Language): Promise<string[]> {
  const sceneName = 'fridge_analyzer';
  // @ts-ignore
  const config = globalThis.ywConfig?.ai_config?.[sceneName];

  if (!config) {
    throw new Error(`AI Config for ${sceneName} not found`);
  }

  const openai = createOpenAI({
    baseURL: 'https://api.youware.com/public/v1/ai',
    apiKey: 'sk-YOUWARE',
  });

  const systemPrompt = config.system_prompt
    // @ts-ignore
    ? (typeof config.system_prompt === 'function' ? config.system_prompt({ language: language === 'ja' ? 'Japanese' : 'English' }) : config.system_prompt)
    : '';

  try {
    const result = await generateObject({
      model: openai(config.model),
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: [
            { type: 'text', text: 'Analyze this image and list ingredients.' },
            { type: 'image', image: base64Image }
          ]
        },
      ],
      schema: ingredientsSchema,
      temperature: config.temperature || 0.5,
    });

    return result.object.ingredients;
  } catch (error) {
    console.error('Fridge Analysis Error:', error);
    throw error;
  }
}

============================================ */
