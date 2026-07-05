import React, { useState, useEffect } from "react";
import { MarketCollection, MarketAnalysisResponse, PricePredictionPoint } from "../types";
import { initialCollections } from "../mockData";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, CartesianGrid } from "recharts";
import { TrendingUp, TrendingDown, RefreshCw, BarChart2, ShieldAlert, Zap, Globe, Compass, DollarSign, Bell } from "lucide-react";

interface MarketPredictorProps {
  collections: MarketCollection[];
}

export default function MarketPredictor({ collections: initialCols }: MarketPredictorProps) {
  const [collections, setCollections] = useState<MarketCollection[]>(initialCols);
  const [selectedColId, setSelectedColId] = useState(collections[0]?.id || "");
  const [category, setCategory] = useState("هنر دیجیتال / ژنراتیو");
  const [floorPrice, setFloorPrice] = useState("0.85");
  const [customSignal, setCustomSignal] = useState("");
  
  // Forecast states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [forecast, setForecast] = useState<MarketAnalysisResponse | null>(null);

  // Price target alerts state
  const [alerts, setAlerts] = useState<Record<string, { targetPrice: number, collectionName: string, initialPrice: number }>>({});
  const [targetInputs, setTargetInputs] = useState<Record<string, string>>({});

  const handleSetAlert = (colId: string, colName: string, currentPrice: number) => {
    const targetVal = parseFloat(targetInputs[colId]);
    if (isNaN(targetVal) || targetVal <= 0) {
      alert("لطفاً قیمت هدف معتبری وارد کنید.");
      return;
    }

    setAlerts(prev => ({
      ...prev,
      [colId]: {
        targetPrice: targetVal,
        collectionName: colName,
        initialPrice: currentPrice
      }
    }));
    
    // Request permission for browser notification if available
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }

    alert(`هشدار هدف قیمتی ${targetVal} ETH برای «${colName}» با موفقیت ثبت شد! به صورت دوره‌ای کف قیمت بازار را رصد می‌کنیم.`);
  };

  const handleCancelAlert = (colId: string) => {
    setAlerts(prev => {
      const next = { ...prev };
      delete next[colId];
      return next;
    });
  };

  // Live Floor Price Simulator to demonstrate alerts live
  useEffect(() => {
    const priceInterval = setInterval(() => {
      setCollections(prev => prev.map(col => {
        // change floor price slightly by +- 0.01 to 0.03 ETH
        const change = (Math.random() - 0.5) * 0.04;
        const newPrice = Math.max(0.1, parseFloat((col.floorPrice + change).toFixed(3)));
        return {
          ...col,
          floorPrice: newPrice
        };
      }));
    }, 4000); // Fluctuate prices every 4 seconds

    return () => clearInterval(priceInterval);
  }, []);

  // Periodic alert matching checks
  useEffect(() => {
    const alertInterval = setInterval(() => {
      Object.keys(alerts).forEach((colId) => {
        const alertInfo = alerts[colId];
        if (!alertInfo) return;
        const col = collections.find(c => c.id === colId);
        if (!col) return;

        const currentPrice = col.floorPrice;
        const targetPrice = alertInfo.targetPrice;
        const isUpward = targetPrice >= alertInfo.initialPrice;
        const conditionMet = isUpward ? (currentPrice >= targetPrice) : (currentPrice <= targetPrice);

        if (conditionMet) {
          // Trigger Notification
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification(`🔔 هشدار قیمت کف یونی کوین`, {
              body: `هدف قیمتی «${alertInfo.collectionName}» به دست آمد!\nقیمت کنونی: ${currentPrice} ETH | هدف شما: ${targetPrice} ETH`,
            });
          } else {
            alert(`🔔 هشدار قیمت کف یونی کوین!\nهدف قیمتی «${alertInfo.collectionName}» حاصل شد!\nقیمت کنونی: ${currentPrice} ETH | هدف شما: ${targetPrice} ETH`);
          }

          // Clear alert to prevent infinite firing
          handleCancelAlert(colId);
        }
      });
    }, 3000); // Check every 3 seconds

    return () => clearInterval(alertInterval);
  }, [alerts, collections]);

  // Active collection to populate fields quickly
  const handleSelectCollection = (colId: string) => {
    const col = collections.find(c => c.id === colId);
    if (col) {
      setSelectedColId(colId);
      setCategory(col.category);
      setFloorPrice(col.floorPrice.toString());
    }
  };

  // Run AI Predictor API
  const handleRunPrediction = async () => {
    setIsAnalyzing(true);
    setForecast(null);
    try {
      const activeColName = collections.find(c => c.id === selectedColId)?.name || "کالکشن سفارشی";
      
      const res = await fetch("/api/nft/analyze-market", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collectionName: activeColName,
          category,
          customTrendDescription: customSignal,
          currentFloorPrice: parseFloat(floorPrice) || 0.5
        })
      });
      
      const data: MarketAnalysisResponse = await res.json();
      if (data.pricePredictions) {
        setForecast(data);
      } else {
        alert("خطا در دریافت پاسخ تحلیل از هوش مصنوعی.");
      }
    } catch (err: any) {
      console.error(err);
      alert("خطا در برقراری ارتباط با موتور تحلیل بازار.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* 1. HOT COLLECTIONS TICKER & CHART FEED */}
      <div className="backdrop-blur-xl bg-white/5 p-6 rounded-3xl border border-white/10 space-y-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="text-right w-full sm:w-auto">
            <h2 className="text-lg font-black bg-gradient-to-l from-cyan-400 to-purple-400 bg-clip-text text-transparent flex items-center gap-2 justify-end">
              <span>روندهای زنده و برترین مجموعه‌های بازار</span>
              <BarChart2 className="w-5 h-5 text-cyan-400" />
            </h2>
            <p className="text-xs text-white/60 mt-1">
              پایش ثانیه‌ای کف قیمت (Floor Price) و حجم معاملات ۲۴ ساعته مجموعه‌های برگزیده
            </p>
          </div>
        </div>

        {/* Collections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {collections.map((col) => {
            const isBullish = col.change24h > 0;
            return (
              <div
                key={col.id}
                onClick={() => handleSelectCollection(col.id)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer text-right flex flex-col justify-between ${
                  selectedColId === col.id
                    ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-300 shadow-xl shadow-cyan-500/5 font-medium"
                    : "bg-black/20 border-white/10 hover:border-white/20"
                }`}
              >
                {/* Header Info */}
                <div className="flex justify-between items-start gap-4">
                  {/* Micro-sparkline Chart using Recharts */}
                  <div className="w-28 h-10">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={col.chartData}>
                        <Line
                          type="monotone"
                          dataKey="price"
                          stroke={isBullish ? "#10b981" : "#ef4444"}
                          strokeWidth={1.5}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="text-right space-y-0.5">
                    <h3 className="font-bold text-sm text-slate-200">{col.name}</h3>
                    <p className="text-[10px] text-slate-500">{col.category}</p>
                  </div>
                </div>

                {/* Performance indicators */}
                <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/10 text-right font-mono text-xs">
                  <div>
                    <span className="text-[9px] text-white/40 block">Owners</span>
                    <span className="text-white/80 font-medium">{col.ownersCount}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-white/40 block">24h Vol</span>
                    <span className="text-white/80 font-medium">{col.volume24h} ETH</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-white/40 block">Floor Price</span>
                    <div className="flex items-center justify-end gap-1">
                      <span className={`text-[10px] font-bold ${isBullish ? "text-emerald-400" : "text-rose-400"}`}>
                        {isBullish ? `+${col.change24h}%` : `${col.change24h}%`}
                      </span>
                      <span className="text-cyan-300 font-bold">{col.floorPrice} ETH</span>
                    </div>
                  </div>
                </div>

                {/* Inline Target Price Alert Control Row */}
                <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between gap-2" onClick={(e) => e.stopPropagation()}>
                  {alerts[col.id] ? (
                    <div className="flex items-center justify-between w-full text-[10px] text-cyan-300 bg-cyan-950/20 px-2.5 py-1.5 rounded-xl border border-cyan-500/20">
                      <div className="flex items-center gap-1">
                        <Bell className="w-3.5 h-3.5 text-cyan-400 animate-bounce" />
                        <span className="font-sans font-bold">هدف زنده: {alerts[col.id].targetPrice} ETH</span>
                      </div>
                      <button
                        onClick={() => handleCancelAlert(col.id)}
                        className="text-rose-400 hover:text-rose-300 font-black cursor-pointer transition-colors text-[9px] bg-rose-500/10 px-2 py-1 rounded-lg"
                      >
                        لغو هشدار
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 w-full">
                      <input
                        type="number"
                        step="0.01"
                        placeholder="قیمت هدف (ETH)"
                        value={targetInputs[col.id] || ""}
                        onChange={(e) => setTargetInputs({ ...targetInputs, [col.id]: e.target.value })}
                        className="flex-1 bg-black/40 border border-white/10 rounded-xl px-2.5 py-1 text-[10px] text-white focus:outline-none focus:border-cyan-500 font-mono text-center placeholder-white/20"
                      />
                      <button
                        onClick={() => handleSetAlert(col.id, col.name, col.floorPrice)}
                        className="bg-gradient-to-r from-purple-600 to-cyan-500 hover:opacity-90 text-slate-950 font-black text-[10px] px-3 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1"
                      >
                        <Bell className="w-3 h-3 text-slate-950" />
                        <span>تنظیم هشدار</span>
                      </button>
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* 2. AI PRICE PREDICTOR TERMINAL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Terminal Inputs (5 Cols) */}
        <div className="lg:col-span-5 backdrop-blur-xl bg-white/5 p-6 rounded-3xl border border-white/10 space-y-5 text-right">
          <div className="flex items-center gap-2 justify-end border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-cyan-300">کنسول شبیه‌سازی و پیش‌بینی قیمت</h3>
            <Zap className="w-4 h-4 text-cyan-400 animate-pulse" />
          </div>

          {/* Quick load instructions */}
          <p className="text-xs text-white/60 leading-relaxed" dir="rtl">
            یک مجموعه برتر را از بالا کلیک کنید تا مشخصات آن بارگذاری شود، یا داده‌های یک کالکشن فرضی را برای پیش‌بینی آینده قیمت وارد کنید.
          </p>

          {/* Name & Category Inputs */}
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs text-white/60 block">مجموعه مورد بررسی</label>
              <select
                value={selectedColId}
                onChange={(e) => handleSelectCollection(e.target.value)}
                className="w-full bg-[#0f0c29]/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 text-right"
                dir="rtl"
              >
                {collections.map(c => (
                  <option key={c.id} value={c.id} className="bg-[#0f0c29]">{c.name}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs text-white/60 block">کف قیمت فعلی (ETH)</label>
                <input
                  type="number"
                  step="0.05"
                  value={floorPrice}
                  onChange={(e) => setFloorPrice(e.target.value)}
                  className="w-full bg-[#0f0c29]/50 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono text-center"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs text-white/60 block">دسته‌بندی بازار</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-[#0f0c29]/50 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500 text-right"
                  dir="rtl"
                />
              </div>
            </div>

            {/* Signal Description */}
            <div className="space-y-2">
              <label className="text-xs text-white/60 block">سیگنال‌های خبری و تغییرات بازار (اختیاری)</label>
              <textarea
                value={customSignal}
                onChange={(e) => setCustomSignal(e.target.value)}
                placeholder="مثال: حجم خرید و فروش نهنگ‌ها افزایش یافته، اخبار همکاری با متاورس تلگرام فردا منتشر می‌شود..."
                className="w-full bg-[#0f0c29]/50 border border-white/10 rounded-2xl p-3 text-xs text-white placeholder-white/20 focus:outline-none focus:border-cyan-500 text-right leading-relaxed h-24 resize-none"
                dir="rtl"
              />
            </div>
          </div>

          <button
            onClick={handleRunPrediction}
            disabled={isAnalyzing}
            className="w-full bg-gradient-to-l from-purple-600 to-cyan-500 hover:scale-[1.02] active:scale-[0.98] disabled:from-white/10 disabled:to-white/10 disabled:text-white/20 text-white rounded-2xl py-3.5 text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-purple-500/20"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-white" />
                <span>تحلیلگر هوشمند در حال پردازش تراکنش‌ها و اخبار...</span>
              </>
            ) : (
              <>
                <TrendingUp className="w-4 h-4 text-white" />
                <span>رندر پیش‌بینی ۷ روزه قیمت با Gemini AI</span>
              </>
            )}
          </button>
        </div>

        {/* Prediction Outputs Display (7 Cols) */}
        <div className="lg:col-span-7">
          {!forecast && !isAnalyzing ? (
            <div className="h-full backdrop-blur-xl bg-white/5 rounded-3xl border border-dashed border-white/25 flex flex-col items-center justify-center text-center p-8 text-white/40">
              <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center text-cyan-400 mb-3 animate-pulse">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-cyan-300 font-sans mb-1.5">آماده دریافت سیگنال</h3>
              <p className="text-xs font-sans max-w-[280px] leading-relaxed">
                مشخصات کالکشن را مشخص کرده و دکمه «رندر پیش‌بینی ۷ روزه قیمت» را فشار دهید تا مدل پیشرفته مالی Gemini الگوهای قیمتی و ریسک آن را ارزیابی کند.
              </p>
            </div>
          ) : isAnalyzing ? (
            <div className="h-full backdrop-blur-xl bg-white/5 p-8 rounded-3xl border border-white/10 flex flex-col items-center justify-center text-center space-y-4">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-4 border-cyan-500/20 border-t-cyan-500 animate-spin"></div>
                <div className="absolute inset-2 rounded-full border-4 border-purple-400/20 border-b-purple-400 animate-spin animate-reverse"></div>
              </div>
              <h3 className="text-sm font-bold text-cyan-300 font-sans">هوش مصنوعی یونی کوین در حال پیش‌بینی روندها...</h3>
              <p className="text-xs text-white/60 max-w-sm leading-relaxed" dir="rtl">
                ما در حال واکاوی الگوهای ریاضی، نوسانات تاریخی کف قیمت، سیگنال‌های فاندامنتال بلاکچین و روندهای همبستگی بازار با اتریوم هستیم تا دقیق‌ترین پیش‌بینی را آماده کنیم.
              </p>
            </div>
          ) : (
            forecast && (
              <div className="backdrop-blur-xl bg-white/5 p-6 rounded-3xl border border-white/10 space-y-6 text-right animate-scaleIn">
                
                {/* Visual Header Analysis with badges */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-white/10 pb-4">
                  
                  {/* Action advice */}
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-[9px] text-white/40 block uppercase font-mono">Trading Advice</span>
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${
                        forecast.strategicAdvice === "BUY"
                          ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                          : forecast.strategicAdvice === "SELL"
                          ? "bg-rose-500/20 text-rose-300 border-rose-500/30"
                          : "bg-amber-500/20 text-amber-300 border-amber-500/30"
                      }`}>
                        {forecast.strategicAdvice === "BUY" ? "خرید قوی (BUY)" : forecast.strategicAdvice === "SELL" ? "فروش/خروج (SELL)" : "نگهداری (HOLD)"}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-[9px] text-white/40 block uppercase font-mono">Trend Outlook</span>
                      <span className={`inline-flex items-center gap-1 text-xs font-bold ${
                        forecast.trendDirection === "BULLISH" ? "text-emerald-400" : forecast.trendDirection === "BEARISH" ? "text-rose-400" : "text-amber-400"
                      }`}>
                        {forecast.trendDirection === "BULLISH" ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                        <span>{forecast.trendDirection === "BULLISH" ? "صعودی (Bullish)" : forecast.trendDirection === "BEARISH" ? "نزولی (Bearish)" : "خنثی (Neutral)"}</span>
                      </span>
                    </div>
                  </div>

                  {/* Volatility Risk Index */}
                  <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                    <div className="text-right">
                      <span className="text-[10px] text-white/60 block">شاخص ریسک و نوسان</span>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-xs text-white/40">۱۰ (بسیار بالا)</span>
                        <div className="w-24 h-2 bg-black/40 rounded-full overflow-hidden flex flex-row-reverse">
                          <div
                            className={`h-full rounded-full ${
                              forecast.riskScore > 7 ? "bg-rose-500" : forecast.riskScore > 4 ? "bg-amber-500" : "bg-emerald-500"
                            }`}
                            style={{ width: `${forecast.riskScore * 10}%` }}
                          />
                        </div>
                        <span className="text-xs text-white/80 font-bold font-mono">{forecast.riskScore}/۱۰</span>
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                      <ShieldAlert className="w-5 h-5" />
                    </div>
                  </div>

                </div>

                {/* 7-DAY PRICE CHART USING RECHARTS */}
                <div className="space-y-2 text-right">
                  <h4 className="text-xs text-white/60">نمودار پیش‌بینی قیمت کف در ۷ روز آینده (ETH)</h4>
                  <div className="bg-black/25 p-4 rounded-2xl border border-white/10 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={forecast.pricePredictions}
                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" />
                        <XAxis
                          dataKey="day"
                          tick={{ fill: '#94a3b8', fontSize: 10 }}
                          stroke="#ffffff10"
                        />
                        <YAxis
                          tick={{ fill: '#94a3b8', fontSize: 10 }}
                          stroke="#ffffff10"
                        />
                        <Tooltip
                          contentStyle={{
                            background: '#0f0c29',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '12px',
                            textAlign: 'right',
                            fontSize: '11px',
                            color: '#e2e8f0'
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="price"
                          stroke="#06b6d4"
                          strokeWidth={2}
                          fillOpacity={1}
                          fill="url(#colorPrice)"
                          name="کف قیمت پیش‌بینی‌شده"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Analysts Notes in Persian */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed" dir="rtl">
                  
                  {/* Market Analysis Drivers */}
                  <div className="bg-black/20 p-4 rounded-2xl border border-white/10 space-y-2">
                    <span className="font-bold text-cyan-300 text-xs">تحلیل فاندامنتال و علل روند</span>
                    <p className="text-white/80 leading-relaxed font-sans">{forecast.trendExplanation}</p>
                  </div>

                  {/* Rarity Impact and strategic explanation */}
                  <div className="bg-black/20 p-4 rounded-2xl border border-white/10 space-y-3">
                    <div className="space-y-1">
                      <span className="font-bold text-purple-300 text-xs">تاثیر صفات و کمیابی (Rarity)</span>
                      <p className="text-white/80 font-sans">{forecast.rarityImpact}</p>
                    </div>
                    <div className="border-t border-white/10 pt-2 space-y-1">
                      <span className="font-bold text-white/60 text-xs">شرح استراتژی پیشنهادی</span>
                      <p className="text-white/40 font-sans">{forecast.strategicExplanation}</p>
                    </div>
                  </div>

                </div>

                {/* Hot trending categories of today */}
                <div className="bg-black/25 p-4 rounded-2xl border border-white/10 flex flex-row-reverse flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-1.5 text-white/50">
                    <Compass className="w-4 h-4 text-cyan-400" />
                    <span>سایر حوزه‌های پیشنهادی با پتانسیل بالا:</span>
                  </div>
                  <div className="flex flex-row-reverse gap-2">
                    {forecast.hotSectors.map((sec, idx) => (
                      <span
                        key={idx}
                        className="bg-[#0f0c29]/50 border border-white/10 px-2.5 py-1 rounded-lg text-[10px] text-white/80 font-medium"
                      >
                        {sec}
                      </span>
                    ))}
                  </div>
                </div>

              </div>
            )
          )}
        </div>

      </div>

    </div>
  );
}
