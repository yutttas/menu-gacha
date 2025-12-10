import React, { useEffect, useState, useRef } from 'react';
import { useGachaStore } from '../store/gachaStore';
import { ArrowLeft, Trash2, ChefHat, Share2, Smartphone } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { CardData } from '../types/gacha';

export const HistoryScreen: React.FC = () => {
  const { history, setPhase, setCardData, removeFromHistory, language, setIsHistoryView } = useGachaStore();
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const handleCardClick = (card: any) => {
    setCardData(card);
    setIsHistoryView(true);
    setPhase('result');
  };

  const handleDeleteConfirm = () => {
    if (deleteTargetId) {
      removeFromHistory(deleteTargetId);
      setDeleteTargetId(null);
    }
  };

  return (
    <div className="w-full max-w-md h-full flex flex-col px-4 pb-10 pt-4 relative">
      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteTargetId && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/20 backdrop-blur-sm"
              onClick={() => setDeleteTargetId(null)}
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 shadow-xl w-full max-w-xs relative z-10"
            >
              <h3 className="font-bold text-lg text-slate-800 mb-2 text-center">
                {language === 'ja' ? '削除しますか？' : 'Delete this card?'}
              </h3>
              <p className="text-slate-500 text-sm text-center mb-6">
                {language === 'ja' 
                  ? 'この操作は取り消せません。' 
                  : 'This action cannot be undone.'}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteTargetId(null)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-600 font-bold hover:bg-slate-200 transition-colors"
                >
                  {language === 'ja' ? 'いいえ' : 'Cancel'}
                </button>
                <button
                  onClick={handleDeleteConfirm}
                  className="flex-1 py-2.5 rounded-xl bg-red-500 text-white font-bold hover:bg-red-600 transition-colors shadow-lg shadow-red-200"
                >
                  {language === 'ja' ? 'はい' : 'Delete'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between mb-6">
        <button 
          onClick={() => setPhase('input')}
          className="p-2 rounded-full bg-white shadow-sm border border-slate-200 text-slate-600 hover:bg-slate-50"
        >
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-xl font-bold text-slate-800">
          {language === 'ja' ? 'マイコレクション' : 'My Collection'}
        </h2>
        <div className="w-10" /> {/* Spacer */}
      </div>

      {/* Exchange Indicator (Coming Soon) */}
      <div className="mb-4 bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center gap-3 text-slate-500 text-sm">
        <div className="p-2 bg-white rounded-full shadow-sm">
          <Smartphone size={16} />
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-xs text-slate-400 uppercase tracking-wider">
            {language === 'ja' ? '近日公開' : 'COMING SOON'}
          </span>
          <span>
            {language === 'ja' 
              ? 'スマホを振ってレシピを交換！' 
              : 'Shake phone to exchange recipes!'}
          </span>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
          <ChefHat size={48} className="mb-4 opacity-50" />
          <p>{language === 'ja' ? 'まだ履歴がありません' : 'No history yet'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 overflow-y-auto pb-20 content-start">
          <AnimatePresence mode="popLayout">
            {history.map((card) => (
              <motion.div
                key={card.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.3 } }}
                className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden relative group cursor-pointer"
                onClick={() => handleCardClick(card)}
              >
                <div className="aspect-square bg-slate-100 relative">
                  {card.imageUrl ? (
                    <img src={card.imageUrl} alt={card.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <ChefHat size={24} />
                    </div>
                  )}
                  <div className="absolute top-2 right-2 bg-white/90 backdrop-blur px-2 py-0.5 rounded-full text-[10px] font-bold text-slate-600 border border-slate-200">
                    {card.rarity}
                  </div>
                </div>
                <div className="p-3">
                  <h3 className="font-bold text-slate-800 text-sm line-clamp-2 leading-tight mb-1">
                    {card.title}
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    {new Date(card.timestamp).toLocaleDateString()}
                  </p>
                </div>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteTargetId(card.id);
                  }}
                  className="absolute bottom-2 right-2 p-1.5 bg-white/80 rounded-full text-red-400 hover:text-red-600 hover:bg-white shadow-sm"
                >
                  <Trash2 size={14} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
