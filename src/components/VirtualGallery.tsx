import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Sliders, Paintbrush, SlidersHorizontal, Eye, ShoppingCart, 
  Tag, MessageSquare, Volume2, Award, Music, Sparkles, Grid, 
  LayoutList, Sun, Layers, ShieldCheck, Heart, Download
} from "lucide-react";
import { NFTItem } from "../types";
import { jsPDF } from "jspdf";

interface VirtualGalleryProps {
  nfts: NFTItem[];
  onBuyNFT: (id: string) => void;
  onLikeNFT: (id: string) => void;
  userWalletAddress: string;
  triggerNotification: (message: string, type: "success" | "info" | "error") => void;
}

interface ArtistProfile {
  address: string;
  name: string;
  avatar: string;
  bio: string;
  joinDate: string;
}

const ARTISTS: ArtistProfile[] = [
  {
    address: "0xArtisana...72f1",
    name: "مریم آرتانا (Maryam Artana)",
    avatar: "https://picsum.photos/seed/maryam/150/150",
    bio: "هنرمند برجسته نگارگری نوین و مینیاتور دیجیتال سایبرپانک. برنده مقام نخست جشنواره هنرهای تعاملی متاورس ۲۰۲۵.",
    joinDate: "مهر ۱۴۰۴"
  },
  {
    address: "0xKashanTech...12e4",
    name: "سعید نقاشان (Saeed Naqashan)",
    avatar: "https://picsum.photos/seed/saeed/150/150",
    bio: "طراح سنتی فرش اصفهان و کاشان با بیش از ۲۰ سال سابقه سنتی، پیشگام ادغام الگوهای ریاضی بلاکچین در پودهای نوری.",
    joinDate: "آبان ۱۴۰۴"
  },
  {
    address: "0xBioForge...8831",
    name: "پوریا بیوفورج (Poriya BioForge)",
    avatar: "https://picsum.photos/seed/poriya/150/150",
    bio: "مدل‌ساز سه بعدی حیات وحش دیجیتال و گرافیست مکانیکی با تمرکز بر حفظ دیجیتالی حیات وحش رو به انقراض خلیج فارس.",
    joinDate: "اسفند ۱۴۰۴"
  },
  {
    address: "0xMirzaCode...5512",
    name: "میرزا کد (Mirza Code)",
    avatar: "https://picsum.photos/seed/mirza/150/150",
    bio: "کالیگرافر برتر و توسعه‌دهنده سالیدیتی. تلفیق متون عرفانی ادبیات با کدهای غیرمتمرکز اتریوم به سبک نئون تایپوگرافی.",
    joinDate: "دی ۱۴۰۴"
  }
];

