import { useEffect } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';

export default function AnimatedTemperature({ value, unit, className }) {
  const target = value == null ? null : unit === 'F' ? value * 9 / 5 + 32 : value;
  const reduceMotion = useReducedMotion();
  const base = useMotionValue(target ?? 0);
  const spring = useSpring(base, { stiffness: 125, damping: 23, mass: .7, skipInitialAnimation: true });
  const label = useTransform(spring, (latest) => `${Math.round(latest)}°`);

  useEffect(() => { if (target != null) reduceMotion ? base.jump(target) : base.set(target); }, [target, base, reduceMotion]);
  if (target == null || !Number.isFinite(target)) return <span className={className}>—</span>;
  return <motion.span className={className} aria-label={`${Math.round(target)} degrees ${unit === 'F' ? 'Fahrenheit' : 'Celsius'}`}>
    {reduceMotion ? `${Math.round(target)}°` : label}
  </motion.span>;
}
