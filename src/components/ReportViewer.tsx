/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import ReactMarkdown from "react-markdown";
import { Copy, Download, FileText, ChevronLeft, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";

export function ReportViewer({ content, onBack }: { content: string, onBack: () => void }) {
  const copyToClipboard = () => {
    navigator.clipboard.writeText(content);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-zinc-950 min-h-screen py-12 px-6 md:px-12 flex flex-col items-center custom-scrollbar overflow-y-auto"
    >
      <div className="w-full max-w-4xl flex justify-between items-center mb-8">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-white transition-colors border border-zinc-800 rounded-lg bg-zinc-900/50"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Terminal
        </button>
        <div className="flex gap-3">
          <button 
            onClick={copyToClipboard}
            className="flex items-center gap-2 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-white transition-colors border border-zinc-800 rounded-lg bg-zinc-900/50"
          >
            <Copy className="w-4 h-4" /> Export MD
          </button>
          <button 
            className="flex items-center gap-2 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500 border border-zinc-900 rounded-lg cursor-not-allowed"
          >
            <Download className="w-4 h-4" /> PDF Print
          </button>
        </div>
      </div>

      <motion.div 
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        className="bg-white text-zinc-900 p-8 md:p-16 w-full max-w-4xl shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
          <FileText className="w-48 h-48" />
        </div>

        <div className="flex items-center gap-2 text-zinc-400 mb-12 font-mono text-[10px] uppercase tracking-[0.4em] border-b border-zinc-100 pb-4">
          <ShieldCheck className="w-4 h-4 text-emerald-500" /> InsightChain Security Verified Intelligence
        </div>

        <div className="prose prose-slate max-w-none 
          prose-headings:font-sans prose-headings:font-black prose-headings:tracking-tighter prose-headings:text-zinc-950
          prose-h1:text-4xl prose-h1:mb-8
          prose-h2:text-2xl prose-h2:mt-12 prose-h2:border-l-4 prose-h2:border-zinc-900 prose-h2:pl-4
          prose-p:text-zinc-700 prose-p:leading-relaxed
          prose-strong:text-zinc-950
          prose-ul:list-disc prose-li:marker:text-zinc-300
          prose-blockquote:border-l-zinc-200 prose-blockquote:italic prose-blockquote:text-zinc-500"
        >
          <ReactMarkdown>{content}</ReactMarkdown>
        </div>

        <div className="mt-20 pt-8 border-t border-zinc-100 flex justify-between items-center text-[9px] text-zinc-400 font-mono tracking-widest uppercase">
          <span>© 2026 INSIGHTCHAIN AI SYSTEMS</span>
          <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> Logical Consistency: Verified</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