export default function VirtualGallery({ 
  nfts, 
  onBuyNFT, 
  onLikeNFT, 
  userWalletAddress,
  triggerNotification
}: VirtualGalleryProps) {
  
  // Artist Selection
  const [selectedArtist, setSelectedArtist] = useState<ArtistProfile>(ARTISTS[0]);

  // Visual Customization States
  const [theme, setTheme] = useState<"cyber" | "persian" | "minimal" | "matrix">("cyber");
  const [lighting, setLighting] = useState<number>(85); // 0 to 100%
  const [frameStyle, setFrameStyle] = useState<"none" | "thin" | "thick" | "double" | "neon">("neon");
  const [ambientSound, setAmbientSound] = useState<string>("cyber_drone"); // "none" | "setar" | "cyber_drone" | "chillhop"
  const [layoutMode, setLayoutMode] = useState<"wall" | "spotlight">("wall");
  const [activeSpotlightIdx, setActiveSpotlightIdx] = useState<number>(0);
  const [showOnlyOwned, setShowOnlyOwned] = useState<boolean>(false);

  // Bid interaction state
  const [bids, setBids] = useState<Record<string, number>>({});

  const userOwnedNFTs = nfts.filter(
    (nft) => nft.owner.toLowerCase() === userWalletAddress.toLowerCase()
  );

  const totalHoldingsValue = Number(
    userOwnedNFTs.reduce((sum, nft) => sum + nft.price, 0).toFixed(4)
  );

  const categoryDistribution = userOwnedNFTs.reduce<Record<string, number>>((acc, nft) => {
    const cat = nft.category || "هنر دیجیتال";
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});

  const totalOwnedCount = userOwnedNFTs.length;

  const artistNFTs = showOnlyOwned
    ? userOwnedNFTs
    : nfts.filter(
        (nft) => nft.creator.toLowerCase() === selectedArtist.address.toLowerCase()
      );

  const activeIdx = activeSpotlightIdx >= artistNFTs.length ? 0 : activeSpotlightIdx;

  const handlePlaceBid = (nftId: string) => {
    const bidAmount = bids[nftId];
    if (!bidAmount || bidAmount <= 0) {
      triggerNotification("لطفاً یک قیمت معتبر برای پیشنهاد خود وارد کنید.", "error");
      return;
    }
    const nft = nfts.find((n) => n.id === nftId);
    if (!nft) return;

    triggerNotification(`پیشنهاد قیمت ${bidAmount} ETH برای اثر «${nft.name}» با موفقیت در صف بلاکچین ثبت شد!`, "success");
    // Clear input
    setBids(prev => ({ ...prev, [nftId]: 0 }));
  };

  const handleExportPortfolio = () => {
    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });

      // Dark deep blue background for a premium feel
      doc.setFillColor(15, 12, 41);
      doc.rect(0, 0, 210, 297, "F");

      // Draw elegant accent geometric lines
      doc.setDrawColor(6, 182, 212); // Cyan line
      doc.setLineWidth(1);
      doc.line(10, 10, 200, 10);
      doc.line(10, 287, 200, 287);

      // Title
      doc.setTextColor(6, 182, 212); // Cyan color
      doc.setFontSize(22);
      doc.text("UNICOIN NFT PORTFOLIO SUMMARY", 15, 25);

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.text("Generated on: " + new Date().toISOString().substring(0, 10), 15, 32);
      doc.text("Platform: UNICOIN NFT Marketplace & Studio", 15, 37);

      // Artist Details box
      doc.setDrawColor(255, 255, 255, 10);
      doc.setFillColor(255, 255, 255, 12);
      doc.rect(15, 45, 180, 35, "F");

      doc.setTextColor(168, 85, 247); // Purple
      doc.setFontSize(14);
      doc.text("ARTIST PROFILE", 20, 52);

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(11);
      doc.text(`Name: ${selectedArtist.name}`, 20, 60);
      doc.text(`Wallet Address: ${selectedArtist.address}`, 20, 66);
      doc.setFontSize(9);
      
      const splitBio = doc.splitTextToSize(`Bio: ${selectedArtist.bio}`, 170);
      doc.text(splitBio, 20, 72);

      // Valuation Summary
      const totalValuation = artistNFTs.reduce((sum, nft) => sum + nft.price, 0);
      doc.setFillColor(6, 182, 212, 25);
      doc.rect(15, 85, 180, 20, "F");
      
      doc.setTextColor(6, 182, 212);
      doc.setFontSize(12);
      doc.text(`TOTAL PORTFOLIO VALUATION: ${totalValuation.toFixed(2)} ETH`, 20, 97);

      // Collections List
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(13);
      doc.text("CURRENT NFT COLLECTION ITEMS", 15, 120);

      let yPos = 128;
      artistNFTs.forEach((nft, index) => {
        if (yPos > 260) {
          doc.addPage();
          doc.setFillColor(15, 12, 41);
          doc.rect(0, 0, 210, 297, "F");
          doc.setDrawColor(6, 182, 212);
          doc.setLineWidth(1);
          doc.line(10, 10, 200, 10);
          doc.line(10, 287, 200, 287);
          yPos = 25;
        }

        // Card bg
        doc.setFillColor(255, 255, 255, 7);
        doc.rect(15, yPos, 180, 25, "F");

        // Thumbnail placeholder
        doc.setFillColor(6, 182, 212, 45);
        doc.rect(18, yPos + 2.5, 20, 20, "F");
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8);
        doc.text("NFT IMAGE", 21, yPos + 13);

        // Details
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(11);
        doc.text(`${index + 1}. ${nft.name}`, 43, yPos + 8);
        
        doc.setFontSize(9);
        doc.setTextColor(180, 180, 180);
        doc.text(`Category: ${nft.category}  |  Likes: ${nft.likes}  |  Views: ${nft.views}`, 43, yPos + 14);
        
        doc.setTextColor(6, 182, 212);
        doc.setFontSize(10);
        doc.text(`Price: ${nft.price} ETH`, 43, yPos + 20);

        if (nft.royaltySplit) {
          doc.setTextColor(168, 85, 247);
          doc.setFontSize(8);
          doc.text(`Royalty Split: ${nft.royaltySplit}`, 130, yPos + 8);
        }

        yPos += 28;
      });

      // Footer
      doc.setTextColor(255, 255, 255, 80);
      doc.setFontSize(8);
      doc.text("This document is a certified cryptographically verifiable portfolio summary on Unicoin blockchain.", 45, 283);

      doc.save(`unicoin-portfolio-${selectedArtist.address.substring(0, 6)}.pdf`);
      triggerNotification("فایل PDF پرتفوی هنرمند با موفقیت ساخته و دانلود شد.", "success");
    } catch (err) {
      console.error(err);
      triggerNotification("خطا در ساخت فایل PDF.", "error");
    }
  };

  // Theme Visual Styling Maps
  const themeStyles = {
    cyber: {
      bg: "bg-gradient-to-br from-[#0b0825] via-[#120e3a] to-[#040212]",
      wallBg: "bg-radial from-[#18114c]/30 to-[#03010b]",
      textColor: "text-purple-300",
      accentBorder: "border-purple-500/20",
      accentGlow: "shadow-[0_0_50px_rgba(168,85,247,0.15)]",
      displayName: "لوژ سایبری بنفش (Cyber Lounge)"
    },
    persian: {
      bg: "bg-gradient-to-br from-[#1c120c] via-[#2c1d12] to-[#120a05]",
      wallBg: "bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-900/30 via-stone-950 to-stone-950",
      textColor: "text-amber-400",
      accentBorder: "border-amber-500/30",
      accentGlow: "shadow-[0_0_60px_rgba(245,158,11,0.18)]",
      displayName: "کاخ مینیاتور اصیل ایرانی (Persian Palace)"
    },
    minimal: {
      bg: "bg-gradient-to-br from-[#12131a] via-[#191b24] to-[#0a0a0f]",
      wallBg: "bg-radial from-slate-800/10 to-slate-950",
      textColor: "text-slate-200",
      accentBorder: "border-slate-500/10",
      accentGlow: "shadow-[0_0_40px_rgba(255,255,255,0.05)]",
      displayName: "نگارخانه مینیمال مانیتور (Minimalist Museum)"
    },
    matrix: {
      bg: "bg-gradient-to-br from-[#020d0f] via-[#051a1d] to-[#010608]",
      wallBg: "bg-radial from-cyan-950/20 to-[#010405]",
      textColor: "text-cyan-400",
      accentBorder: "border-cyan-500/20",
      accentGlow: "shadow-[0_0_50px_rgba(6,182,212,0.15)]",
      displayName: "شبکه فیروزه‌ای ماتریکس (Matrix Grid)"
    }
  };

  const currentStyle = themeStyles[theme];

  // Frame Border Class Map
  const frameClasses = {
    none: "border-0 shadow-xl",
    thin: "border-2 border-white/20 p-2 bg-black/40 shadow-xl",
    thick: "border-8 border-stone-800 p-4 bg-stone-950 shadow-2xl rounded-sm",
    double: "border-4 double border-amber-500/40 p-3 bg-black/60 shadow-2xl",
    neon: `border-2 border-cyan-400/40 p-3 bg-[#0a071d]/80 rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.2)]`
  };

  const getFrameStyle = () => {
    if (frameStyle === "neon") {
      if (theme === "persian") return "border-4 border-amber-500/50 p-3 bg-[#170e08] shadow-[0_0_30px_rgba(245,158,11,0.2)] rounded-lg";
      if (theme === "minimal") return "border border-slate-500 p-4 bg-slate-900 shadow-xl";
      return frameClasses.neon;
    }
    return frameClasses[frameStyle];
  };

  return (
    <div className="space-y-8 animate-fadeIn" dir="rtl">

      {/* 📊 Web3 Portfolio & Holdings Visual Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 backdrop-blur-md bg-white/5 border border-white/10 rounded-3xl p-6 relative overflow-hidden">
        {/* Glowing background decorators */}
        <div className="absolute top-0 left-1/3 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 right-10 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Column 1: Financial summary metrics */}
        <div className="lg:col-span-1 flex flex-col justify-between border-b lg:border-b-0 lg:border-l border-white/10 pb-6 lg:pb-0 lg:pl-6 space-y-4">
          <div>
            <h3 className="text-sm font-black text-cyan-300 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-cyan-400" />
              <span>پورتفوی و خلاصه دارایی‌های شما</span>
            </h3>
            <p className="text-[11px] text-white/50 mt-1">
              رصد آنی ارزش و توزیع کالکشن دیجیتال شما روی شبکه اتریوم
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-black/20 border border-white/5 p-4 rounded-2xl">
              <span className="text-[10px] text-white/40 block">ارزش کل دارایی‌ها</span>
              <strong className="text-xl font-mono text-white font-black block mt-1">{totalHoldingsValue} ETH</strong>
              <span className="text-[9px] text-emerald-400 block mt-0.5">≈ ${(totalHoldingsValue * 3450).toLocaleString()} USD</span>
            </div>
            
            <div className="bg-black/20 border border-white/5 p-4 rounded-2xl">
              <span className="text-[10px] text-white/40 block">آثار تحت مالکیت</span>
              <strong className="text-xl font-mono text-cyan-300 font-black block mt-1">{totalOwnedCount}</strong>
              <span className="text-[9px] text-white/30 block mt-0.5 font-sans">توکن‌های متمایز (NFTs)</span>
            </div>
          </div>
        </div>

        {/* Column 2: Collection Category Distribution */}
        <div className="lg:col-span-1 flex flex-col justify-center border-b lg:border-b-0 lg:border-l border-white/10 pb-6 lg:pb-0 lg:pl-6 space-y-3">
          <span className="text-[10px] text-white/40 font-semibold block">توزیع موضوعی آثار (Collection Distribution)</span>
          {totalOwnedCount === 0 ? (
            <div className="text-center py-4 text-white/30 text-xs font-sans">
              هنوز اثری خریداری نکرده‌اید. آثار دلخواه خود را بخرید تا سبد دارایی شما تحلیل و توزیع شود.
            </div>
          ) : (
            <div className="space-y-2.5">
              {Object.entries(categoryDistribution).map(([cat, count], idx) => {
                const percentage = Math.round((count / totalOwnedCount) * 100);
                const colors = [
                  "from-cyan-500 to-blue-600",
                  "from-purple-500 to-indigo-600",
                  "from-amber-400 to-orange-500",
                  "from-rose-500 to-pink-600"
                ];
                const colorClass = colors[idx % colors.length];
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-white/80 font-medium font-sans">{cat}</span>
                      <span className="font-mono text-white/40">{count} اثر ({percentage}٪)</span>
                    </div>
                    <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`bg-gradient-to-r ${colorClass} h-full rounded-full`} 
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Column 3: Gallery custom filter & Actions */}
        <div className="lg:col-span-1 flex flex-col justify-between space-y-4">
          <div>
            <span className="text-[10px] text-white/40 font-semibold block">حالت نمایش فعال گالری</span>
            <p className="text-[11px] text-white/60 mt-1 leading-relaxed font-sans">
              می‌توانید کل دیوار گالری سه‌بعدی را برای تماشای گالری اختصاصی هنرمندان فیلتر کنید یا مجموعه دارایی‌های خود را با چیدمان و موزیک دلخواه رندر کنید.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setShowOnlyOwned(false)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-3 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                !showOnlyOwned
                  ? "bg-cyan-500/20 border-cyan-500/40 text-cyan-300"
                  : "bg-white/5 border-transparent text-white/60 hover:bg-white/10"
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>گالری هنرمندان</span>
            </button>
            
            <button
              onClick={() => {
                setShowOnlyOwned(true);
                setActiveSpotlightIdx(0);
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-3 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                showOnlyOwned
                  ? "bg-gradient-to-l from-purple-600/30 to-cyan-500/30 border-cyan-500/40 text-cyan-300"
                  : "bg-white/5 border-transparent text-white/60 hover:bg-white/10"
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>کلکسیون من ({totalOwnedCount})</span>
            </button>
          </div>
        </div>
      </div>
      
      {/* Title & Artist Selector */}
      <div className="flex flex-col xl:flex-row gap-6 justify-between items-stretch">
        
        {/* Artist Selection and Info */}
        <div className="flex-1 backdrop-blur-md bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col md:flex-row gap-6 items-center">
          <img 
            src={selectedArtist.avatar} 
            alt={selectedArtist.name} 
            className="w-24 h-24 rounded-2xl object-cover border-2 border-cyan-400 shadow-lg shadow-cyan-500/10"
            referrerPolicy="no-referrer"
          />
          <div className="flex-1 text-center md:text-right space-y-2">
            <span className="text-[10px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-2 py-0.5 rounded-full font-sans font-bold">
              فضای نمایشگاهی اختصاصی
            </span>
            <h1 className="text-xl md:text-2xl font-black text-white">{selectedArtist.name}</h1>
            <p className="text-xs text-white/70 leading-relaxed font-sans max-w-2xl">
              {selectedArtist.bio}
            </p>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-2 gap-4">
              <div className="text-[10px] text-white/40">
                <span>آدرس بلاکچین هنرمند: </span>
                <span className="font-mono text-cyan-300">{selectedArtist.address}</span>
                <span className="mx-2">•</span>
                <span>عضویت یونی کوین: </span>
                <span className="font-sans text-purple-300">{selectedArtist.joinDate}</span>
              </div>
              
              <button
                onClick={handleExportPortfolio}
                className="flex items-center gap-1.5 bg-gradient-to-l from-purple-600 to-cyan-500 hover:from-purple-700 hover:to-cyan-600 text-slate-950 font-black text-[11px] px-4 py-2 rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-lg shadow-cyan-500/10"
              >
                <Download className="w-3.5 h-3.5 text-slate-950" />
                <span>دریافت PDF کاتالوگ هنری</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dropdown Menu to Choose Creator */}
        <div className="shrink-0 xl:w-80 backdrop-blur-md bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col justify-center space-y-3">
          <label className="text-xs text-white/50 block font-medium">مشاهده گالری مجازی سایر هنرمندان:</label>
          <div className="grid grid-cols-1 gap-2">
            {ARTISTS.map((artist) => (
              <button
                key={artist.address}
                onClick={() => {
                  setSelectedArtist(artist);
                  setActiveSpotlightIdx(0);
                }}
                className={`w-full text-right px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border ${
                  selectedArtist.address === artist.address
                    ? "bg-cyan-500/20 border-cyan-500/40 text-cyan-300"
                    : "bg-white/5 border-transparent text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                {artist.name}
              </button>
            ))}
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* 1. GALLERY CUSTOMIZATION CONTROL PANEL (LEFT SIDE) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="backdrop-blur-md bg-slate-950/80 border border-white/10 rounded-3xl p-5 space-y-5">
            <div className="border-b border-white/5 pb-3 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <h3 className="font-bold text-sm text-white">تنظیمات و مهندسی دکور گالری</h3>
            </div>

            {/* A. Gallery Theme selection */}
            <div className="space-y-2">
              <label className="text-[11px] text-white/50 block">۱. سبک دیزاین محیط (Theme):</label>
              <div className="grid grid-cols-2 gap-2">
                {(["cyber", "persian", "minimal", "matrix"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTheme(t)}
                    className={`py-2 rounded-xl text-[10px] font-bold border transition-all ${
                      theme === t
                        ? "bg-cyan-500/20 border-cyan-500/40 text-cyan-300"
                        : "bg-white/5 border-transparent text-white/60 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {t === "cyber" ? "سایبر لوژ" : t === "persian" ? "کاخ سنتی" : t === "minimal" ? "نگارخانه مینیمال" : "ماتریکس"}
                  </button>
                ))}
              </div>
            </div>

            {/* B. Lighting level slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-[11px]">
                <label className="text-white/50">۲. شدت نورپردازی گالری:</label>
                <span className="text-cyan-400 font-mono font-bold">{lighting}%</span>
              </div>
              <input 
                type="range" 
                min="20" 
                max="100" 
                value={lighting} 
                onChange={(e) => setLighting(Number(e.target.value))}
                className="w-full accent-cyan-400 bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* C. Frame thickness selection */}
            <div className="space-y-2">
              <label className="text-[11px] text-white/50 block">۳. الگو و ضخامت قاب قاب‌بندی:</label>
              <div className="grid grid-cols-2 gap-1.5">
                {(["none", "thin", "thick", "double", "neon"] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFrameStyle(f)}
                    className={`py-1.5 rounded-lg text-[9px] font-semibold border transition-all ${
                      frameStyle === f
                        ? "bg-purple-500/20 border-purple-500/40 text-purple-300"
                        : "bg-white/5 border-transparent text-white/60 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {f === "none" ? "بدون قاب" : f === "thin" ? "قاب نازک" : f === "thick" ? "چوبی کلاسیک" : f === "double" ? "دوخطه مجلل" : "نئون هوشمند"}
                  </button>
                ))}
              </div>
            </div>

            {/* D. Spatial View arrangement */}
            <div className="space-y-2">
              <label className="text-[11px] text-white/50 block">۴. نحوه چیدمان فضا (Layout):</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setLayoutMode("wall")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[10px] font-bold border transition-all ${
                    layoutMode === "wall"
                      ? "bg-amber-500/20 border-amber-500/40 text-amber-300"
                      : "bg-white/5 border-transparent text-white/60 hover:bg-white/10"
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" />
                  <span>دیوار نمایشگاهی</span>
                </button>
                <button
                  onClick={() => setLayoutMode("spotlight")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[10px] font-bold border transition-all ${
                    layoutMode === "spotlight"
                      ? "bg-amber-500/20 border-amber-500/40 text-amber-300"
                      : "bg-white/5 border-transparent text-white/60 hover:bg-white/10"
                  }`}
                >
                  <LayoutList className="w-3.5 h-3.5" />
                  <span>فوکوس تک اثره</span>
                </button>
              </div>
            </div>

            {/* E. Ambient Sound options and Mock waveform */}
            <div className="space-y-3 bg-[#0a071d]/60 p-3.5 rounded-2xl border border-white/5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] text-white/50 flex items-center gap-1">
                  <Music className="w-3.5 h-3.5 text-cyan-400" />
                  <span>موسیقی پس‌زمینه گالری</span>
                </label>
                <Volume2 className="w-3.5 h-3.5 text-cyan-400 animate-bounce" />
              </div>

              <select
                value={ambientSound}
                onChange={(e) => setAmbientSound(e.target.value)}
                className="w-full bg-[#0a071d] text-white text-[10px] rounded-lg border border-white/10 p-2 focus:outline-none"
              >
                <option value="none">بدون پخش زنده</option>
                <option value="setar">سه‌تار سنتی و آواز ملایم ایرانی</option>
                <option value="cyber_drone">سایبرپانک امبینت و فرکانس نوری</option>
                <option value="chillhop">موزیک ملایم چیل‌هاپ لو-فای</option>
              </select>

              {ambientSound !== "none" && (
                <div className="flex justify-center items-center gap-0.5 h-4 pt-1">
                  {[...Array(12)].map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{ height: ["2px", `${8 + Math.random() * 12}px`, "2px"] }}
                      transition={{ duration: 0.8 + Math.random() * 0.5, repeat: Infinity }}
                      className="w-[3px] bg-cyan-400 rounded-full"
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 2. THE VISUAL ART EXHIBITION STAGE (RIGHT SIDE) */}
        <div className="lg:col-span-3 space-y-6">
          
          <div 
            className={`w-full min-h-[500px] rounded-3xl p-6 md:p-8 border border-white/5 transition-all duration-700 relative overflow-hidden flex flex-col justify-center ${currentStyle.bg}`}
            style={{ opacity: lighting / 100 }}
          >
            {/* Visual spotlight grid over background */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-white/[0.04] to-transparent pointer-events-none"></div>
            
            {artistNFTs.length === 0 ? (
              <div className="text-center py-20 text-white/40 space-y-2">
                <Layers className="w-12 h-12 text-white/20 mx-auto" />
                <p className="text-sm">هنوز اثری توسط این هنرمند در پلتفرم خلق نشده است.</p>
                <p className="text-xs text-white/30">می‌توانید با ورود به کارگاه هوش مصنوعی به نام این هنرمند اثر ضرب کنید.</p>
              </div>
            ) : layoutMode === "wall" ? (
              
              /* EXHIBITION WALL VIEW MODE */
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <span className="text-[11px] text-white/40">تعداد آثار در معرض تماشا: {artistNFTs.length} اثر</span>
                  <span className="text-xs font-bold font-sans text-cyan-300">محیط: {currentStyle.displayName}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                  {artistNFTs.map((nft) => (
                    <div 
                      key={nft.id}
                      className={`backdrop-blur-xl bg-black/40 rounded-2xl p-4 flex flex-col space-y-4 transition-all duration-300 hover:scale-[1.02] ${currentStyle.accentGlow}`}
                    >
                      {/* Frame container with active customization */}
                      <div className="relative overflow-hidden flex items-center justify-center p-2">
                        <div className={getFrameStyle()}>
                          <img 
                            src={nft.imageUrl} 
                            alt={nft.name} 
                            className="w-full aspect-square object-cover rounded-md"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <span className="absolute bottom-4 left-4 bg-emerald-500/20 backdrop-blur-md text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded text-[9px]">
                          شماره اثر: {nft.id.split("-").pop()}
                        </span>
                      </div>

                      {/* NFT Text Metadata info */}
                      <div className="space-y-1 text-right">
                        <h4 className="font-bold text-sm text-white">{nft.name}</h4>
                        <div className="text-[9px] text-white/40 font-mono">تاریخ خلق: ۱۴۰۵/۰۴/۱۱ • سبک: {nft.category}</div>
                        <p className="text-[11px] text-white/70 line-clamp-2 pt-1 font-sans">
                          {nft.description}
                        </p>
                      </div>

                      {/* Interactive Bid Form & Buy button */}
                      <div className="pt-3 border-t border-white/5 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] text-white/40">قیمت پیشنهادی پایه:</span>
                          <span className="text-xs font-bold text-cyan-300 font-mono">{nft.price} ETH</span>
                        </div>

                        {/* Interactive actions */}
                        <div className="flex items-center gap-1.5">
                          <input 
                            type="number" 
                            step="0.05"
                            placeholder="ETH..."
                            value={bids[nft.id] || ""}
                            onChange={(e) => setBids(prev => ({ ...prev, [nft.id]: Number(e.target.value) }))}
                            className="bg-black/60 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white placeholder-white/20 w-20 text-center font-mono focus:outline-none focus:border-cyan-500"
                          />
                          <button
                            onClick={() => handlePlaceBid(nft.id)}
                            className="bg-white/10 hover:bg-white/15 text-white border border-white/10 text-[10px] py-1.5 px-3 rounded-xl font-sans font-semibold transition-all shrink-0"
                          >
                            پیشنهاد قیمت
                          </button>
                          
                          {nft.owner.toLowerCase() === userWalletAddress.toLowerCase() ? (
                            <span className="bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[9px] px-2.5 py-1.5 rounded-xl font-sans flex-1 text-center font-bold">
                              مالکیت شما
                            </span>
                          ) : (
                            <button
                              onClick={() => onBuyNFT(nft.id)}
                              className="bg-gradient-to-l from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white text-[10px] py-1.5 px-3 rounded-xl font-sans font-bold shadow-lg shadow-purple-500/10 transition-transform active:scale-95 flex-1 text-center"
                            >
                              خرید فوری
                            </button>
                          )}
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              </div>
            ) : (
              
              /* FOCUS SPOTLIGHT MODE */
              <div className="flex flex-col lg:flex-row gap-8 items-center">
                
                {/* Active Image Spot */}
                <div className="w-full lg:w-1/2 flex justify-center items-center">
                  <div className={`backdrop-blur-xl bg-black/40 p-4 rounded-3xl ${currentStyle.accentGlow}`}>
                    <div className={getFrameStyle()}>
                      <img 
                        src={artistNFTs[activeIdx].imageUrl} 
                        alt={artistNFTs[activeIdx].name} 
                        className="max-w-full max-h-[350px] aspect-square object-cover rounded-xl"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>
                </div>

                {/* Info and Navigation panel */}
                <div className="w-full lg:w-1/2 text-right space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-bold">
                      تمرکز فعال روی دیوار گالری
                    </span>
                    
                    {/* Navigation buttons */}
                    <div className="flex gap-2 font-mono">
                      <button
                        onClick={() => setActiveSpotlightIdx(prev => (prev > 0 ? prev - 1 : artistNFTs.length - 1))}
                        className="bg-white/5 hover:bg-white/10 w-8 h-8 rounded-lg border border-white/10 flex items-center justify-center text-xs"
                      >
                        {"<"}
                      </button>
                      <span className="text-xs text-white/50 flex items-center px-1">
                        {activeIdx + 1} از {artistNFTs.length}
                      </span>
                      <button
                        onClick={() => setActiveSpotlightIdx(prev => (prev < artistNFTs.length - 1 ? prev + 1 : 0))}
                        className="bg-white/5 hover:bg-white/10 w-8 h-8 rounded-lg border border-white/10 flex items-center justify-center text-xs"
                      >
                        {">"}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 border-b border-white/5 pb-4">
                    <h2 className="text-xl font-black text-white">{artistNFTs[activeIdx].name}</h2>
                    <span className="text-[10px] text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-1 rounded-full font-sans">
                      دسته‌بندی: {artistNFTs[activeIdx].category}
                    </span>
                    <p className="text-xs text-white/80 leading-relaxed pt-2 font-sans">
                      {artistNFTs[activeIdx].description}
                    </p>
                  </div>

                  {/* Attributes and Details */}
                  <div className="space-y-2">
                    <span className="text-[10px] text-white/40 font-semibold block">مشخصات فنی اثر (NFT Traits):</span>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {artistNFTs[activeIdx].traits.map((t, idx) => (
                        <div key={idx} className="bg-white/5 border border-white/5 p-2 rounded-xl text-right">
                          <span className="text-[9px] text-white/40 block">{t.trait_type}</span>
                          <strong className="text-white text-[10px] mt-0.5 block">{t.value}</strong>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Bid/Buy widget */}
                  <div className="pt-4 flex flex-col sm:flex-row gap-3 items-stretch justify-between">
                    <div>
                      <span className="text-[10px] text-white/40 block">ارزش پایه:</span>
                      <strong className="text-base text-cyan-300 font-mono">{artistNFTs[activeIdx].price} ETH</strong>
                    </div>

                    <div className="flex items-center gap-2">
                      <input 
                        type="number" 
                        step="0.05"
                        placeholder="قیمت..."
                        value={bids[artistNFTs[activeIdx].id] || ""}
                        onChange={(e) => setBids(prev => ({ ...prev, [artistNFTs[activeIdx].id]: Number(e.target.value) }))}
                        className="bg-black/60 border border-white/10 rounded-xl px-2.5 py-2 text-xs text-white placeholder-white/20 w-24 text-center font-mono focus:outline-none"
                      />
                      <button
                        onClick={() => handlePlaceBid(artistNFTs[activeIdx].id)}
                        className="bg-white/10 hover:bg-white/15 text-white border border-white/10 text-xs py-2 px-4 rounded-xl font-sans font-bold"
                      >
                        پیشنهاد قیمت
                      </button>
                      
                      {artistNFTs[activeIdx].owner.toLowerCase() === userWalletAddress.toLowerCase() ? (
                        <span className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs px-5 py-2.5 rounded-xl font-bold font-sans">
                          متعلق به شما
                        </span>
                      ) : (
                        <button
                          onClick={() => onBuyNFT(artistNFTs[activeIdx].id)}
                          className="bg-gradient-to-l from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white text-xs py-2.5 px-5 rounded-xl font-bold font-sans transition-all duration-300 transform hover:scale-[1.02]"
                        >
                          خرید فوری اثر
                        </button>
                      )}
                    </div>
                  </div>

                </div>

              </div>

            )}
          </div>

        </div>

      </div>

    </div>
  );
}
