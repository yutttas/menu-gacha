import React, { useRef, useState } from 'react';
import { useGachaStore } from '../store/gachaStore';
import { generateGachaCard, analyzeFridgeImage } from '../services/aiService';
import { Sparkles, Loader2, History, Camera } from 'lucide-react';

export const InputScreen: React.FC = () => {
  const { input, setInput, language, setPhase, setCardData, isLoading, setIsLoading } = useGachaStore();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSpin = async () => {
    if (!input.trim()) return;
    
    setIsLoading(true);
    try {
      const data = await generateGachaCard(input, language);
      setCardData(data);
      setPhase('opening');
    } catch (error) {
      console.error(error);
      alert(language === 'ja' ? 'エラーが発生しました。もう一度お試しください。' : 'An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => resolve(event.target?.result as string);
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(file);
      });

      const ingredients = await analyzeFridgeImage(base64, language);
      
      if (ingredients.length === 0) {
        alert(language === 'ja' ? '画像内に残り物は見つかりませんでした。' : 'No leftovers found in the image.');
      } else {
        // Append ingredients to input
        const newIngredients = ingredients.join('、');
        setInput(input ? `${input}、${newIngredients}` : newIngredients);
      }
    } catch (error) {
      console.error(error);
      alert(language === 'ja' ? '画像の解析に失敗しました。' : 'Failed to analyze image.');
    } finally {
      setIsAnalyzing(false);
      // Reset file input
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-md px-6 z-10">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-slate-800 mb-2">
          {language === 'ja' ? '冷蔵庫になにがある？' : 'What\'s in the fridge?'}
        </h2>
        <p className="text-slate-600">
          {language === 'ja' 
            ? '食材や気分を入力してね' 
            : 'Enter ingredients or mood'}
        </p>
      </div>

      {/* Fridge Input Container */}
      <div className="relative w-full mb-6 group">
        {/* Fridge Body */}
        <div className="w-full bg-white rounded-[2rem] border-4 border-slate-200 shadow-2xl relative overflow-hidden transition-transform duration-300 hover:scale-[1.02]">
          {/* Fridge Top (Freezer line) */}
          <div className="absolute top-0 left-0 right-0 h-16 border-b-4 border-slate-100 bg-slate-50/50 z-0" />
          
          {/* Handle */}
          <div className="absolute top-24 right-4 w-3 h-24 bg-slate-200 rounded-full shadow-inner z-10" />

          {/* Input Area (Shelves) */}
          <div className="relative z-0 pt-20 pb-6 px-6 min-h-[300px] bg-[linear-gradient(transparent_49px,#e2e8f0_50px)] bg-[length:100%_50px]">
             <textarea
              value={isAnalyzing ? (language === 'ja' ? 'AIが解析中...' : 'AI is analyzing...') : input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={language === 'ja' ? '例: 豚肉、キャベツ、卵...' : 'Ex: Pork, Cabbage, Eggs...'}
              className="w-full h-full min-h-[200px] bg-transparent text-slate-700 placeholder-slate-400 outline-none resize-none text-lg leading-[50px]"
              disabled={isLoading || isAnalyzing}
              style={{ lineHeight: '50px' }}
            />
          </div>
          
          {/* Magnet Button */}
          <div className="absolute top-6 right-8 z-20 transform rotate-12">
             <div className="w-10 h-10 rounded-full bg-red-500 shadow-lg border-2 border-red-600 flex items-center justify-center text-white font-bold text-xs">
               {language === 'ja' ? '献立' : 'Menu'}
             </div>
          </div>
        </div>
      </div>

      {/* Camera Button */}
      <div className="w-full mb-4">
        <input 
          type="file" 
          accept="image/*" 
          capture="environment"
          ref={fileInputRef}
          onChange={handleImageUpload}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isLoading || isAnalyzing}
          className={`
            w-full py-3 rounded-xl font-bold text-slate-600 bg-white border-2 border-slate-200 shadow-sm hover:bg-slate-50 transition-all flex items-center justify-center gap-2
            ${(isLoading || isAnalyzing) ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              <span>{language === 'ja' ? '解析中...' : 'Analyzing...'}</span>
            </>
          ) : (
            <>
              <Camera size={20} />
              <span>{language === 'ja' ? '冷蔵庫の写真から食材を追加' : 'Scan Fridge Photo'}</span>
            </>
          )}
        </button>
      </div>

      <button
        onClick={handleSpin}
        disabled={!input.trim() || isLoading || isAnalyzing}
        className={`
          relative group w-full py-4 rounded-xl font-bold text-xl text-white shadow-lg transition-all mb-4
          ${!input.trim() || isLoading || isAnalyzing
            ? 'bg-slate-400 cursor-not-allowed' 
            : 'bg-gradient-to-r from-orange-400 to-red-500 hover:scale-105 hover:shadow-orange-500/25'}
        `}
      >
        <div className="flex items-center justify-center gap-2">
          {isLoading ? (
            <>
              <Loader2 className="animate-spin" />
              <span>{language === 'ja' ? '冷蔵庫を捜索中...' : 'Searching Fridge...'}</span>
            </>
          ) : (
            <>
              <Sparkles className="group-hover:animate-pulse" />
              <span>{language === 'ja' ? '献立ガチャを回す' : 'Spin Menu Gacha'}</span>
            </>
          )}
        </div>
      </button>

      <button
        onClick={() => setPhase('history')}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors px-4 py-2 rounded-full hover:bg-slate-100"
      >
        <History size={18} />
        <span className="font-medium">{language === 'ja' ? 'マイコレクション' : 'My Collection'}</span>
      </button>
    </div>
  );
};
