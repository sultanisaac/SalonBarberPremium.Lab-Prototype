"use client";
import { motion, HTMLMotionProps } from 'framer-motion';

export const FadeIn = ({ children, className, delay = 0, ...props }: HTMLMotionProps<"div"> & { delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-100px" }}
    transition={{ duration: 0.6, ease: "easeOut", delay }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
);

export const StaggerContainer = ({ children, className, ...props }: HTMLMotionProps<"div">) => (
  <motion.div
    initial="initial"
    whileInView="animate"
    viewport={{ once: true, margin: "-100px" }}
    variants={{
      animate: {
        transition: { staggerChildren: 0.1 }
      }
    }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
);
