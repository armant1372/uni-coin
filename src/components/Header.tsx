import React from "react";
import { Coins, Wallet, Sparkles, TrendingUp, Grid3X3, Brain, Compass, MessageSquare, Award, Bot } from "lucide-react";
import UnicoinLogo from "./UnicoinLogo";

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  walletBalance: number;
}

export default function Header({ activeTab, setActiveTab, walletBalance }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-white/10 px-4 py-3 md:px-8">
      <div className="max-w-7xl mx-auto flex flex-col xl:flex-row items-center justify-between gap-4">
        
        {/* Logo and Brand */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-400 via-purple-500 to-pink-500 p-[1px] animate-pulse">
            <div className="w-full h-full bg-[#0f0c29] rounded-[11px] flex items-center justify-center p-1.5">
              <UnicoinLogo size="100%" primaryColor="text-cyan-400" accentColor="text-purple-500" />
            </div>
            <div className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-400"></span>
            </div>
          </div>
          <div className="text-right">
            <h1 className="text-xl font-black bg-gradient-to-l from-cyan-400 to-purple-400 bg-clip-text text-transparent font-sans tracking-tight">
              UNICoin <span className="text-xs text-cyan-400 font-mono font-medium">یونی کوین</span>
            </h1>
            <p className="text-[10px] text-white/50 font-sans">پلتفرم هوشمند و هنری NFT</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <nav className="flex flex-wrap items-center bg-white/5 p-1 rounded-xl border border-white/10 w-full xl:w-auto overflow-x-auto justify-center gap-1">
          <button
            onClick={() => setActiveTab("marketplace")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs md:text-sm transition-all duration-200 border whitespace-nowrap ${
              activeTab === "marketplace"
                ? "bg-cyan-500/20 border-cyan-500/30 text-cyan-300 font-bold"
                : "text-white/60 border-transparent hover:text-white hover:bg-white/5"
            }`}
          >
            <Grid3X3 className="w-4 h-4" />
            <span>بازارگاه</span>
          </button>
          
          <button
            onClick={() => setActiveTab("studio")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs md:text-sm transition-all duration-200 border whitespace-nowrap ${
              activeTab === "studio"
                ? "bg-purple-500/20 border-purple-500/30 text-purple-300 font-bold"
                : "text-white/60 border-transparent hover:text-white hover:bg-white/5"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>کارگاه هوش مصنوعی</span>
          </button>

          <button
            onClick={() => setActiveTab("recommendations")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs md:text-sm transition-all duration-200 border whitespace-nowrap ${
              activeTab === "recommendations"
                ? "bg-cyan-500/20 border-cyan-500/30 text-cyan-300 font-bold"
                : "text-white/60 border-transparent hover:text-white hover:bg-white/5"
            }`}
          >
            <Brain className="w-4 h-4" />
            <span>پیشنهادات هوشمند</span>
          </button>

          <button
            onClick={() => setActiveTab("gallery")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs md:text-sm transition-all duration-200 border whitespace-nowrap ${
              activeTab === "gallery"
                ? "bg-pink-500/20 border-pink-500/30 text-pink-300 font-bold"
                : "text-white/60 border-transparent hover:text-white hover:bg-white/5"
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>نگارخانه هنرمندان</span>
          </button>

          <button
            onClick={() => setActiveTab("sentiment")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs md:text-sm transition-all duration-200 border whitespace-nowrap ${
              activeTab === "sentiment"
                ? "bg-[#6366f1]/20 border-[#6366f1]/30 text-[#818cf8] font-bold"
                : "text-white/60 border-transparent hover:text-white hover:bg-white/5"
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>رصد احساسات وب۳</span>
          </button>

          <button
            onClick={() => setActiveTab("predictor")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs md:text-sm transition-all duration-200 border whitespace-nowrap ${
              activeTab === "predictor"
                ? "bg-amber-500/20 border-amber-500/30 text-amber-300 font-bold"
                : "text-white/60 border-transparent hover:text-white hover:bg-white/5"
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>تحلیل قیمت بازار</span>
          </button>

          <button
            onClick={() => setActiveTab("rewards")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs md:text-sm transition-all duration-200 border whitespace-nowrap ${
              activeTab === "rewards"
                ? "bg-rose-500/20 border-rose-500/30 text-rose-300 font-bold"
                : "text-white/60 border-transparent hover:text-white hover:bg-white/5"
            }`}
          >
            <Award className="w-4 h-4" />
            <span>پاداش و اعتبار</span>
          </button>

          <button
            onClick={() => setActiveTab("chat")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs md:text-sm transition-all duration-200 border whitespace-nowrap ${
              activeTab === "chat"
                ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-300 font-bold"
                : "text-white/60 border-transparent hover:text-white hover:bg-white/5"
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>دستیار و گپ آفلاین</span>
            <kbd className="hidden lg:inline-block bg-white/10 text-[9px] px-1 rounded font-mono border border-white/10 text-white/50">Ctrl+K</kbd>
          </button>
        </nav>

        {/* Web3 Connected Wallet Status */}
        <div className="flex items-center gap-3 bg-white/5 px-4 py-1.5 rounded-xl border border-white/10 text-xs font-mono">
          <div className="flex flex-col items-end">
            <span className="text-white/50 text-[10px]">کیف پول متصل</span>
            <span className="text-cyan-300 font-bold">{walletBalance.toFixed(2)} ETH</span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-cyan-400">
            <Wallet className="w-4 h-4" />
          </div>
        </div>

      </div>
    </header>
  );
}
