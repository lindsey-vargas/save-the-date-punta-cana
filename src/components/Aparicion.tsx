"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  retraso?: number;
};

export function Aparicion({ children, className, retraso = 0 }: Props) {
  const reducir = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reducir ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={
        reducir
          ? { duration: 0 }
          : { duration: 0.9, delay: retraso, ease: [0.22, 1, 0.36, 1] }
      }
    >
      {children}
    </motion.div>
  );
}
