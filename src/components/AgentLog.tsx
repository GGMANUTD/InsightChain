/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from "motion/react";
import { LogEntry, AgentRole } from "../types";
import { Bot, Search, AlertCircle, CheckCircle, Brain, Layout } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const roleConfig = {
  [AgentRole.DISPATCHER]: { icon: Brain, color: "text-blue-500", bg: "bg-blue-500/10" },
  [AgentRole.RESEARCHER]: { icon: Search, color: "text-amber-500", bg: "bg-amber-500/10" },
  [AgentRole.CRITIC]: { icon: AlertCircle, color: "text-red-500", bg: "bg-red-500/10" },
  [AgentRole.ARCHITECT]: { icon: Layout, color: "text-emerald-500", bg: "bg-emerald-500/10" },
};

export function AgentLog({ logs }: { logs: LogEntry[] }) {
  return (
    <div className="flex flex-col gap-3 font-mono text-[11px] overflow-y-auto flex-grow p-4 bg-black/20 rounded-lg custom-scrollbar">
      <AnimatePresence initial={false}>
        {logs.map((log) => {
          const Config = roleConfig[log.role];
          const Icon = Config.icon;
          
          return (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex gap-3 py-2 border-b border-zinc-800/50 last:border-0",
                log.type === 'critique' && "text-red-400",
                log.type === 'result' && "text-emerald-400"
              )}
            >
              <div className="flex-shrink-0 opacity-40 uppercase text-[9px] w-12 mt-0.5">
                {new Date(log.timestamp).toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' }).split(':')[1]}:{new Date(log.timestamp).toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' }).split(':')[2]}s
              </div>
              <div className="flex-1">
                <span className={cn("font-bold mr-2 uppercase tracking-tighter", Config.color)}>
                  [{log.role}]
                </span>
                <span className="text-zinc-300">
                  {log.message}
                </span>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
