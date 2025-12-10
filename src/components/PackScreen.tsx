import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGachaStore } from '../store/gachaStore';

export const PackScreen: React.FC = () => {
  const { setPhase, language } = useGachaStore();
  const [isOpening, setIsOpening] = useState(false);

  const handleTap = () => {
    if (isOpening) return;
    setIsOpening(true);
    // Wait for animation to finish before switching phase
    setTimeout(() => {
      setPhase('result');
    }, 1500);
  };

  return (
    <div className="flex flex-col items-center justify-center z-10 cursor-pointer" onClick={handleTap}>
      <AnimatePresence>
        {!isOpening ? (
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 1.5, opacity: 0 }}
            transition={{ type: 'spring', damping: 12 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="relative"
          >
            {/* Pack Design - Fresh Food Style */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              className="w-64 h-96 rounded-xl bg-gradient-to-br from-orange-400 via-red-400 to-rose-500 p-1 shadow-2xl shadow-orange-200"
            >
              <div className="w-full h-full bg-white/90 backdrop-blur-sm rounded-lg border-2 border-white/50 flex flex-col items-center justify-center relative overflow-hidden">
                {/* Pattern */}
                <div className="absolute inset-0 opacity-10" 
                     style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '20px 20px' }} 
                />
                
                <h3 className="text-4xl font-black text-slate-800 tracking-widest drop-shadow-sm italic">
                  MENU
                </h3>
                <div className="mt-4 px-4 py-1 bg-slate-800 text-white font-bold rounded-full text-sm uppercase tracking-wider">
                  Tap to Open
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ scale: 1 }}
            animate={{ 
              scale: [1, 1.2, 0],
              rotate: [0, -5, 5, -5, 5, 0],
              filter: ["brightness(1)", "brightness(1.5)", "brightness(2)"]
            }}
            transition={{ duration: 1.5, times: [0, 0.2, 1] }}
            className="w-64 h-96 rounded-xl bg-white relative z-50"
          >
            {/* Flash effect */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 0.5, delay: 1 }}
              className="absolute inset-0 bg-white rounded-xl shadow-[0_0_100px_rgba(255,255,255,1)]"
            />
          </motion.div>
        )}
      </AnimatePresence>
      
      {!isOpening && (
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-slate-500 text-lg font-medium animate-pulse"
        >
          {language === 'ja' ? 'タップして開封！' : 'Tap to Open!'}
        </motion.p>
      )}
    </div>
  );
};
