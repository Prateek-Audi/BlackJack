import { motion } from 'motion/react';
import type { Card } from '../types/game';
import { getSuitSymbol, getSuitColor } from '../lib/deck';

interface PlayingCardProps {
  card: Card;
  index: number;
  size?: 'sm' | 'md' | 'lg';
}

export function PlayingCard({ card, index, size = 'md' }: PlayingCardProps) {
  const symbol = getSuitSymbol(card.suit);
  const isRed = getSuitColor(card.suit) === 'red';

  const dims = {
    sm: { w: 'w-10', h: 'h-14', rank: 'text-[9px]', suit: 'text-[9px]', center: 'text-lg', p: 'p-1' },
    md: { w: 'w-[60px]', h: 'h-[84px]', rank: 'text-xs', suit: 'text-xs', center: 'text-2xl', p: 'p-1.5' },
    lg: { w: 'w-20', h: 'h-[112px]', rank: 'text-sm', suit: 'text-sm', center: 'text-3xl', p: 'p-2' },
  }[size];

  if (card.faceDown) {
    return (
      <motion.div
        initial={{ scale: 0, y: -20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ delay: index * 0.1, type: 'spring', stiffness: 280, damping: 22 }}
        className={`${dims.w} ${dims.h} rounded-lg overflow-hidden shadow-lg flex-shrink-0`}
        style={{
          background: 'linear-gradient(145deg, #1a3a6e 0%, #0d2247 100%)',
          border: '1.5px solid #2a5298',
          boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
        }}
      >
        <div
          className="w-full h-full flex items-center justify-center"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, rgba(100,150,230,0.07) 0px, rgba(100,150,230,0.07) 2px, transparent 2px, transparent 12px)',
          }}
        >
          <span style={{ color: 'rgba(100,150,230,0.4)', fontSize: '1.1rem' }}>♦</span>
        </div>
      </motion.div>
    );
  }

  const textCls = isRed ? 'text-red-600' : 'text-gray-900';

  return (
    <motion.div
      initial={{ scale: 0, y: -20 }}
      animate={{ scale: 1, y: 0 }}
      transition={{ delay: index * 0.1, type: 'spring', stiffness: 280, damping: 22 }}
      className={`${dims.w} ${dims.h} bg-white rounded-lg flex flex-col ${dims.p} select-none flex-shrink-0`}
      style={{
        boxShadow: '0 4px 14px rgba(0,0,0,0.45)',
        border: '1px solid rgba(0,0,0,0.08)',
      }}
    >
      <div className={`flex flex-col leading-tight ${textCls}`}>
        <span className={`${dims.rank} font-bold leading-none`}>{card.rank}</span>
        <span className={`${dims.suit} leading-none`}>{symbol}</span>
      </div>
      <div className={`flex-1 flex items-center justify-center ${textCls}`}>
        <span className={dims.center}>{symbol}</span>
      </div>
      <div className={`flex flex-col leading-tight rotate-180 self-end ${textCls}`}>
        <span className={`${dims.rank} font-bold leading-none`}>{card.rank}</span>
        <span className={`${dims.suit} leading-none`}>{symbol}</span>
      </div>
    </motion.div>
  );
}
