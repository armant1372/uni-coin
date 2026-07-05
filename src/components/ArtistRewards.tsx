import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Award, ShieldCheck, Coins, Heart, ShoppingCart, MessageSquare, 
  Users, Sparkles, Trophy, Zap, RefreshCw, Star, ArrowUpRight, CheckCircle
} from "lucide-react";

interface ArtistStats {
  address: string;
  name: string;
  avatar: string;
  salesCount: number;
  likesCount: number;
  positiveComments: number;
  communityContributions: number;
  claimedRewards: number;
}

// Initial stats for the 4 featured UniCoin artists
const INITIAL_ARTISTS_STATS: ArtistStats[] = [
  {
    address: "0xArtisana...72f1",
    name: "مریم آرتانا (Maryam Artana)",
    avatar: "https://picsum.photos/seed/maryam/150/150",
    salesCount: 12,
    likesCount: 340,
    positiveComments: 58,
    communityContributions: 6,
    claimedRewards: 120
  },
  {
    address: "0xKashanTech...12e4",
    name: "سعید نقاشان (Saeed Naqashan)",
    avatar: "https://picsum.photos/seed/saeed/150/150",
    salesCount: 8,
    likesCount: 210,
    positiveComments: 44,
    communityContributions: 9,
    claimedRewards: 85
  },
  {
    address: "0xBioForge...8831",
    name: "پوریا بیوفورج (Poriya BioForge)",
    avatar: "https://picsum.photos/seed/poriya/150/150",
    salesCount: 5,
    likesCount: 180,
    positiveComments: 31,
    communityContributions: 4,
    claimedRewards: 40
  },
  {
    address: "0xMirzaCode...5512",
    name: "میرزا کد (Mirza Code)",
    avatar: "https://picsum.photos/seed/mirza/150/150",
    salesCount: 15,
    likesCount: 420,
    positiveComments: 76,
    communityContributions: 11,
    claimedRewards: 195
  }
];

