"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export type QuickLinkItem = {
  href: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
};

type Props = {
  items: QuickLinkItem[];
  delay?: number;
};

export default function QuickLinks({ items, delay = 0 }: Props) {
  return (
    <div className="flex flex-col gap-3">
      {items.map((item, i) => {
        const Icon = item.icon;
        return (
          <motion.div
            key={item.href + item.title}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: delay + i * 0.05, duration: 0.3 }}
            whileHover={{ scale: 1.02 }}
          >
            <Link
              href={item.href}
              className="card-surface flex items-center gap-3 p-4 transition hover:border-ink/20"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-bg">
                <Icon className="h-4.5 w-4.5 text-ink" strokeWidth={2} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-ink">
                  {item.title}
                </span>
                <span className="block truncate text-xs text-muted">
                  {item.subtitle}
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted" />
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}
