'use client';
import { motion } from 'framer-motion';
import React from 'react';

interface SplitHeadingProps {
  text: string;
  className?: string;
  tag?: keyof React.JSX.IntrinsicElements;
}

export default function SplitHeading({ text, className = '', tag = 'h2' }: SplitHeadingProps) {
  const Tag = tag as any;
  const words = text.split(' ');
  return (
    <Tag className={className}>
      {words.map((word, i) => (
        <span key={i} className="inline-block overflow-hidden mr-[0.25em] align-top">
          <motion.span
            initial={{ y: '100%' }}
            whileInView={{ y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="inline-block"
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
