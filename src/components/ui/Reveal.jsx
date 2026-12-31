import { motion, useReducedMotion } from 'framer-motion';

export default function Reveal({ as = 'div', className, delay = 0, amount = 0.12, children }) {
  const reduceMotion = useReducedMotion();
  const Tag = motion[as] ?? motion.div;
  return <Tag
    className={className}
    initial={{ opacity: 0, y: reduceMotion ? 0 : 18 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount, margin: '0px 0px -34px 0px' }}
    transition={{ duration: reduceMotion ? 0.18 : 0.48, delay: reduceMotion ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
  >{children}</Tag>;
}
