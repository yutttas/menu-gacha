# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

"Today's Menu Gacha" (今日の献立ガチャ) - An AI-powered recipe generation app that solves the daily "what to eat" problem by generating recipe cards with AI-generated food imagery, presented in a gacha (lottery) format.

## Development Commands

```bash
# Install dependencies
npm install

# Start development server (http://127.0.0.1:5173)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Core Architecture

### State Management Flow

The app uses **Zustand** with localStorage persistence for state management. The main flow is:

1. **Input Phase** (`phase: 'input'`) - User enters ingredients or mood, or uploads fridge image
2. **Opening Phase** (`phase: 'opening'`) - Gacha pack opening animation while AI generates recipe
3. **Result Phase** (`phase: 'result'`) - Display generated recipe card with image
4. **History Phase** (`phase: 'history'`) - View saved recipes from localStorage

State is managed in `src/store/gachaStore.ts`:
- Only `history` and `language` are persisted to localStorage
- Phase transitions control which screen component is rendered in `App.tsx`
- All screens access the same global store via `useGachaStore()` hook

### AI Integration Architecture

The app uses **Youware AI SDK** (a custom SDK wrapping OpenAI-compatible APIs) with three distinct AI "scenes" configured in `yw_manifest.json`:

1. **gacha_card_generator** - Generates recipe JSON (title, rarity, ingredients, steps, etc.)
   - Uses `gemini-2.5-flash` model via `generateObject()` from `ai` SDK
   - Structured output validated with Zod schema

2. **image_creator** - Generates food photography from recipe description
   - Uses `nano-banana` model (image generation)
   - Direct fetch to Youware API endpoint

3. **fridge_analyzer** - Analyzes uploaded fridge images to identify ingredients
   - Uses `gemini-2.5-flash` with vision capabilities
   - Returns structured list of ingredients

**Key file:** `src/services/aiService.ts` - All AI calls go through this service
- Reads config from `globalThis.ywConfig` (injected by `@youware/vite-plugin-react`)
- System prompts are defined in `yw_manifest.json` and can use template variables like `${language}`
- API endpoint: `https://api.youware.com/public/v1/ai`
- API key: `sk-YOUWARE` (special Youware platform token)

### Youware Platform Integration

This app is built for the **Youware platform**, which provides:
- **Vite Plugin** (`@youware/vite-plugin-react`) - Injects `yw_manifest.json` config into `globalThis.ywConfig`
- **AI API Gateway** - Unified API endpoint for multiple AI providers (OpenAI, Gemini, etc.)
- **Manifest-Driven Config** - AI models, prompts, and parameters defined in `yw_manifest.json`

When modifying AI behavior:
1. Edit `yw_manifest.json` to change models, prompts, or parameters
2. Access config in code via `globalThis.ywConfig.ai_config[sceneName]`
3. Template variables in prompts (like `${language}`) are NOT auto-replaced - handle in code

### Rarity System Logic

Recipes are assigned rarity based on complexity and ingredient requirements:
- **SSR** - Luxurious dish using leftovers + extra ingredients + effort
- **SR** - Delicious dish using leftovers + some effort
- **R** - Good dish using leftovers as main component
- **N** - Simple, minimal dish using leftovers only

The AI model (not frontend code) assigns rarity based on system prompt instructions in `yw_manifest.json`.

## Tech Stack

- **React 18.3.1** + **TypeScript 5.8.3**
- **Vite 7.0.0** - Build tool with Youware plugin
- **Tailwind CSS 3.4.17** - Utility-first styling
- **Framer Motion 11.0.8** - Animations and transitions
- **Zustand 4.4.7** - State management with persistence
- **AI SDK 4.3.16** - Structured AI outputs with `generateObject()`
- **Zod 3.25.67** - Schema validation for AI responses

## Component Structure

All screens are top-level components in `src/components/`:
- `InputScreen.tsx` - Ingredient input or fridge image upload
- `PackScreen.tsx` - Gacha pack opening animation (shown while AI generates)
- `ResultScreen.tsx` - Display recipe card with save functionality
- `HistoryScreen.tsx` - Grid view of saved recipes from localStorage
- `Header.tsx` - Language toggle and history navigation

Screens are rendered conditionally in `App.tsx` based on `phase` state, with AnimatePresence for transitions.

## Key Type Definitions

`src/types/gacha.ts`:
```typescript
type Rarity = 'N' | 'R' | 'SR' | 'SSR';
type AppPhase = 'input' | 'opening' | 'result' | 'history';
type Language = 'ja' | 'en';

interface CardData {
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
```

## Bilingual Support

- Language toggle in Header switches between Japanese (`ja`) and English (`en`)
- Language state stored in Zustand and persisted to localStorage
- Language is passed to AI service calls to generate responses in correct language
- System prompts in `yw_manifest.json` use `${language}` placeholder (must be replaced in code)

## Important Notes

- **Leftover-First Philosophy**: AI is prompted to prioritize recipes using provided ingredients to minimize shopping
- **Image Generation**: Uses base64 encoded images returned from Youware API
- **No Routing**: Single-page app with phase-based screen switching (no react-router used despite being installed)
- **Mobile-First**: UI optimized for touch interactions with fridge-inspired design
- **No Tests**: No test framework configured in this template
