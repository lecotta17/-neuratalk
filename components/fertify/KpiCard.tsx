"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
} from "recharts";

type Props = {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: number;
  sparkData?: number[];
  delay?: number;
};

export default function KpiCard({
  label,
  value,
  icon: Icon,
  trend,
  sparkData = [4, 6, 5, 8, 7, 10, 9],
  delay = 0,
}: Props) {
  const positive = (trend ?? 0) >= 0;
  const chartData = sparkData.map((v, i) => ({ i, v }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35 }}
      whileHover={{ scale: 1.02 }}
      className="card-surface flex min-h-[160px] flex-col p-5"
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="label-caps">{label}</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-bg">
          <Icon className="h-4 w-4 text-ink" strokeWidth={2} />
        </span>
      </div>
      <div className="kpi-value mb-2">{value}</div>
      <div className="mt-auto flex items-end justify-between gap-3">
        {typeof trend === "number" ? (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
              positive
                ? "bg-accent/40 text-accent-ink"
                : "bg-red-100 text-red-700"
            }`}
          >
            {positive ? (
              <ArrowUpRight className="h-3.5 w-3.5" />
            ) : (
              <ArrowDownRight className="h-3.5 w-3.5" />
            )}
            {Math.abs(trend)}%
          </span>
        ) : (
          <span />
        )}
        <div className="h-10 w-24">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <Area
                type="monotone"
                dataKey="v"
                stroke="#D4F763"
                fill="#D4F763"
                fillOpacity={0.35}
                strokeWidth={2}
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
}
