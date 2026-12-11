'use client';
import { motion } from 'framer-motion';
import React from 'react';

interface AmbientOrbsProps {
  opacity?: number;
}

export default function AmbientOrbs({ opacity = 0.15 }: AmbientOrbsProps) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ opacity }}>
      <motion.div
        animate={{
          x: [0, 100, -100, 0],
          y: [0, -100, 100, 0],
        }}
        transition={{ repeat: Infinity, duration: 20, ease: 'linear' }}
        className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-[#4F9C8F] rounded-full blur-[120px]"
      />
      <motion.div
        animate={{
          x: [0, -100, 100, 0],
          y: [0, 100, -100, 0],
        }}
        transition={{ repeat: Infinity, duration: 25, ease: 'linear' }}
        className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[#D4A574] rounded-full blur-[150px]"
      />
    </div>
  );
}