export default function ArtistRewards() {
  const [artists, setArtists] = useState<ArtistStats[]>(() => {
    const saved = localStorage.getItem("unicoin_artists_reputation_stats");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return INITIAL_ARTISTS_STATS;
  });

  const [claimNotifications, setClaimNotifications] = useState<string | null>(null);
  const [selectedArtistAddress, setSelectedArtistAddress] = useState<string>("0xArtisana...72f1");
  const [recentLiveFeed, setRecentLiveFeed] = useState<{ id: string; text: string; time: string }[]>([]);

  useEffect(() => {
    localStorage.setItem("unicoin_artists_reputation_stats", JSON.stringify(artists));
  }, [artists]);

  // Dynamic calculations
  // Reputation Score = (Sales * 150) + (Likes * 15) + (Positive Comments * 30) + (Contributions * 80)
  const calcReputationScore = (artist: ArtistStats) => {
    return (
      artist.salesCount * 150 +
      artist.likesCount * 15 +
      artist.positiveComments * 30 +
      artist.communityContributions * 80
    );
  };

  // Claimable reward tokens (UNI) = (Sales * 15) + (Likes * 1.5) + (Positive Comments * 3) + (Contributions * 8) - claimedRewards
  const calcClaimableRewards = (artist: ArtistStats) => {
    const totalEarned = (
      artist.salesCount * 15 +
      artist.likesCount * 1.5 +
      artist.positiveComments * 3 +
      artist.communityContributions * 8
    );
    return Math.max(0, Number((totalEarned - artist.claimedRewards).toFixed(1)));
  };

  const getReputationTier = (score: number) => {
    if (score >= 12000) return { label: "الماس سایبر (Cyber Diamond)", color: "text-cyan-400 border-cyan-500/40 bg-cyan-500/10", icon: Sparkles };
    if (score >= 8000) return { label: "زمرد طلایی (Golden Emerald)", color: "text-amber-400 border-amber-500/40 bg-amber-500/10", icon: Award };
    if (score >= 4000) return { label: "ستاره نقره‌ای (Silver Star)", color: "text-purple-400 border-purple-500/40 bg-purple-500/10", icon: Trophy };
    return { label: "نگین برنزی (Bronze Legend)", color: "text-rose-400 border-rose-500/40 bg-rose-500/10", icon: Star };
  };

  // Community action simulators
  const simulateAction = (address: string, actionType: "sale" | "like" | "comment" | "contribution") => {
    setArtists(prev => prev.map(art => {
      if (art.address === address) {
        const updated = { ...art };
        let text = "";
        if (actionType === "sale") {
          updated.salesCount += 1;
          text = `اثر جدیدی از «${art.name}» فروخته شد! (۱۵۰+ امتیاز اعتبار، ۱۵+ توکن)`;
        } else if (actionType === "like") {
          updated.likesCount += 1;
          text = `کاربری آثار «${art.name}» را پسندید! (۱۵+ امتیاز اعتبار، ۱.۵+ توکن)`;
        } else if (actionType === "comment") {
          updated.positiveComments += 1;
          text = `نظر مثبت هوش‌سنجی شده برای «${art.name}» ثبت شد! (۳۰+ امتیاز اعتبار، ۳+ توکن)`;
        } else if (actionType === "contribution") {
          updated.communityContributions += 1;
          text = `«${art.name}» کارگاهی برای جامعه برگزار کرد! (۸۰+ امتیاز اعتبار، ۸+ توکن)`;
        }

        // Add to live feed
        setRecentLiveFeed(feed => [
          {
            id: Math.random().toString(),
            text,
            time: new Date().toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
          },
          ...feed.slice(0, 5)
        ]);

        return updated;
      }
      return art;
    }));
  };

  const handleClaim = (address: string) => {
    const artist = artists.find(a => a.address === address);
    if (!artist) return;

    const claimable = calcClaimableRewards(artist);
    if (claimable <= 0) {
      setClaimNotifications(`هیچ توکن پاداش معلقی برای «${artist.name}» جهت دریافت وجود ندارد.`);
      setTimeout(() => setClaimNotifications(null), 4000);
      return;
    }

    setArtists(prev => prev.map(art => {
      if (art.address === address) {
        return {
          ...art,
          claimedRewards: art.claimedRewards + claimable
        };
      }
      return art;
    }));

    setClaimNotifications(`تبریک! مقدار ${claimable} توکن پاداش UNI با موفقیت به کیف پول ${artist.name} منتقل شد.`);
    setTimeout(() => setClaimNotifications(null), 4500);
  };

  const handleResetReputation = () => {
    setArtists(INITIAL_ARTISTS_STATS);
    setRecentLiveFeed([]);
    setClaimNotifications("سیستم اعتبار و پاداش هنرمندان به حالت پیش‌فرض بازنشانی شد.");
    setTimeout(() => setClaimNotifications(null), 3000);
  };

  // Sort artists for Leaderboard
  const rankedArtists = [...artists].sort((a, b) => calcReputationScore(b) - calcReputationScore(a));

  const selectedArtist = artists.find(a => a.address === selectedArtistAddress) || artists[0];
  const selectedScore = calcReputationScore(selectedArtist);
  const selectedTier = getReputationTier(selectedScore);
  const selectedClaimable = calcClaimableRewards(selectedArtist);

  return (
    <div className="space-y-8 animate-fadeIn text-right" dir="rtl">
      
      {/* Header Introduction Card */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0c0823]/80 via-[#120a3a]/80 to-[#1e0f54]/60 p-6 md:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 justify-end md:justify-start">
              <span className="text-[10px] text-cyan-300 font-bold bg-cyan-500/10 px-2.5 py-1 rounded-xl border border-cyan-500/20 uppercase font-mono">
                Proof of Creation & Reputation
              </span>
              <Award className="w-5 h-5 text-cyan-400 animate-bounce" />
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-white leading-tight">
              سیستم پاداش هوشمند و اعتبار سنجی هنرمندان
            </h2>
            <p className="text-xs md:text-sm text-white/60 max-w-3xl leading-relaxed">
              این سیستم با پایش مستمر بلاکچین و رفتارهای تعاملی جامعه، شایستگی و اعتبار هنرمندان را بر اساس حجم معاملات، لایک‌ها، تحلیل احساسات نظرات و میزان مشارکت‌های جامعه محاسبه کرده و توکن‌های پاداش حاکمیتی <span className="text-cyan-300 font-bold">UNI-REP</span> به آن‌ها تخصیص می‌دهد.
            </p>
          </div>
          
          <button
            onClick={handleResetReputation}
            className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white border border-white/10 px-4 py-2 rounded-xl text-xs transition-all cursor-pointer whitespace-nowrap self-end md:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>بازنشانی پیش‌فرض</span>
          </button>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* RIGHT COLUMN: Artist Profile Selector & Simulation Dashboard */}
        <div className="xl:col-span-2 space-y-6">
          
          {/* Artist selector tabs */}
          <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-3xl p-4">
            <span className="text-[10px] text-white/40 block pb-2 pr-2">انتخاب هنرمند جهت بررسی شاخص‌ها و پاداش‌ها:</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {artists.map((art) => {
                const score = calcReputationScore(art);
                const isSelected = selectedArtistAddress === art.address;
                return (
                  <button
                    key={art.address}
                    onClick={() => setSelectedArtistAddress(art.address)}
                    className={`flex items-center gap-2.5 p-3 rounded-2xl border transition-all text-right ${
                      isSelected
                        ? "bg-gradient-to-l from-purple-500/20 to-cyan-500/20 border-cyan-500/40 shadow-lg text-white"
                        : "bg-white/5 border-transparent text-white/60 hover:bg-white/10 hover:text-white"
                    } cursor-pointer`}
                  >
                    <img 
                      src={art.avatar} 
                      alt={art.name} 
                      className="w-8 h-8 rounded-full border border-white/20 object-cover shrink-0" 
                    />
                    <div className="truncate">
                      <div className="text-[11px] font-black leading-tight">{art.name.split(" ")[0]}</div>
                      <div className="text-[9px] text-cyan-300 font-mono mt-0.5">{score} pts</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dynamic Artist Scorecard Detail */}
          <div className="backdrop-blur-lg bg-slate-950/80 border border-white/10 rounded-3xl p-6 space-y-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl"></div>
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-white/10">
              <div className="flex items-center gap-4">
                <img 
                  src={selectedArtist.avatar} 
                  alt={selectedArtist.name} 
                  className="w-16 h-16 rounded-2xl border-2 border-cyan-500/20 object-cover shadow-lg" 
                />
                <div>
                  <h3 className="text-lg font-black text-white">{selectedArtist.name}</h3>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-[10px] text-white/50">آدرس بلاکچین:</span>
                    <span className="text-[10px] text-cyan-300 font-mono">{selectedArtist.address}</span>
                  </div>
                </div>
              </div>

              {/* Tier Badge */}
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold ${selectedTier.color}`}>
                <selectedTier.icon className="w-4 h-4 shrink-0" />
                <span>{selectedTier.label}</span>
              </div>
            </div>

            {/* Reputation points calculation card */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Total Reputation Score */}
              <div className="bg-[#0c0827]/60 border border-white/5 rounded-2xl p-5 text-center flex flex-col justify-between space-y-3 relative overflow-hidden">
                <div className="absolute -top-1 -left-1 w-12 h-12 bg-cyan-400/10 rounded-full blur-xl"></div>
                <div>
                  <span className="text-[10px] text-white/40 block">کل امتیاز اعتبار (Reputation Score)</span>
                  <div className="text-3xl font-black text-cyan-300 font-mono tracking-tight mt-1 animate-pulse">
                    {selectedScore}
                  </div>
                </div>
                <div className="text-[9px] text-white/50 border-t border-white/5 pt-2">
                  ضریب ارتقای اعتبار بر اساس فعالیت
                </div>
              </div>

              {/* Claimable UNI Reward Tokens */}
              <div className="bg-[#0c0827]/60 border border-white/5 rounded-2xl p-5 text-center flex flex-col justify-between space-y-3 relative overflow-hidden">
                <div className="absolute -top-1 -left-1 w-12 h-12 bg-purple-400/10 rounded-full blur-xl"></div>
                <div>
                  <span className="text-[10px] text-white/40 block">پاداش معلق (Claimable Tokens)</span>
                  <div className="text-3xl font-black text-purple-300 font-mono tracking-tight mt-1 flex items-center justify-center gap-1">
                    <Coins className="w-6 h-6 text-purple-400 shrink-0" />
                    <span>{selectedClaimable} <span className="text-xs">UNI</span></span>
                  </div>
                </div>
                <button
                  onClick={() => handleClaim(selectedArtist.address)}
                  disabled={selectedClaimable <= 0}
                  className={`w-full py-1.5 rounded-xl text-[10px] font-black transition-all cursor-pointer ${
                    selectedClaimable > 0
                      ? "bg-gradient-to-l from-purple-600 to-cyan-500 text-slate-950 hover:scale-[1.02] shadow-lg"
                      : "bg-white/5 text-white/30 border border-white/5 cursor-not-allowed"
                  }`}
                >
                  انتقال به کیف پول (Claim)
                </button>
              </div>

              {/* Already Claimed */}
              <div className="bg-[#0c0827]/60 border border-white/5 rounded-2xl p-5 text-center flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-[10px] text-white/40 block">پاداش‌های برداشت شده قبلی</span>
                  <div className="text-3xl font-black text-slate-300 font-mono tracking-tight mt-1 flex items-center justify-center gap-1">
                    <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                    <span>{selectedArtist.claimedRewards} <span className="text-xs">UNI</span></span>
                  </div>
                </div>
                <div className="text-[9px] text-emerald-400/80 bg-emerald-500/5 border border-emerald-500/10 rounded-xl py-1 px-2">
                  انتقال یافته به کیف پول مبدا
                </div>
              </div>

            </div>

            {/* Multi-Criteria Metrics Grid */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-white/70">تراکنش‌ها و سنجه‌های تفصیلی حاکمیت اعتبار</h4>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                
                {/* 1. NFT Sales */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col justify-between space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-white/40">تعداد فروش</span>
                    <ShoppingCart className="w-3.5 h-3.5 text-cyan-400" />
                  </div>
                  <div className="text-xl font-bold font-mono text-white">{selectedArtist.salesCount}</div>
                  <div className="text-[9px] text-cyan-300">هر فروش: ۱۵۰ امتیاز</div>
                </div>

                {/* 2. NFT Likes */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col justify-between space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-white/40">کل پسندها</span>
                    <Heart className="w-3.5 h-3.5 text-rose-400" />
                  </div>
                  <div className="text-xl font-bold font-mono text-white">{selectedArtist.likesCount}</div>
                  <div className="text-[9px] text-rose-300">هر لایک: ۱۵ امتیاز</div>
                </div>

                {/* 3. Positive Comments */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col justify-between space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-white/40">نظرات مثبت</span>
                    <MessageSquare className="w-3.5 h-3.5 text-purple-400" />
                  </div>
                  <div className="text-xl font-bold font-mono text-white">{selectedArtist.positiveComments}</div>
                  <div className="text-[9px] text-purple-300">هر نظر: ۳۰ امتیاز</div>
                </div>

                {/* 4. Community Contributions */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col justify-between space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-white/40">همکاری‌های جامعه</span>
                    <Users className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div className="text-xl font-bold font-mono text-white">{selectedArtist.communityContributions}</div>
                  <div className="text-[9px] text-amber-300">هر مشارکت: ۸۰ امتیاز</div>
                </div>

              </div>
            </div>

            {/* interactive Simulator Controls */}
            <div className="bg-[#0c0827]/50 border border-cyan-500/20 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <h4 className="text-xs font-bold text-cyan-300">شبیه‌ساز تعاملی جامعه (Reputation & Reward Simulator)</h4>
                <Zap className="w-4 h-4 text-cyan-400 animate-pulse" />
              </div>
              <p className="text-[10px] text-white/50">
                در این بخش به صورت زنده تعاملات کاربران پلتفرم را با آثار و رویدادهای این هنرمند شبیه‌سازی کنید تا تاثیر لحظه‌ای آن بر امتیاز اعتبار، مدال‌های حاکمیتی و توکن‌های پاداش را مشاهده فرمایید:
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <button
                  onClick={() => simulateAction(selectedArtist.address, "sale")}
                  className="bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/20 py-2 px-3 rounded-xl text-[10px] font-bold transition-all hover:scale-[1.02] cursor-pointer"
                >
                  🛍️ ثبت فروش اثر (+۱۵۰)
                </button>
                <button
                  onClick={() => simulateAction(selectedArtist.address, "like")}
                  className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 py-2 px-3 rounded-xl text-[10px] font-bold transition-all hover:scale-[1.02] cursor-pointer"
                >
                  💖 لایک آثار (+۱۵)
                </button>
                <button
                  onClick={() => simulateAction(selectedArtist.address, "comment")}
                  className="bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/20 py-2 px-3 rounded-xl text-[10px] font-bold transition-all hover:scale-[1.02] cursor-pointer"
                >
                  💬 نظر مثبت سنجش (+۳۰)
                </button>
                <button
                  onClick={() => simulateAction(selectedArtist.address, "contribution")}
                  className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/20 py-2 px-3 rounded-xl text-[10px] font-bold transition-all hover:scale-[1.02] cursor-pointer"
                >
                  🤝 مشارکت جامعه (+۸۰)
                </button>
              </div>
            </div>

          </div>

          {/* Interactive Simulation Notifications Feed */}
          {recentLiveFeed.length > 0 && (
            <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-3xl p-5 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-white/40 font-mono uppercase">Live Block-Explorer logs</span>
                <h4 className="text-xs font-black text-white/80">وقایع‌نگار زنده بلاکچین و سیستم اعتبارسنجی</h4>
              </div>
              <div className="space-y-2">
                {recentLiveFeed.map((feed) => (
                  <div key={feed.id} className="flex justify-between items-center bg-black/35 rounded-xl px-4 py-2 text-[10px] font-mono border border-white/5 text-right">
                    <span className="text-white/80">{feed.text}</span>
                    <span className="text-cyan-400 shrink-0 mr-3">{feed.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* LEFT COLUMN: Reputation Leaderboard & System Rules */}
        <div className="space-y-6">
          
          {/* 1. Artist Reputation Leaderboard */}
          <div className="backdrop-blur-md bg-[#0a071d]/80 border border-white/10 rounded-3xl p-6 space-y-4">
            <div className="border-b border-white/5 pb-3 flex items-center justify-between">
              <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
              <h3 className="font-black text-sm text-white">جدول رتبه‌بندی هنرمندان (Reputation Leaderboard)</h3>
            </div>

            <div className="space-y-3">
              {rankedArtists.map((art, index) => {
                const score = calcReputationScore(art);
                const tier = getReputationTier(score);
                const isSelected = selectedArtistAddress === art.address;
                
                return (
                  <div
                    key={art.address}
                    onClick={() => setSelectedArtistAddress(art.address)}
                    className={`flex items-center justify-between p-3 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-cyan-500/10 border-cyan-500/30"
                        : "bg-white/5 border-transparent hover:bg-white/10"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Rank badge */}
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                        index === 0 ? "bg-amber-500 text-slate-950" :
                        index === 1 ? "bg-slate-300 text-slate-950" :
                        index === 2 ? "bg-amber-700 text-white" :
                        "bg-white/10 text-white/50"
                      }`}>
                        {index + 1}
                      </span>
                      
                      <img 
                        src={art.avatar} 
                        alt={art.name} 
                        className="w-9 h-9 rounded-xl object-cover border border-white/10" 
                      />
                      
                      <div className="text-right">
                        <span className="text-xs font-bold block text-white">{art.name.split(" ")[0]}</span>
                        <span className="text-[9px] text-white/40">{tier.label.split(" ")[0]}</span>
                      </div>
                    </div>

                    <div className="text-left font-mono">
                      <div className="text-xs font-black text-cyan-300">{score}</div>
                      <div className="text-[8px] text-white/30">امتیاز کل</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. System Rules & Algorithmic Distribution Box */}
          <div className="backdrop-blur-md bg-[#0a071d]/80 border border-white/10 rounded-3xl p-6 space-y-4">
            <div className="border-b border-white/5 pb-3">
              <h3 className="font-black text-sm text-white">الگوریتم پاداش و ارتقای اعتبار</h3>
            </div>

            <div className="space-y-3 text-xs text-white/70 leading-relaxed font-sans">
              <p>
                ارتقای رتبه هنرمندان و تخصیص جوایز، مبتنی بر فرمول‌های ریاضی و بدون دخالت عوامل انسانی انجام می‌شود:
              </p>

              <div className="bg-black/30 rounded-xl p-3 border border-white/5 space-y-2">
                <div className="flex justify-between text-[10px]">
                  <span className="font-mono text-cyan-300">150 Pts / 15 UNI</span>
                  <span>هر فروش قطعی اثر:</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="font-mono text-cyan-300">15 Pts / 1.5 UNI</span>
                  <span>هر لایک کاربران:</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="font-mono text-cyan-300">30 Pts / 3 UNI</span>
                  <span>هر نظر مثبت (احساسات بالا):</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="font-mono text-cyan-300">80 Pts / 8 UNI</span>
                  <span>مشارکت‌های آموزشی و جامعه:</span>
                </div>
              </div>

              <div className="pt-2 text-[10px] text-white/40 space-y-1">
                <div className="flex items-center gap-1.5 justify-end">
                  <span>امتیاز بالاتر از ۱۲,۰۰۰</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                </div>
                <p className="text-left font-mono text-cyan-400">Tier: Cyber Diamond 💎</p>

                <div className="flex items-center gap-1.5 justify-end pt-1">
                  <span>امتیاز بین ۸,۰۰۰ تا ۱۲,۰۰۰</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                </div>
                <p className="text-left font-mono text-amber-400">Tier: Golden Emerald 🏆</p>
                
                <div className="flex items-center gap-1.5 justify-end pt-1">
                  <span>امتیاز بین ۴,۰۰۰ تا ۸,۰۰۰</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>
                </div>
                <p className="text-left font-mono text-purple-400">Tier: Silver Star ⭐</p>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Popup / Inline Notification Alert */}
      {claimNotifications && (
        <div className="fixed bottom-6 left-6 z-50 animate-slideIn max-w-sm">
          <div className="bg-slate-900 border border-cyan-500/30 text-white p-4 rounded-2xl shadow-2xl flex items-start gap-3">
            <Coins className="w-6 h-6 text-cyan-400 shrink-0 mt-0.5 animate-bounce" />
            <div className="space-y-1 text-right">
              <h5 className="text-xs font-black text-cyan-300">سیستم پاداش هنرمندان</h5>
              <p className="text-[11px] text-white/80 leading-relaxed font-sans">{claimNotifications}</p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
