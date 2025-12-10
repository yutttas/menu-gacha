import React from 'react';
import { useGachaStore } from './store/gachaStore';
import { Header } from './components/Header';
import { InputScreen } from './components/InputScreen';
import { PackScreen } from './components/PackScreen';
import { ResultScreen } from './components/ResultScreen';
import { HistoryScreen } from './components/HistoryScreen';
import { AnimatePresence, motion } from 'framer-motion';

function App() {
  const { phase } = useGachaStore();

  return (
    <div className="min-h-screen w-full bg-yellow-50 relative overflow-hidden flex flex-col items-center justify-center font-sans text-slate-800">
      {/* Background Effects - Fridge Vibe */}
      <div className="absolute inset-0 bg-gradient-to-b from-white via-yellow-50 to-yellow-100 z-0" />
      
      {/* Subtle grid pattern for "shelves" feel */}
      <div className="absolute inset-0 opacity-[0.03] z-0" 
           style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', backgroundSize: '40px 40px' }} 
      />

      <Header />

      <main className="w-full max-w-md flex-1 flex flex-col items-center justify-center relative z-10 pt-16">
        <AnimatePresence mode="wait">
          {phase === 'input' && (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full flex justify-center"
            >
              <InputScreen />
            </motion.div>
          )}

          {phase === 'opening' && (
            <motion.div
              key="opening"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full flex justify-center"
            >
              <PackScreen />
            </motion.div>
          )}

          {phase === 'result' && (
            <motion.div
              key="result"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full flex justify-center"
            >
              <ResultScreen />
            </motion.div>
          )}

          {phase === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full flex justify-center h-full"
            >
              <HistoryScreen />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
