'use client';

import { MotionConfig, motion } from 'motion/react';
import type { ReactElement, ReactNode } from 'react';

type FadeInProps = {
  children: ReactNode;
  delay?: number | undefined;
  className?: string | undefined;
};

const ENTER_DURATION_S = 0.45;
const ENTER_OFFSET_PX = 12;

// Entrada discreta ao aparecer na tela. reducedMotion="user" respeita a preferência do sistema.
export function FadeIn({ children, delay = 0, className }: FadeInProps): ReactElement {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={className}
        initial={{ opacity: 0, y: ENTER_OFFSET_PX }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: ENTER_DURATION_S, delay, ease: 'easeOut' }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
