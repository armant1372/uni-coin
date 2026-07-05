import React, { useState, useEffect } from "react";
import { NFTItem } from "../types";
import { Search, Heart, Eye, CheckCircle2, ShoppingCart, User, Tag, Key, History, Bot, Play, Square, Terminal, Sliders } from "lucide-react";
import Activity from "./Activity";

interface MarketplaceProps {
  nfts: NFTItem[];
  onLikeNFT: (id: string) => void;
  onBuyNFT: (id: string) => void;
  userWalletAddress: string;
}

const collectionNames: Record<string, { name: string; floor: number }> = {
  "col-1": { name: "یوزپلنگ‌های سایبری (Cyber Cheetahs)", floor: 0.85 },
  "col-2": { name: "نگارگری آینده (Future Miniatures)", floor: 2.1 },
  "col-3": { name: "آواهای غیرمتمرکز (Decentralized Beats)", floor: 0.32 },
  "col-4": { name: "کالیگرافی بلاکچین (Blockchain Calligraphy)", floor: 1.15 }
};

export default function Marketplace({ nfts, onLikeNFT, onBuyNFT, userWalletAddress }: MarketplaceProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("همه");
  const [selectedNftId, setSelectedNftId] = useState<string | null>(null);

  // Automated Bidding Bot State
  const [isBotPanelExpanded, setIsBotPanelExpanded] = useState<boolean>(false);
  const [botConfig, setBotConfig] = useState({
    isActive: false,
    collectionId: "col-1",
    priceCeiling: 1.5,
    incrementStep: 0.05,
    logs: ["🤖 ربات خاموش است. پارامترهای خود را تنظیم کرده و دکمه راه‌اندازی را فشار دهید."]
  });

  const [currentBid, setCurrentBid] = useState<number>(0.85);

  const categories = ["همه", "هنر دیجیتال", "کارت‌های بازی", "کالیگرافی"];

  // Reset/Set current bid to the selected collection's floor price when config or status changes
  useEffect(() => {
    const selected = collectionNames[botConfig.collectionId];
    if (selected) {
      setCurrentBid(selected.floor);
    }
  }, [botConfig.collectionId, botConfig.isActive]);

  // Simulated automatic bidding bot effect
  useEffect(() => {
    if (!botConfig.isActive) return;

    const interval = setInterval(() => {
      const selected = collectionNames[botConfig.collectionId];
      if (!selected) return;

      const competitorInc = Number((0.01 + Math.random() * 0.04).toFixed(3));
      const competitorBid = Number((currentBid + competitorInc).toFixed(3));

      setBotConfig(prev => {
        let updatedLogs = [...prev.logs];
        const addLog = (msg: string) => {
          const timestamp = new Date().toLocaleTimeString("fa-IR", { hour: '2-digit', minute: '2-digit', second: '2-digit' });
          updatedLogs = [`[${timestamp}] ${msg}`, ...updatedLogs];
        };

        addLog(`⚡ پیشنهاد قیمت رقیب شناسایی شد: ${competitorBid} ETH`);

        if (competitorBid > prev.priceCeiling) {
          addLog(`❌ قیمت رقیب از سقف تعیین شده شما (${prev.priceCeiling} ETH) عبور کرد. ربات غیرفعال شد.`);
          clearInterval(interval);
          return {
            ...prev,
            isActive: false,
            logs: updatedLogs
          };
        }

        // Our bot reacts with increment step
        const ourBid = Number((competitorBid + prev.incrementStep).toFixed(3));
        if (ourBid > prev.priceCeiling) {
          addLog(`⚠️ پیشنهاد برتر بعدی (${ourBid} ETH) از سقف شما فراتر خواهد رفت. ربات متوقف شد.`);
          clearInterval(interval);
          return {
            ...prev,
            isActive: false,
            logs: updatedLogs
          };
        }

        addLog(`🤖 ربات به صورت خودکار پیشنهاد برتر ${ourBid} ETH را ثبت کرد!`);
        setCurrentBid(ourBid);

        return {
          ...prev,
          logs: updatedLogs
        };
      });

    }, 4500);

    return () => clearInterval(interval);
  }, [botConfig.isActive, currentBid]);

  const filteredNFTs = nfts.filter((nft) => {
    const matchesSearch =
      nft.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      nft.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "همه" || nft.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      
      {/* Intro and Search Controls */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 backdrop-blur-md bg-white/5 p-5 rounded-3xl border border-white/10">
        <div>
          <h2 className="text-lg font-black bg-gradient-to-l from-cyan-400 to-purple-400 bg-clip-text text-transparent flex items-center gap-2">
            <span>ویترین آثار دیجیتال یونی کوین</span>
          </h2>
          <p className="text-xs text-white/60 mt-1">
            مجموعه‌ای از آثار هنری مجهز به هوش مصنوعی و ضرب شده روی شبکه غیرمتمرکز
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="جستجو در نام یا داستان اثر..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0f0c29]/50 border border-white/10 rounded-xl py-2 pl-4 pr-10 text-xs text-white/80 placeholder-white/30 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-right"
              dir="rtl"
            />
            <Search className="absolute right-3 top-2.5 w-4 h-4 text-white/30" />
          </div>

          {/* Category Tabs */}
          <div className="flex bg-[#0f0c29]/50 p-1 rounded-xl border border-white/10 self-start sm:self-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
                  selectedCategory === cat
                    ? "bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30"
                    : "text-white/50 border border-transparent hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 🤖 Collapsible Automated Bidding Bot Card */}
      <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-3xl overflow-hidden transition-all duration-300">
        <button
          onClick={() => setIsBotPanelExpanded(!isBotPanelExpanded)}
          className="w-full flex items-center justify-between p-5 hover:bg-white/5 transition-all cursor-pointer text-right"
        >
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${botConfig.isActive ? 'bg-emerald-500/20 text-emerald-400 animate-pulse' : 'bg-white/5 text-white/60'}`}>
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-sm text-white flex items-center gap-2">
                <span>ربات پیشنهاددهی خودکار (Automated Bidding Bot)</span>
                {botConfig.isActive && (
                  <span className="flex items-center gap-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[9px] font-mono font-bold animate-pulse">
                    ● فعال
                  </span>
                )}
              </h3>
              <p className="text-[11px] text-white/50 mt-0.5">
                تعیین خودکار قیمت پیشنهادی و ثبت خودکار در سقف تعیین شده برای کلکسیون‌های محبوب
              </p>
            </div>
          </div>
          <span className="text-white/40 text-xs font-mono">
            {isBotPanelExpanded ? "[ بستن تنظیمات ]" : "[ باز کردن پنل ربات ]"}
          </span>
        </button>

        {isBotPanelExpanded && (
          <div className="p-6 border-t border-white/5 bg-[#08051e]/40 grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
            
            {/* Left Col: Configurations */}
            <div className="lg:col-span-1 space-y-4 text-right">
              <span className="text-[10px] text-cyan-300 font-bold block uppercase tracking-wider">تنظیمات الگوریتم ربات</span>
              
              {/* Select Collection */}
              <div className="space-y-1.5">
                <label className="text-[11px] text-white/50 block font-sans">۱. انتخاب کلکسیون هدف:</label>
                <select
                  value={botConfig.collectionId}
                  onChange={(e) => {
                    const cid = e.target.value;
                    setBotConfig(prev => ({
                      ...prev,
                      collectionId: cid,
                      logs: [`🤖 هدف به ${collectionNames[cid].name} تغییر یافت. قیمت شروع رصد: ${collectionNames[cid].floor} ETH`, ...prev.logs]
                    }));
                  }}
                  disabled={botConfig.isActive}
                  className="w-full bg-black/60 border border-white/10 text-white rounded-xl p-2.5 text-xs focus:outline-none focus:border-cyan-500"
                >
                  {Object.entries(collectionNames).map(([id, col]) => (
                    <option key={id} value={id}>
                      {col.name} (کف: {col.floor} ETH)
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Ceiling & Increment step */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[11px] text-white/50 block font-sans">۲. سقف قیمت (Ceiling):</label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      value={botConfig.priceCeiling}
                      onChange={(e) => setBotConfig(prev => ({ ...prev, priceCeiling: Number(e.target.value) }))}
                      disabled={botConfig.isActive}
                      className="w-full bg-black/60 border border-white/10 text-white rounded-xl p-2.5 text-xs font-mono text-center focus:outline-none"
                    />
                    <span className="absolute left-2.5 top-2.5 text-[10px] text-white/30 font-mono">ETH</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] text-white/50 block font-sans">۳. گام افزایش قیمت:</label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.01"
                      value={botConfig.incrementStep}
                      onChange={(e) => setBotConfig(prev => ({ ...prev, incrementStep: Number(e.target.value) }))}
                      disabled={botConfig.isActive}
                      className="w-full bg-black/60 border border-white/10 text-white rounded-xl p-2.5 text-xs font-mono text-center focus:outline-none"
                    />
                    <span className="absolute left-2.5 top-2.5 text-[10px] text-white/30 font-mono">ETH</span>
                  </div>
                </div>
              </div>

              {/* Toggle Activation Button */}
              <div className="pt-2">
                <button
                  onClick={() => {
                    const targetStatus = !botConfig.isActive;
                    setBotConfig(prev => {
                      const updatedLogs = [...prev.logs];
                      const timestamp = new Date().toLocaleTimeString("fa-IR", { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                      if (targetStatus) {
                        updatedLogs.unshift(`[${timestamp}] 🤖 ربات پیشنهاددهی خودکار آغاز به کار کرد. در حال بررسی تراکنش‌های زنده...`);
                      } else {
                        updatedLogs.unshift(`[${timestamp}] ⏹️ ربات به دستور کاربر متوقف شد.`);
                      }
                      return {
                        ...prev,
                        isActive: targetStatus,
                        logs: updatedLogs
                      };
                    });
                  }}
                  className={`w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                    botConfig.isActive
                      ? "bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-500/30"
                      : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30"
                  }`}
                >
                  {botConfig.isActive ? (
                    <>
                      <Square className="w-4 h-4 fill-current" />
                      <span>توقف فعالیت ربات</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      <span>راه‌اندازی و اجرای ربات</span>
                    </>
                  )}
                </button>
              </div>

            </div>

            {/* Right Cols: Log Terminal */}
            <div className="lg:col-span-2 flex flex-col space-y-2">
              <div className="flex items-center justify-between text-[10px] text-cyan-300 font-bold uppercase tracking-wider px-1">
                <span className="font-sans">نمایشگر رویدادها و لاگ‌های زنده ربات (Terminal)</span>
                <Terminal className="w-3.5 h-3.5" />
              </div>

              <div className="flex-1 bg-black/90 border border-white/5 rounded-2xl p-4 h-48 overflow-y-auto font-mono text-[10px] text-cyan-400 space-y-2 scrollbar-thin text-right" dir="ltr">
                {botConfig.logs.map((log, idx) => {
                  let textClass = "text-cyan-400/80";
                  if (log.includes("⚡")) textClass = "text-amber-400 font-bold";
                  if (log.includes("🤖")) textClass = "text-emerald-400 font-medium";
                  if (log.includes("❌") || log.includes("⚠️")) textClass = "text-rose-400 font-bold";
                  if (log.includes("⏹️")) textClass = "text-white/40";
                  
                  return (
                    <div key={idx} className={`${textClass} leading-relaxed`}>
                      {log}
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}
      </div>

      {/* Grid of NFTs */}
      {filteredNFTs.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/20 rounded-2xl border border-dashed border-white/10">
          <p className="text-slate-400 text-sm font-sans">هیچ اثر هنری با فیلترهای فعلی یافت نشد.</p>
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("همه");
            }}
            className="mt-3 text-xs text-violet-400 hover:underline"
          >
            حذف تمام فیلترها
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredNFTs.map((nft) => {
            // Compute applied CSS filter class
            const filterClass = nft.filterName ? `nft-filter-${nft.filterName}` : "nft-filter-none";
            // Compute applied CSS border class
            const borderClass = nft.borderStyle ? `nft-border-${nft.borderStyle}` : "nft-border-none";
            
            const isOwnedByUser = nft.owner.toLowerCase() === userWalletAddress.toLowerCase();

            return (
              <div
                key={nft.id}
                className="group flex flex-col backdrop-blur-xl bg-white/5 rounded-2xl border border-white/10 overflow-hidden transition-all duration-300 hover:border-cyan-500/30 hover:shadow-2xl hover:shadow-cyan-500/10"
              >
                
                {/* Visual Area */}
                <div className="relative aspect-square overflow-hidden bg-black/20 flex items-center justify-center p-3">
                  <div className={`relative w-full h-full overflow-hidden rounded-xl ${borderClass}`}>
                    <img
                      src={nft.imageUrl}
                      alt={nft.name}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${filterClass}`}
                    />
                    
                    {/* Watermark/Signature overlay */}
                    {nft.signatureText && (
                      <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-md px-2 py-1 rounded text-[10px] font-mono text-cyan-300 border border-white/10 pointer-events-none">
                        ✍️ {nft.signatureText}
                      </div>
                    )}
                  </div>

                  {/* Blockchain badge */}
                  {nft.isMinted && (
                    <span className="absolute top-4 left-4 flex items-center gap-1 bg-emerald-500/20 backdrop-blur-md text-emerald-300 border border-emerald-500/30 px-2 py-1 rounded-lg text-[10px] font-sans">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      <span>ثبت بلاکچین</span>
                    </span>
                  )}

                  {/* Category Badge */}
                  <span className="absolute top-4 right-4 bg-black/40 backdrop-blur-md text-cyan-300 border border-white/10 px-2 py-1 rounded-lg text-[10px]">
                    {nft.category}
                  </span>
                </div>

                {/* Info and Content */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <h3 className="font-bold text-white text-sm tracking-tight group-hover:text-cyan-400 transition-colors text-right leading-relaxed">
                      {nft.name}
                    </h3>
                    
                    {/* Creator/Owner Badges */}
                    <div className="flex flex-row-reverse justify-between text-[10px] text-white/60 font-mono">
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3 text-cyan-400" />
                        <span title={nft.creator}>سازنده: {nft.creator.substring(0, 6)}...</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Tag className="w-3 h-3 text-purple-400" />
                        <span title={nft.owner}>مالک: {isOwnedByUser ? "شما" : `${nft.owner.substring(0, 6)}...`}</span>
                      </div>
                    </div>

                    <p className="text-xs text-white/60 line-clamp-2 text-right mt-2 leading-relaxed" dir="rtl">
                      {nft.description}
                    </p>
                  </div>

                  {/* Pricing and Action Footer */}
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                    {/* Price in ETH */}
                    <div className="text-right">
                      <span className="text-[9px] text-white/40 block uppercase font-mono">Floor Price</span>
                      <span className="text-sm font-bold text-cyan-300 font-mono">{nft.price} ETH</span>
                    </div>

                    {/* Like & Buy actions */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedNftId(selectedNftId === nft.id ? null : nft.id)}
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border transition-all text-xs cursor-pointer ${
                          selectedNftId === nft.id
                            ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
                            : "bg-white/5 text-white/60 hover:text-cyan-300 border-white/10"
                        }`}
                        title="سابقه فعالیت و تراکنش‌ها"
                      >
                        <History className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">سوابق</span>
                      </button>

                      <button
                        onClick={() => onLikeNFT(nft.id)}
                        className="flex items-center gap-1 bg-white/5 hover:bg-rose-500/10 text-white/60 hover:text-rose-400 px-2.5 py-1.5 rounded-xl border border-white/10 transition-colors text-xs cursor-pointer"
                        title="علاقه‌مندی"
                      >
                        <Heart className="w-3.5 h-3.5 fill-current" />
                        <span className="font-mono text-xs">{nft.likes}</span>
                      </button>

                      {isOwnedByUser ? (
                        <span className="text-[10px] text-emerald-300 bg-emerald-500/10 px-3 py-2 rounded-xl border border-emerald-500/20 font-medium">
                          اثر شما
                        </span>
                      ) : (
                        <button
                          onClick={() => onBuyNFT(nft.id)}
                          className="flex items-center gap-1 bg-gradient-to-l from-purple-600 to-cyan-500 text-white px-3 py-1.5 rounded-xl shadow-lg shadow-purple-500/20 text-xs transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>خرید</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Blockchain Details Overlay if available */}
                  {nft.transactionHash && (
                    <div className="bg-black/20 p-2 rounded-lg border border-white/10 text-[9px] font-mono text-white/40 flex flex-row-reverse justify-between items-center">
                      <div className="flex items-center gap-1">
                        <Key className="w-2.5 h-2.5" />
                        <span>TxHash:</span>
                      </div>
                      <span className="truncate max-w-[140px]" title={nft.transactionHash}>
                        {nft.transactionHash}
                      </span>
                    </div>
                  )}

                  {/* Activity History Component for the Selected NFT */}
                  {selectedNftId === nft.id && (
                    <Activity nft={nft} />
                  )}

                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
