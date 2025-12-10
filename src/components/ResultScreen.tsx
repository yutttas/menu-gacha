import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGachaStore } from '../store/gachaStore';
import { Search, RotateCcw, ChefHat, Utensils, ListOrdered, Bookmark, Check, Info, ArrowLeft } from 'lucide-react';
import { Rarity } from '../types/gacha';

const rarityColors: Record<Rarity, string> = {
  N: 'text-slate-500 border-slate-200',
  R: 'text-emerald-600 border-emerald-200',
  SR: 'text-amber-500 border-amber-200',
  SSR: 'text-rose-500 border-rose-200',
};

const rarityBg: Record<Rarity, string> = {
  N: 'bg-slate-50',
  R: 'bg-emerald-50',
  SR: 'bg-amber-50',
  SSR: 'bg-rose-50',
};

const rarityDescriptions: Record<Rarity, { ja: string; en: string }> = {
  SSR: {
    ja: '残り物＋追加食材＋手間をかけた贅沢な一品。',
    en: 'Luxurious dish using leftovers + extra ingredients + effort.',
  },
  SR: {
    ja: '残り物＋ひと手間で作れる美味しい一品。',
    en: 'Delicious dish using leftovers + a little effort.',
  },
  R: {
    ja: '残り物をメインにした美味しい料理。',
    en: 'Delicious dish mainly using leftovers.',
  },
  N: {
    ja: '残り物を使ったシンプルでミニマルな料理。',
    en: 'Simple and minimal dish using leftovers.',
  },
};

export const ResultScreen: React.FC = () => {
  const { cardData, reset, language, history, addToHistory, removeFromHistory, isHistoryView, setPhase } = useGachaStore();
  const [showRarityInfo, setShowRarityInfo] = useState(false);

  if (!cardData) return null;

  const isSaved = history.some(c => c.id === cardData.id);

  const handleSearch = () => {
    const query = encodeURIComponent(cardData.search_query);
    window.open(`https://www.google.com/search?q=${query}`, '_blank');
  };

  const handleSave = () => {
    if (isSaved) {
      if (confirm(language === 'ja' ? '保存済みから削除しますか？' : 'Remove from saved?')) {
        removeFromHistory(cardData.id);
      }
    } else {
      addToHistory(cardData);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-md px-4 z-10 pb-10">
      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', damping: 20, duration: 0.6 }}
        className="w-full bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100"
      >
        {/* Card Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white">
          <div className="relative">
            <button
              onClick={() => setShowRarityInfo(!showRarityInfo)}
              className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1 transition-transform active:scale-95 ${rarityColors[cardData.rarity]} ${rarityBg[cardData.rarity]}`}
            >
              {cardData.rarity}
              <Info size={12} className="opacity-50" />
            </button>
            
            <AnimatePresence>
              {showRarityInfo && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute top-full left-0 mt-2 w-64 bg-slate-800 text-white text-xs p-3 rounded-xl shadow-xl z-50 text-left"
                >
                  <div className="font-bold mb-1 text-slate-300">
                    {cardData.rarity} Rank
                  </div>
                  <p className="leading-relaxed">
                    {rarityDescriptions[cardData.rarity][language]}
                  </p>
                  <div className="absolute -top-1 left-4 w-2 h-2 bg-slate-800 transform rotate-45" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <span className="text-xs font-bold text-slate-400 tracking-widest">
            RECIPE CARD
          </span>
        </div>

        {/* Image Area */}
        <div className="w-full aspect-video bg-slate-100 relative overflow-hidden">
          {cardData.imageUrl ? (
            <img 
              src={cardData.imageUrl} 
              alt={cardData.title} 
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-300">
              <ChefHat size={48} />
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="p-6">
          <div className="flex justify-between items-start gap-4 mb-2">
            <h2 className="text-2xl font-bold text-slate-800 leading-tight flex-1">
              {cardData.title}
            </h2>
            <button
              onClick={handleSave}
              className={`p-2 rounded-full transition-colors ${
                isSaved 
                  ? 'bg-orange-100 text-orange-500' 
                  : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
              }`}
            >
              {isSaved ? <Check size={20} /> : <Bookmark size={20} />}
            </button>
          </div>
          
          <p className="text-slate-500 text-sm mb-6">
            {cardData.description}
          </p>

          {/* Ingredients Section */}
          <div className="bg-orange-50/50 rounded-xl p-4 mb-4 border border-orange-100">
            <div className="flex items-center gap-2 mb-3">
              <Utensils size={16} className="text-orange-500" />
              <h3 className="text-xs font-bold text-orange-500 uppercase tracking-wider">
                {language === 'ja' ? '必要な材料' : 'INGREDIENTS'}
              </h3>
            </div>
            <ul className="space-y-1.5">
              {cardData.ingredients.map((ingredient, index) => (
                <li key={index} className="text-slate-700 text-sm flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-300 mt-1.5 shrink-0" />
                  <span>{ingredient}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Steps Section */}
          <div className="bg-slate-50 rounded-xl p-4 mb-6 border border-slate-100">
            <div className="flex items-center gap-2 mb-3">
              <ListOrdered size={16} className="text-slate-500" />
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                {language === 'ja' ? '作り方' : 'INSTRUCTIONS'}
              </h3>
            </div>
            <ol className="space-y-3">
              {cardData.steps.map((step, index) => (
                <li key={index} className="text-slate-700 text-sm flex gap-3">
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-slate-200 text-slate-600 text-xs font-bold shrink-0 mt-0.5">
                    {index + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <button
            onClick={handleSearch}
            className="w-full flex items-center justify-center gap-2 bg-white border border-slate-200 text-slate-700 py-3 rounded-xl font-bold hover:bg-slate-50 transition-colors"
          >
            <Search size={18} />
            {language === 'ja' ? '類似レシピを検索' : 'Search Similar Recipes'}
          </button>
        </div>
      </motion.div>

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        onClick={isHistoryView ? () => setPhase('history') : reset}
        className="mt-6 flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors px-6 py-3 font-medium"
      >
        {isHistoryView ? (
          <>
            <ArrowLeft size={18} />
            {language === 'ja' ? 'コレクションに戻る' : 'Back to Collection'}
          </>
        ) : (
          <>
            <RotateCcw size={18} />
            {language === 'ja' ? 'もう一度回す' : 'Spin Again'}
          </>
        )}
      </motion.button>
    </div>
  );
};
