import React from 'react';
import { useGachaStore } from '../store/gachaStore';
import { Languages } from 'lucide-react';

export const Header: React.FC = () => {
  const { language, setLanguage } = useGachaStore();

  return (
    <header className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-50">
      <h1 className="text-xl font-bold text-slate-800 drop-shadow-sm">
        {language === 'ja' ? '今日の献立ガチャ' : 'Today\'s Menu Gacha'}
      </h1>
      <button
        onClick={() => setLanguage(language === 'ja' ? 'en' : 'ja')}
        className="flex items-center gap-2 bg-white/50 backdrop-blur-md px-3 py-1.5 rounded-full text-slate-700 hover:bg-white/80 transition-colors border border-slate-200"
      >
        <Languages size={18} />
        <span className="text-sm font-medium">{language === 'ja' ? 'JP' : 'EN'}</span>
      </button>
    </header>
  );
};
