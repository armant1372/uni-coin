import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Brain, Sparkles, Heart, Eye, TrendingUp, RefreshCw, CheckCircle2, 
  ArrowLeft, Compass, Cpu, LogIn, Award, Zap, HelpCircle
} from "lucide-react";
import { NFTItem } from "../types";

interface AIRecommendationsProps {
  nfts: NFTItem[];
  userLogs: {
    viewedIds: string[];
    likedIds: string[];
    bidIds: string[];
    purchasedIds: string[];
  };
  onSimulateAction: (actionType: "view" | "like" | "bid" | "buy", nftId: string) => void;
  onClearLogs: () => void;
  onUseSuggestedPrompt: (prompt: string, name: string) => void;
}

interface RecommendedNFT {
  nftId: string;
  score: number;
  reason: string;
}

interface CustomTailoredIdea {
  name: string;
  concept: string;
  prompt: string;
}

interface RecommendationResponse {
  userAestheticProfile: string;
  dominantCategory: string;
  recommendedItems: RecommendedNFT[];
  customTailoredIdea: CustomTailoredIdea;
}

export default function AIRecommendations({ 
  nfts, 
  userLogs, 
  onSimulateAction, 
  onClearLogs,
  onUseSuggestedPrompt
}: AIRecommendationsProps) {
  const [recommendation, setRecommendation] = useState<RecommendationResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  // Fetch recommendations from API
  const fetchRecommendations = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/nft/recommendations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userLogs,
          availableNfts: nfts,
        }),
      });

      if (!response.ok) {
        throw new Error("خطا در برقراری ارتباط با سرور توصیه‌گر.");
      }

      const data = await response.json();
      setRecommendation(data);
    } catch (err: any) {
      console.error(err);
      setError("خطا در بارگذاری پیشنهادات هوشمند. لطفاً دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  };

  // Run on log changes to demonstrate continuous adaptation!
  useEffect(() => {
    fetchRecommendations();
  }, [userLogs, nfts.length]);

  const handleCopyPrompt = (prompt: string) => {
    navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const totalInteractions = 
    userLogs.viewedIds.length + 
    userLogs.likedIds.length + 
    userLogs.bidIds.length + 
    userLogs.purchasedIds.length;

  return (
    <div className="space-y-8 animate-fadeIn" dir="rtl">
      
      {/* Title Header with Glowing Orb */}
      <div className="relative overflow-hidden backdrop-blur-md bg-white/5 border border-white/10 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="absolute top-[-50px] left-[-50px] w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl"></div>
        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Brain className="w-5 h-5 animate-pulse" />
            </span>
            <span className="text-xs font-mono font-semibold text-cyan-400 tracking-wider">UNICoin AI Intelligence</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black bg-gradient-to-l from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            سیستم پیشنهادات هوشمند آثار هنری
          </h1>
          <p className="text-xs text-white/60 max-w-2xl leading-relaxed">
            این موتور هوشمند بر مبنای شبکه عصبی و مدل زبانی جمینای، رفتار، سلیقه و تعاملات شما (شامل بازدیدها، لایک‌ها، پیشنهادات قیمت و خریدها) را تحلیل کرده و به طور مستمر پیشنهاداتی دقیق‌تر متناسب با شخصیت هنری شما تولید می‌کند.
          </p>
        </div>

        <button
          onClick={fetchRecommendations}
          disabled={loading}
          className="relative z-10 shrink-0 flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs px-4 py-2.5 rounded-xl transition-all font-sans font-medium"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-cyan-400" : ""}`} />
          <span>به‌روزرسانی موتور تحلیل</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* RIGHT COLUMN: Adaptive Simulator & Profile Status */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Interaction Status Card */}
          <div className="glass-panel border border-white/10 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="font-bold text-sm text-cyan-300 flex items-center gap-2">
                <Cpu className="w-4 h-4" />
                <span>نمایه یادگیری فعال (Active Learn Profile)</span>
              </h3>
              <span className="text-[10px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-2 py-0.5 rounded-full font-mono">
                سطح {totalInteractions < 5 ? "پایه" : totalInteractions < 12 ? "متوسط" : "پیشرفته"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                <span className="text-[10px] text-white/50 block">بازدیدها</span>
                <span className="text-lg font-black text-white font-mono mt-1 block">{userLogs.viewedIds.length}</span>
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                <span className="text-[10px] text-rose-400/80 block">لایک‌ها</span>
                <span className="text-lg font-black text-rose-400 font-mono mt-1 block">{userLogs.likedIds.length}</span>
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                <span className="text-[10px] text-amber-400/80 block">پیشنهادات قیمت</span>
                <span className="text-lg font-black text-amber-400 font-mono mt-1 block">{userLogs.bidIds.length}</span>
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                <span className="text-[10px] text-emerald-400/80 block">خریدها</span>
                <span className="text-lg font-black text-emerald-400 font-mono mt-1 block">{userLogs.purchasedIds.length}</span>
              </div>
            </div>

            <div className="space-y-1 text-[11px] text-white/40 text-center bg-[#0a071d]/60 py-2 rounded-lg leading-relaxed">
              <span>تعداد کل تعاملات ثبت‌شده: </span>
              <strong className="text-cyan-300 font-mono">{totalInteractions}</strong>
              <p className="text-[9px] text-white/30">سیستم با هر تعامل سلیقه بصری شما را یاد می‌گیرد.</p>
            </div>

            {totalInteractions > 0 && (
              <button
                onClick={onClearLogs}
                className="w-full text-center text-[10px] text-rose-400/80 hover:text-rose-400 hover:underline pt-2"
              >
                پاک‌سازی تاریخچه تعاملات و شروع مجدد
              </button>
            )}
          </div>

          {/* User Behavior Simulator Console */}
          <div className="glass-panel border border-white/10 rounded-2xl p-5 space-y-4">
            <div className="border-b border-white/5 pb-3">
              <h3 className="font-bold text-sm text-purple-300 flex items-center gap-2">
                <Zap className="w-4 h-4 text-purple-400" />
                <span>شبیه‌ساز تعاملی رفتار کاربر</span>
              </h3>
              <p className="text-[10px] text-white/50 mt-1">
                برای آزمودن قدرت تطبیق هوش مصنوعی، رفتارهای شبیه‌سازی شده زیر را انجام دهید تا پیشنهادات تغییر کنند:
              </p>
            </div>

            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {nfts.map((nft) => (
                <div 
                  key={nft.id} 
                  className="bg-white/5 border border-white/5 hover:border-white/10 rounded-xl p-3 flex items-center justify-between gap-3 text-right"
                >
                  <img 
                    src={nft.imageUrl} 
                    alt={nft.name} 
                    className="w-10 h-10 object-cover rounded-lg border border-white/10"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0 pr-1">
                    <span className="text-[11px] font-bold text-white block truncate">{nft.name}</span>
                    <span className="text-[9px] text-white/50">{nft.category} • {nft.price} ETH</span>
                  </div>

                  <div className="flex flex-col gap-1 shrink-0">
                    <div className="flex gap-1">
                      <button
                        onClick={() => onSimulateAction("view", nft.id)}
                        className={`p-1.5 rounded text-[10px] font-medium transition-all ${
                          userLogs.viewedIds.includes(nft.id)
                            ? "bg-cyan-500/20 text-cyan-300"
                            : "bg-white/5 hover:bg-cyan-500/10 text-white/60"
                        }`}
                        title="شبیه‌سازی بازدید"
                      >
                        <Eye className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => onSimulateAction("like", nft.id)}
                        className={`p-1.5 rounded text-[10px] font-medium transition-all ${
                          userLogs.likedIds.includes(nft.id)
                            ? "bg-rose-500/20 text-rose-300"
                            : "bg-white/5 hover:bg-rose-500/10 text-white/60"
                        }`}
                        title="شبیه‌سازی لایک"
                      >
                        <Heart className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => onSimulateAction("bid", nft.id)}
                        className={`p-1 rounded text-[9px] font-medium transition-all w-10 text-center ${
                          userLogs.bidIds.includes(nft.id)
                            ? "bg-amber-500/20 text-amber-300"
                            : "bg-white/5 hover:bg-amber-500/10 text-white/60"
                        }`}
                      >
                        بید
                      </button>
                      <button
                        onClick={() => onSimulateAction("buy", nft.id)}
                        className={`p-1 rounded text-[9px] font-medium transition-all w-10 text-center ${
                          userLogs.purchasedIds.includes(nft.id)
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-white/5 hover:bg-emerald-500/10 text-white/60"
                        }`}
                      >
                        خرید
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* LEFT COLUMN: Deep AI Insights, Matches and Suggestions */}
        <div className="lg:col-span-2 space-y-6">
          
          {loading ? (
            <div className="glass-panel border border-white/10 rounded-2xl p-16 flex flex-col items-center justify-center space-y-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-2 border-t-cyan-400 border-r-purple-500 border-b-transparent border-l-transparent animate-spin"></div>
                <Brain className="w-6 h-6 text-cyan-400 absolute inset-0 m-auto animate-pulse" />
              </div>
              <p className="text-sm font-medium text-cyan-300 font-sans">هوش مصنوعی یونی کوین در حال تحلیل رفتار و بروزرسانی سلیقه شماست...</p>
              <p className="text-xs text-white/40">این فرآیند ممکن است چند ثانیه زمان ببرد</p>
            </div>
          ) : error ? (
            <div className="glass-panel border border-rose-500/20 bg-rose-950/20 rounded-2xl p-12 text-center space-y-4">
              <p className="text-rose-400 font-sans text-sm">{error}</p>
              <button
                onClick={fetchRecommendations}
                className="bg-rose-500/20 border border-rose-500/40 text-rose-300 px-4 py-2 rounded-xl text-xs"
              >
                تلاش مجدد بارگذاری
              </button>
            </div>
          ) : recommendation ? (
            <div className="space-y-6">
              
              {/* Taste Profile Summary Card */}
              <div className="relative overflow-hidden border border-cyan-500/20 bg-gradient-to-l from-cyan-950/30 via-[#0f0c29]/80 to-purple-950/30 rounded-2xl p-6">
                <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-400/10 rounded-full blur-2xl"></div>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-bold text-cyan-400 font-sans">نمایه سلیقه بصری استخراج شده شما (Taste Signature)</span>
                  </div>
                  
                  <div className="space-y-1">
                    <span className="text-xs text-white/40">دسته‌بندی مورد علاقه اصلی: </span>
                    <strong className="text-purple-300 text-xs">{recommendation.dominantCategory || "هنر دیجیتال"}</strong>
                  </div>

                  <p className="text-sm leading-relaxed text-white/90 border-r-2 border-cyan-400 pr-3 font-sans">
                    {recommendation.userAestheticProfile}
                  </p>
                </div>
              </div>

              {/* Recommendation List */}
              <div className="space-y-4">
                <h3 className="font-bold text-base text-white flex items-center gap-2">
                  <Compass className="w-5 h-5 text-cyan-400" />
                  <span>آثار NFT پیشنهادی با بالاترین درجه تطابق</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {recommendation.recommendedItems.map((rec) => {
                    const nft = nfts.find((n) => n.id === rec.nftId);
                    if (!nft) return null;

                    return (
                      <div 
                        key={rec.nftId} 
                        className="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col justify-between space-y-4 transition-all hover:border-cyan-500/20 hover:bg-white/10"
                      >
                        <div className="flex gap-3">
                          <img 
                            src={nft.imageUrl} 
                            alt={nft.name} 
                            className="w-16 h-16 object-cover rounded-xl border border-white/10 shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="font-bold text-xs text-white truncate" title={nft.name}>{nft.name}</h4>
                              <div className="shrink-0 flex items-center gap-1 bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-2 py-0.5 rounded text-[10px] font-mono">
                                <Award className="w-3 h-3" />
                                <span>{rec.score}% تطابق</span>
                              </div>
                            </div>
                            <span className="text-[10px] text-white/40 block mt-0.5">{nft.category} • {nft.price} ETH</span>
                            <p className="text-[11px] text-white/70 mt-2 leading-relaxed line-clamp-3">
                              {rec.reason}
                            </p>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-white/5 flex justify-between items-center text-[10px]">
                          <span className="text-white/40">سازنده: {nft.creator.substring(0, 8)}...</span>
                          <span className="text-cyan-400 font-mono font-bold">قیمت: {nft.price} ETH</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Custom-Tailored Studio Suggestion */}
              {recommendation.customTailoredIdea && (
                <div className="bg-purple-950/20 border border-purple-500/20 rounded-2xl p-6 space-y-4 relative overflow-hidden">
                  <div className="absolute bottom-[-30px] left-[-30px] w-24 h-24 bg-purple-500/20 rounded-full blur-2xl"></div>
                  
                  <div className="flex items-center justify-between border-b border-white/5 pb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-purple-400" />
                      <div>
                        <h4 className="font-bold text-sm text-purple-300">طرح پیشنهادی اختصاصی هوش مصنوعی برای خلق اثر بعدی</h4>
                        <p className="text-[10px] text-white/50">ایده منحصربه‌فرد بر اساس سلیقه و تعاملات ثبت شده شما</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <span className="text-[10px] text-purple-400 block font-semibold">نام پیشنهادی اثر:</span>
                      <strong className="text-white text-sm mt-0.5 block">{recommendation.customTailoredIdea.name}</strong>
                    </div>

                    <div>
                      <span className="text-[10px] text-purple-400 block font-semibold">تفسیر کانسپت و چرایی انتخاب:</span>
                      <p className="text-xs text-white/80 leading-relaxed mt-1">
                        {recommendation.customTailoredIdea.concept}
                      </p>
                    </div>

                    <div className="bg-black/40 border border-white/5 p-3.5 rounded-xl space-y-2 relative">
                      <span className="text-[10px] text-cyan-400 font-mono block">Enriched AI Generator Prompt (English):</span>
                      <p className="text-xs text-white/70 font-mono leading-relaxed select-all">
                        {recommendation.customTailoredIdea.prompt}
                      </p>
                      
                      <div className="flex gap-2 justify-end pt-2">
                        <button
                          onClick={() => handleCopyPrompt(recommendation.customTailoredIdea.prompt)}
                          className="bg-white/5 hover:bg-white/10 text-white text-[10px] px-2.5 py-1 rounded border border-white/10 transition-all font-sans"
                        >
                          {copied ? "کپی شد!" : "کپی پروامپت"}
                        </button>
                        <button
                          onClick={() => onUseSuggestedPrompt(recommendation.customTailoredIdea.prompt, recommendation.customTailoredIdea.name)}
                          className="bg-purple-600 hover:bg-purple-500 text-white text-[10px] px-2.5 py-1 rounded font-sans transition-all flex items-center gap-1"
                        >
                          <span>انتقال مستقیم به کارگاه خلق اثر</span>
                          <ArrowLeft className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          ) : (
            <div className="glass-panel border border-white/10 rounded-2xl p-12 text-center text-slate-400 font-sans">
              هیچ پیشنهادی تولید نشد. تاریخچه را در پنل راست فعال کنید.
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
