"use client";

import { motion } from "framer-motion";

export type TabItem = {
  id: string;
  label: string;
};

type Props = {
  title: string;
  tabs?: TabItem[];
  activeTab?: string;
  onTabChange?: (id: string) => void;
  action?: React.ReactNode;
};

export default function PageHeader({
  title,
  tabs,
  activeTab,
  onTabChange,
  action,
}: Props) {
  return (
    <div className="mb-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="page-title"
        >
          {title}
        </motion.h1>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      {tabs && tabs.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange?.(tab.id)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-ink text-white"
                    : "bg-card text-muted hover:text-ink border border-card-border"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
