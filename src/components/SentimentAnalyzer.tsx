import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  TrendingUp, TrendingDown, MessagesSquare, MessageCircle, Twitter, 
  HelpCircle, RefreshCw, AlertTriangle, ShieldCheck, Flame, Gauge, Info,
  Search, BarChart2, PieChart as PieIcon, Sparkles, AlertCircle
} from "lucide-react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid } from "recharts";

interface CollectionBrief {
  id: string;
  name: string;
  category: string;
}

const COLLECTIONS: CollectionBrief[] = [
  { id: "col-1", name: "یوزپلنگ‌های سایبری (Cyber Cheetahs)", category: "هنر دیجیتال / ژنراتیو" },
  { id: "col-2", name: "نگارگری آینده (Future Miniatures)", category: "هنرهای تجسمی / کلاسیک سایبر" },
  { id: "col-3", name: "آواهای غیرمتمرکز (Decentralized Beats)", category: "موسیقی و ویدیو" },
  { id: "col-4", name: "کالیگرافی بلاکچین (Blockchain Calligraphy)", category: "کالیگرافی و تایپوگرافی" }
];

interface SimulatedFeed {
  source: string;
  author: string;
  content: string;
  sentiment: "POSITIVE" | "NEUTRAL" | "NEGATIVE";
  timestamp: string;
}

interface SentimentData {
  positivePct: number;
  neutralPct: number;
  negativePct: number;
  polarity: number;
  rating: string;
  summary: string;
  bullishDrivers: string[];
  bearishDrivers: string[];
  simulatedFeeds: SimulatedFeed[];
}

