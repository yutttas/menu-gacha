# YOUWARE.md - Today's Menu Gacha

## Project Overview
"Today's Menu Gacha" (今日の献立ガチャ) is a React application that solves the daily "what to eat" problem. It uses AI to generate delicious recipe ideas presented as trading cards, complete with AI-generated food imagery.

## Key Features
- **AI-Powered Recipe Generation**: Uses OpenAI (via Youware AI SDK) to generate unique recipes based on ingredients or mood.
- **Fridge Image Analysis**: Users can upload a photo of their fridge, and the AI will automatically identify ingredients to use in the recipe.
- **Leftover Optimization**: The AI is instructed to prioritize recipes that use the provided ingredients, minimizing the need for extra shopping.
- **Detailed Recipe Info**: Provides a list of ingredients (with quantities) and step-by-step cooking instructions.
- **AI Image Generation**: Automatically generates appetizing images for each recipe using `gpt-image-1`.
- **Gacha Mechanics**: Simulates the excitement of opening a menu pack.
- **Fridge UI**: The input screen is designed to look like a refrigerator, enhancing the thematic experience.
- **History & Saving**: Users can save their favorite recipes and view their history of generated menus.
- **Friendly Design**: Uses rounded, friendly fonts (Zen Maru Gothic, Quicksand) for a welcoming atmosphere.
- **Rarity System**: Assigns rarity based on complexity and luxury:
    -   **SSR**: Luxurious dish using leftovers + extra ingredients + effort.
    -   **SR**: Delicious dish using leftovers + some effort.
    -   **R**: Good dish using leftovers as main.
    -   **N**: Simple, minimal dish using leftovers.
- **Bilingual Support**: Toggles between Japanese and English.
- **Mobile-First Design**: Optimized for touch interactions with a clean, fridge-inspired UI.

## Architecture
- **Frontend**: React 18, TypeScript, Vite.
- **Styling**: Tailwind CSS for styling, Framer Motion for animations.
- **State Management**: Zustand for managing app flow (Input -> Opening -> Result) and data.
- **Persistence**: Uses `localStorage` via Zustand middleware to save history.
- **AI Integration**: `src/services/aiService.ts` handles calls to the Youware AI API using the `ai` SDK.
- **Configuration**: `yw_manifest.json` defines the AI model and system prompt.

## Development Commands
- **Install dependencies**: `npm install`
- **Start dev server**: `npm run dev`
- **Build for production**: `npm run build`
- **Preview build**: `npm run preview`

## Project Structure
- `src/components/`: UI components for each screen (Input, Pack, Result, History) and Header.
- `src/store/`: Zustand store definition.
- `src/types/`: TypeScript definitions for Card Data and App State.
- `src/services/`: AI integration logic (Text + Image generation + Image Analysis).

## AI Configuration
The AI behavior is configured in `yw_manifest.json`.
- `gacha_card_generator`: Generates recipe text (Title, Description, Ingredients, Steps).
- `image_creator`: Generates the food image based on the recipe description.
- `fridge_analyzer`: Analyzes images to identify ingredients.

## Future Improvements
- **Shopping List**: Generate a shopping list from the recipe.
- **Share Functionality**: Share the recipe card image on social media.
