"use client";

import { motion } from "framer-motion";
import Link from "next/link";

type Props = {
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  delay?: number;
};

export default function HeroPromoCard({
  title,
  subtitle,
  ctaLabel,
  ctaHref,
  delay = 0,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="relative overflow-hidden rounded-[16px] bg-hero p-7 text-white md:p-8"
      style={{
        background:
          "linear-gradient(135deg, #1A1A2E 0%, #111111 55%, #18181B 100%)",
      }}
    >
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 right-10 h-48 w-48 rounded-full bg-accent/10 blur-3xl" />
      <h2 className="relative mb-2 max-w-xl font-satoshi text-[28px] font-black leading-tight tracking-tight md:text-[32px]">
        {title}
      </h2>
      <p className="relative mb-6 max-w-lg text-sm text-white/70">{subtitle}</p>
      <Link
        href={ctaHref}
        className="relative inline-flex h-11 items-center rounded-full border border-white/80 px-5 text-sm font-medium text-white transition hover:bg-white hover:text-ink"
      >
        {ctaLabel}
      </Link>
    </motion.div>
  );
}