export default function SentimentAnalyzer() {
  const [selectedCol, setSelectedCol] = useState<CollectionBrief>(COLLECTIONS[0]);
  const [customProjectName, setCustomProjectName] = useState<string>("");
  const [customProjectCat, setCustomProjectCat] = useState<string>("هنر دیجیتال");
  const [isAnalyzingCustom, setIsAnalyzingCustom] = useState<boolean>(false);

  const [sentiment, setSentiment] = useState<SentimentData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Trigger analysis
  const runSentimentAnalysis = async (colName: string, category: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/nft/analyze-sentiment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          collectionName: colName,
          category: category,
        }),
      });

      if (!response.ok) {
        throw new Error("خطا در برقراری ارتباط با هسته تحلیل احساسات هوش مصنوعی.");
      }

      const data = await response.json();
      setSentiment(data);
    } catch (err: any) {
      console.error(err);
      setError("خطا در تجزیه و تحلیل احساسات پروژه. لطفاً دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  };

  // Run initial analysis
  useEffect(() => {
    runSentimentAnalysis(selectedCol.name, selectedCol.category);
  }, [selectedCol]);

  const handleAnalyzeCustom = () => {
    if (!customProjectName.trim()) return;
    setIsAnalyzingCustom(true);
    runSentimentAnalysis(customProjectName, customProjectCat);
  };

  // Chart data formatting
  const getChartData = () => {
    if (!sentiment) return [];
    return [
      { name: "مثبت (برندگان)", value: sentiment.positivePct, color: "#10b981" },
      { name: "خنثی (نظاره‌گران)", value: sentiment.neutralPct, color: "#64748b" },
      { name: "منفی (تردیدها)", value: sentiment.negativePct, color: "#f43f5e" }
    ];
  };

  const chartData = getChartData();

  // Generate 7-day sentiment trend data dynamically based on active sentiment
  const getTrendData = () => {
    if (!sentiment) return [];
    const days = ["۶ روز پیش", "۵ روز پیش", "۴ روز پیش", "۳ روز پیش", "۲ روز پیش", "دیروز", "امروز"];
    return days.map((day, idx) => {
      const dayFactor = (idx - 3) * 2;
      const positiveVal = Math.max(10, Math.min(95, Math.round(sentiment.positivePct + dayFactor + Math.sin(idx) * 4)));
      const negativeVal = Math.max(5, Math.min(45, Math.round(sentiment.negativePct - dayFactor + Math.cos(idx) * 3)));
      const polarityVal = Math.max(-100, Math.min(100, Math.round(positiveVal - negativeVal)));
      return {
        day,
        "مثبت": positiveVal,
        "منفی": negativeVal,
        "شاخص کل": polarityVal,
      };
    });
  };

  const trendData = getTrendData();

  return (
    <div className="space-y-8 animate-fadeIn" dir="rtl">
      
      {/* Top Header Panel */}
      <div className="relative overflow-hidden backdrop-blur-md bg-white/5 border border-white/10 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="absolute top-[-50px] right-[-50px] w-48 h-48 bg-purple-500/10 rounded-full blur-3xl"></div>
        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <MessagesSquare className="w-5 h-5 animate-pulse" />
            </span>
            <span className="text-xs font-mono font-semibold text-purple-400 tracking-wider">UNICoin NLP & Sentiment Center</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black bg-gradient-to-l from-purple-400 to-cyan-400 bg-clip-text text-transparent">
            ابزار تحلیل احساسات و هیجان بازار NFT
          </h1>
          <p className="text-xs text-white/60 max-w-2xl leading-relaxed">
            این سیستم پیشرفته با استفاده از تحلیل متون چند رسانه‌ای دیسکورد، ایکس (توییتر سابق)، ردیت و نشریات تخصصی وب۳، روندهای روانی حاکم بر پروژه‌ها (خوش‌بینی شدید، ترس، تردید و خنثی بودن) را پایش کرده و نمایی آماری-تحلیلی ارائه می‌دهد.
          </p>
        </div>

        <button
          onClick={() => runSentimentAnalysis(
            isAnalyzingCustom ? customProjectName : selectedCol.name, 
            isAnalyzingCustom ? customProjectCat : selectedCol.category
          )}
          disabled={loading}
          className="relative z-10 shrink-0 flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs px-4 py-2.5 rounded-xl transition-all font-sans font-medium"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-cyan-400" : ""}`} />
          <span>اسکن مجدد شبکه‌ها</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* RIGHT COLUMN: Project Selection & Crawler controls */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Default Collections List */}
          <div className="glass-panel border border-white/10 rounded-2xl p-5 space-y-4">
            <div className="border-b border-white/5 pb-3">
              <h3 className="font-bold text-sm text-cyan-300 flex items-center gap-2">
                <BarChart2 className="w-4 h-4" />
                <span>لیست پروژه‌های تحت پایش</span>
              </h3>
            </div>

            <div className="space-y-2">
              {COLLECTIONS.map((col) => (
                <button
                  key={col.id}
                  onClick={() => {
                    setIsAnalyzingCustom(false);
                    setSelectedCol(col);
                  }}
                  className={`w-full text-right px-4 py-3 rounded-xl transition-all border ${
                    !isAnalyzingCustom && selectedCol.id === col.id
                      ? "bg-cyan-500/20 border-cyan-500/40 text-cyan-300 font-bold"
                      : "bg-white/5 border-transparent text-white/70 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="text-xs block">{col.name}</span>
                  <span className="text-[9px] text-white/40 font-mono mt-0.5 block">{col.category}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Crawl Custom NFT Project */}
          <div className="glass-panel border border-white/10 rounded-2xl p-5 space-y-4">
            <div className="border-b border-white/5 pb-3">
              <h3 className="font-bold text-sm text-purple-300 flex items-center gap-2">
                <Search className="w-4 h-4" />
                <span>تحلیل سفارشی هر پروژه‌ای</span>
              </h3>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[10px] text-white/50 block mb-1">نام پروژه یا هشتگ NFT:</label>
                <input 
                  type="text" 
                  placeholder="مثال: Bored Ape Yacht Club" 
                  value={customProjectName}
                  onChange={(e) => setCustomProjectName(e.target.value)}
                  className="w-full bg-[#0a071d]/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-white/20 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-white/50 block mb-1">دسته‌بندی موضوعی:</label>
                <select 
                  value={customProjectCat}
                  onChange={(e) => setCustomProjectCat(e.target.value)}
                  className="w-full bg-[#0a071d]/60 border border-white/10 rounded-xl px-2 py-2 text-xs text-white focus:outline-none"
                >
                  <option value="هنر دیجیتال">هنر دیجیتال (Digital Art)</option>
                  <option value="ژنراتیو و کلکسیونی">آواتار و کلکسیونی (Generative)</option>
                  <option value="کارت‌های بازی">گیمینگ و وب۳ (Gaming/Web3)</option>
                  <option value="کالیگرافی">خطاطی و دیزاین (Design)</option>
                </select>
              </div>

              <button
                onClick={handleAnalyzeCustom}
                disabled={loading || !customProjectName.trim()}
                className="w-full bg-gradient-to-l from-purple-600 to-cyan-500 hover:opacity-90 disabled:opacity-50 text-white font-bold text-xs py-2 px-4 rounded-xl transition-all"
              >
                شروع خزیدن و تحلیل احساسات
              </button>
            </div>
          </div>

        </div>

        {/* LEFT COLUMN: Visual Sentiment Reports and Social Stream */}
        <div className="lg:col-span-3 space-y-6">
          
          {loading ? (
            <div className="glass-panel border border-white/10 rounded-2xl p-20 flex flex-col items-center justify-center space-y-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-2 border-t-purple-400 border-r-cyan-500 border-b-transparent border-l-transparent animate-spin"></div>
                <MessagesSquare className="w-6 h-6 text-purple-400 absolute inset-0 m-auto animate-pulse" />
              </div>
              <p className="text-sm font-medium text-purple-300 font-sans">هوش مصنوعی یونی کوین در حال خزیدن در دیسکورد، ردیت و شبکه‌های اجتماعی است...</p>
              <p className="text-xs text-white/40">در حال پردازش داده‌های زبانی و سنجش دوقطبی روانی بازار</p>
            </div>
          ) : error ? (
            <div className="glass-panel border border-rose-500/20 bg-rose-950/20 rounded-2xl p-12 text-center space-y-4">
              <p className="text-rose-400 font-sans text-sm">{error}</p>
              <button
                onClick={() => runSentimentAnalysis(selectedCol.name, selectedCol.category)}
                className="bg-rose-500/20 border border-rose-500/40 text-rose-300 px-4 py-2 rounded-xl text-xs"
              >
                کوشش مجدد اسکن
              </button>
            </div>
          ) : sentiment ? (
            <div className="space-y-6">
              
              {/* Core metrics visualizers */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Visual Circle Donut Chart Card */}
                <div className="md:col-span-1 glass-panel border border-white/10 rounded-2xl p-5 flex flex-col justify-between items-center text-center">
                  <span className="text-[11px] text-white/50 block font-bold">نمودار توزیع عاطفی بازار</span>
                  
                  <div className="w-full h-40 relative flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData}
                          innerRadius={45}
                          outerRadius={65}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                    
                    <div className="absolute text-center">
                      <span className="text-2xl font-black text-emerald-400 font-mono block">+{sentiment.polarity}</span>
                      <span className="text-[9px] text-white/40">قطبیت هیجان</span>
                    </div>
                  </div>

                  <div className="flex gap-4 text-[10px] text-white/70">
                    <div className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                      <span>{sentiment.positivePct}% مثبت</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-500"></span>
                      <span>{sentiment.neutralPct}% خنثی</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                      <span>{sentiment.negativePct}% منفی</span>
                    </div>
                  </div>
                </div>

                {/* Rating Card */}
                <div className="md:col-span-2 glass-panel border border-white/10 rounded-2xl p-6 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] text-white/50 font-bold">شاخص جو روانی و سیگنال اجتماعی</span>
                      <span className="text-[10px] bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded-full font-mono">
                        اسکن زنده وب۳
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                        <Gauge className="w-8 h-8 animate-pulse" />
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-white/40 block">وضعیت فعلی احساسات:</span>
                        <h4 className="text-xl font-black text-emerald-300 font-sans mt-0.5">{sentiment.rating}</h4>
                      </div>
                    </div>

                    <p className="text-xs text-white/80 leading-relaxed font-sans pt-1">
                      {sentiment.summary}
                    </p>
                  </div>

                  <div className="border-t border-white/5 pt-3 flex justify-between items-center text-[10px] text-white/40">
                    <span className="flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-amber-500" />
                      <span>میزان شادابی جامعه دیسکورد: بسیار پرحرارت</span>
                    </span>
                    <span>شاخص ترس و طمع: ۶۸ (طمع معتدل)</span>
                  </div>
                </div>

              </div>

              {/* Sentiment Trend Line Chart (Last 7 Days) */}
              <div className="glass-panel border border-white/10 rounded-3xl p-6 space-y-4">
                <div className="flex justify-between items-center border-b border-white/5 pb-3">
                  <div className="text-right">
                    <span className="text-[10px] text-white/40 block uppercase font-mono">Trend Analysis</span>
                    <h3 className="font-black text-sm text-cyan-300">نمودار تغییرات جو روانی ۷ روز اخیر (Sentiment Trend)</h3>
                  </div>
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-xl border border-emerald-500/20 font-bold">
                    سیگنال صعودی وب۳
                  </span>
                </div>

                <div className="w-full h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis 
                        dataKey="day" 
                        stroke="rgba(255,255,255,0.4)" 
                        style={{ fontSize: 10, fontFamily: "sans-serif" }} 
                      />
                      <YAxis 
                        stroke="rgba(255,255,255,0.4)" 
                        style={{ fontSize: 10 }} 
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: "#0d0a27", 
                          borderColor: "rgba(255,255,255,0.1)",
                          borderRadius: "12px",
                          textAlign: "right",
                          direction: "rtl"
                        }} 
                      />
                      <Line 
                        type="monotone" 
                        dataKey="مثبت" 
                        stroke="#10b981" 
                        strokeWidth={3} 
                        dot={{ r: 4 }} 
                        activeDot={{ r: 6 }} 
                      />
                      <Line 
                        type="monotone" 
                        dataKey="منفی" 
                        stroke="#f43f5e" 
                        strokeWidth={2} 
                        dot={{ r: 3 }} 
                      />
                      <Line 
                        type="monotone" 
                        dataKey="شاخص کل" 
                        stroke="#06b6d4" 
                        strokeWidth={3} 
                        strokeDasharray="4 4"
                        dot={{ r: 4 }} 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex justify-center gap-6 text-[10px] text-white/50 pt-2 font-sans">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-[#10b981] inline-block"></span>
                    <span>احساسات مثبت (٪)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-[#f43f5e] inline-block"></span>
                    <span>احساسات منفی (٪)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-0.5 border-t border-dashed border-[#06b6d4] inline-block"></span>
                    <span>قدرت روند (Polarity)</span>
                  </div>
                </div>
              </div>

              {/* Bullish & Bearish Sentiment Indicators */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* BULLISH DRIVERS */}
                <div className="bg-emerald-950/20 border border-emerald-500/20 rounded-2xl p-5 space-y-3">
                  <h4 className="font-bold text-xs text-emerald-400 flex items-center gap-1.5 border-b border-emerald-500/10 pb-2">
                    <TrendingUp className="w-4 h-4" />
                    <span>محرک‌های صعودی و کانون‌های خوش‌بینی</span>
                  </h4>
                  <ul className="space-y-2 text-xs text-white/80 pr-1 list-disc list-inside">
                    {sentiment.bullishDrivers.map((driver, idx) => (
                      <li key={idx} className="leading-relaxed text-right pl-3">
                        {driver}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* BEARISH RISKS */}
                <div className="bg-rose-950/20 border border-rose-500/20 rounded-2xl p-5 space-y-3">
                  <h4 className="font-bold text-xs text-rose-400 flex items-center gap-1.5 border-b border-rose-500/10 pb-2">
                    <TrendingDown className="w-4 h-4" />
                    <span>نشانه‌های خطر و سیگنال‌های بدبینانه</span>
                  </h4>
                  <ul className="space-y-2 text-xs text-white/80 pr-1 list-disc list-inside">
                    {sentiment.bearishDrivers.map((driver, idx) => (
                      <li key={idx} className="leading-relaxed text-right pl-3">
                        {driver}
                      </li>
                    ))}
                  </ul>
                </div>

              </div>

              {/* Simulated Social Feeds Stream */}
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-white flex items-center gap-2">
                  <Twitter className="w-4.5 h-4.5 text-cyan-400" />
                  <span>خوراک شبکه‌های اجتماعی پایش شده (Simulated Social Audit)</span>
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sentiment.simulatedFeeds.map((feed, idx) => (
                    <div 
                      key={idx} 
                      className="bg-white/5 border border-white/5 rounded-xl p-4 space-y-3 transition-all hover:bg-white/10"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-cyan-300 font-mono">
                            {feed.author[1]?.toUpperCase() || "A"}
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-bold text-white block font-mono">{feed.author}</span>
                            <span className="text-[9px] text-white/40 block">{feed.source} • {feed.timestamp}</span>
                          </div>
                        </div>

                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          feed.sentiment === "POSITIVE" 
                            ? "bg-emerald-500/20 text-emerald-300"
                            : feed.sentiment === "NEGATIVE"
                            ? "bg-rose-500/20 text-rose-300"
                            : "bg-slate-500/20 text-slate-300"
                        }`}>
                          {feed.sentiment === "POSITIVE" ? "مثبت" : feed.sentiment === "NEGATIVE" ? "منفی" : "خنثی"}
                        </span>
                      </div>

                      <p className="text-xs text-white/80 leading-relaxed font-sans text-right">
                        {feed.content}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          ) : null}

        </div>

      </div>

    </div>
  );
}
