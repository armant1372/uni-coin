import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import Marketplace from "./components/Marketplace";
import CreativeStudio from "./components/CreativeStudio";
import MarketPredictor from "./components/MarketPredictor";
import AIRecommendations from "./components/AIRecommendations";
import VirtualGallery from "./components/VirtualGallery";
import SentimentAnalyzer from "./components/SentimentAnalyzer";
import ArtistRewards from "./components/ArtistRewards";
import OfflineAIChat from "./components/OfflineAIChat";
import { initialNFTs, initialCollections } from "./mockData";
import { NFTItem } from "./types";
import { ShieldCheck, Info, CheckCircle2, X, Loader2, Coins, Flame } from "lucide-react";
import LandingPage from "./components/LandingPage";

export default function App() {
  const [showLanding, setShowLanding] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>("marketplace");
  const [nfts, setNfts] = useState<NFTItem[]>(() => {
    // Set user as owner for index 2 (یوزپلنگ زره‌پوش خلیج) initially so the portfolio summary is populated immediately
    return initialNFTs.map((nft, idx) => {
      if (idx === 2) {
        return { ...nft, owner: "0xTehran69a5a72df19c3d4f11f879b2c77a338e91" };
      }
      return nft;
    });
  });
  const [walletBalance, setWalletBalance] = useState<number>(12.45);
  
  // Purchase confirmation modal states
  const [purchasingNft, setPurchasingNft] = useState<NFTItem | null>(null);
  const [isConfirmingTx, setIsConfirmingTx] = useState(false);
  
  // Custom user wallet details
  const userWalletAddress = "0xTehran69a5a72df19c3d4f11f879b2c77a338e91";
  
  // Notification banner state
  const [notification, setNotification] = useState<{ message: string; type: "success" | "info" | "error" } | null>(null);

  const triggerNotification = (message: string, type: "success" | "info" | "error" = "success") => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  };

  // 1. AI recommendations logs tracker
  const [userLogs, setUserLogs] = useState<{
    viewedIds: string[];
    likedIds: string[];
    bidIds: string[];
    purchasedIds: string[];
  }>(() => {
    const saved = localStorage.getItem("unicoin_user_behavior_logs");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return {
      viewedIds: ["unicoin-nft-1"],
      likedIds: [],
      bidIds: [],
      purchasedIds: []
    };
  });

  // Save logs to localStorage on changes
  useEffect(() => {
    localStorage.setItem("unicoin_user_behavior_logs", JSON.stringify(userLogs));
  }, [userLogs]);

  // Global Keyboard Shortcut listener: Ctrl+K or Cmd+K to toggle AI Chat view
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShowLanding(false);
        setActiveTab((prev) => (prev === "chat" ? "marketplace" : "chat"));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Transferred prompt from recommendations tab
  const [suggestedPromptData, setSuggestedPromptData] = useState<{ prompt: string; name: string } | null>(null);

  // Behavior tracking action simulators
  const handleSimulateAction = (actionType: "view" | "like" | "bid" | "buy", nftId: string) => {
    setUserLogs(prev => {
      const copy = { ...prev };
      if (actionType === "view") {
        if (!copy.viewedIds.includes(nftId)) copy.viewedIds = [...copy.viewedIds, nftId];
      } else if (actionType === "like") {
        if (!copy.likedIds.includes(nftId)) copy.likedIds = [...copy.likedIds, nftId];
        handleLikeNFT(nftId, true); // update like count
      } else if (actionType === "bid") {
        if (!copy.bidIds.includes(nftId)) copy.bidIds = [...copy.bidIds, nftId];
      } else if (actionType === "buy") {
        if (!copy.purchasedIds.includes(nftId)) copy.purchasedIds = [...copy.purchasedIds, nftId];
        handleBuyNFT(nftId, true); // trigger actual buy
      }
      return copy;
    });
  };

  const handleClearLogs = () => {
    setUserLogs({
      viewedIds: [],
      likedIds: [],
      bidIds: [],
      purchasedIds: []
    });
    triggerNotification("تمام تاریخچه تعاملات پاک‌سازی شد. الگوریتم یادگیری از صفر شروع می‌کند.", "info");
  };

  const handleUseSuggestedPrompt = (prompt: string, name: string) => {
    setSuggestedPromptData({ prompt, name });
    setActiveTab("studio");
    triggerNotification(`طرح پیشنهادی هوش مصنوعی با موفقیت به کارگاه خلاقیت متصل شد.`, "success");
  };

  // State Handler: Likes
  const handleLikeNFT = (id: string, bypassLogs = false) => {
    setNfts(prevNfts =>
      prevNfts.map(nft =>
        nft.id === id ? { ...nft, likes: nft.likes + 1 } : nft
      )
    );
    if (!bypassLogs) {
      setUserLogs(prev => {
        if (prev.likedIds.includes(id)) return prev;
        return { ...prev, likedIds: [...prev.likedIds, id] };
      });
      triggerNotification("علاقه‌مندی شما ثبت شد!", "success");
    }
  };

  // State Handler: Buy / Transfer NFT with Modal Confirmation
  const handleBuyNFT = (id: string, bypassLogs = false) => {
    const nftToBuy = nfts.find(nft => nft.id === id);
    if (!nftToBuy) return;

    if (bypassLogs) {
      executeBuyNFT(id);
    } else {
      const platformFee = Number((nftToBuy.price * 0.025).toFixed(4));
      const gasFee = 0.0032; // simulated base gas cost
      const totalCost = Number((nftToBuy.price + platformFee + gasFee).toFixed(4));

      if (walletBalance < totalCost) {
        triggerNotification(`موجودی شما برای پرداخت به همراه کارمزد و گاز (${totalCost} ETH) کافی نیست!`, "error");
        return;
      }
      setPurchasingNft(nftToBuy);
    }
  };

  const executeBuyNFT = (id: string) => {
    const nftToBuy = nfts.find(nft => nft.id === id);
    if (!nftToBuy) return;

    const platformFee = Number((nftToBuy.price * 0.025).toFixed(4));
    const gasFee = 0.0032;
    const totalCost = Number((nftToBuy.price + platformFee + gasFee).toFixed(4));

    // Deduct total balance (price + platform fee + gas)
    setWalletBalance(prevBalance => Number((prevBalance - totalCost).toFixed(4)));
    setNfts(prevNfts =>
      prevNfts.map(nft => {
        if (nft.id === id) {
          const history = nft.transactionHistory || [];
          const txEntry = {
            from: nft.owner,
            to: userWalletAddress,
            price: nft.price,
            timestamp: new Date().toISOString().replace("T", " ").substring(0, 16),
            txHash: "0x" + Math.random().toString(36).substring(2, 8) + "..." + Math.random().toString(36).substring(2, 6)
          };
          return {
            ...nft,
            owner: userWalletAddress,
            transactionHistory: [txEntry, ...history]
          };
        }
        return nft;
      })
    );

    setUserLogs(prev => {
      if (prev.purchasedIds.includes(id)) return prev;
      return { ...prev, purchasedIds: [...prev.purchasedIds, id] };
    });
    triggerNotification(`با موفقیت اثر «${nftToBuy.name}» خریداری شد و مالکیت آن به کیف پول شما منتقل شد.`, "success");
  };

  // State Handler: Add new minted NFT
  const handleAddNFT = (newNft: NFTItem) => {
    setNfts(prevNfts => [newNft, ...prevNfts]);
    triggerNotification(`اثر «${newNft.name}» با موفقیت ضرب شد و در ویترین بازار قرار گرفت!`, "success");
  };

  if (showLanding) {
    return <LandingPage onEnter={() => setShowLanding(false)} />;
  }

  return (
    <div className="min-h-screen bg-[#0f0c29] text-white font-sans selection:bg-cyan-500/30 selection:text-white flex flex-col relative overflow-x-hidden" dir="rtl">
      
      {/* Decorative top background glows conforming to Frosted Glass Theme */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] -z-10"></div>
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-blue-500/20 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Orchestrator Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        walletBalance={walletBalance}
      />

      {/* Global Notifications Panel */}
      {notification && (
        <div className="fixed bottom-6 left-6 z-50 animate-slideIn">
          <div className={`flex items-center gap-2 px-5 py-3.5 rounded-xl border shadow-xl backdrop-blur-md text-right ${
            notification.type === "success"
              ? "bg-emerald-950/80 border-emerald-500/20 text-emerald-300"
              : notification.type === "error"
              ? "bg-rose-950/80 border-rose-500/20 text-rose-300"
              : "bg-blue-950/80 border-blue-500/20 text-blue-300"
          }`} dir="rtl">
            {notification.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : notification.type === "error" ? (
              <Info className="w-5 h-5 text-rose-400 shrink-0" />
            ) : (
              <Info className="w-5 h-5 text-blue-400 shrink-0" />
            )}
            <span className="text-xs font-sans font-medium">{notification.message}</span>
          </div>
        </div>
      )}

      {/* Main Container Views */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-8 relative z-10">
        
        {/* Marketplace View */}
        {activeTab === "marketplace" && (
          <Marketplace
            nfts={nfts}
            onLikeNFT={handleLikeNFT}
            onBuyNFT={handleBuyNFT}
            userWalletAddress={userWalletAddress}
          />
        )}

        {/* AI Creative Studio View */}
        {activeTab === "studio" && (
          <CreativeStudio
            onAddNFT={handleAddNFT}
            userWalletAddress={userWalletAddress}
            suggestedPromptData={suggestedPromptData}
            clearSuggestedPrompt={() => setSuggestedPromptData(null)}
          />
        )}

        {/* AI Recommendations View */}
        {activeTab === "recommendations" && (
          <AIRecommendations
            nfts={nfts}
            userLogs={userLogs}
            onSimulateAction={handleSimulateAction}
            onClearLogs={handleClearLogs}
            onUseSuggestedPrompt={handleUseSuggestedPrompt}
          />
        )}

        {/* Artist Virtual Galleries View */}
        {activeTab === "gallery" && (
          <VirtualGallery
            nfts={nfts}
            onBuyNFT={handleBuyNFT}
            onLikeNFT={handleLikeNFT}
            userWalletAddress={userWalletAddress}
            triggerNotification={triggerNotification}
          />
        )}

        {/* Web3 Sentiment Analyzer View */}
        {activeTab === "sentiment" && (
          <SentimentAnalyzer />
        )}

        {/* Smart Market Predictor View */}
        {activeTab === "predictor" && (
          <MarketPredictor
            collections={initialCollections}
          />
        )}

        {/* Artist Rewards & Reputation System View */}
        {activeTab === "rewards" && (
          <ArtistRewards />
        )}

        {/* Offline AI Chat & Guide View */}
        {activeTab === "chat" && (
          <OfflineAIChat />
        )}

      </main>

      {/* Transaction Confirmation Modal */}
      {purchasingNft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn" dir="rtl">
          <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b from-[#18114c] to-[#0a071d] p-6 shadow-2xl">
            
            {/* Top Glow Decorator */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

            {/* Header */}
            <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-4 relative z-10">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-cyan-400 animate-pulse" />
                <h3 className="font-black text-base text-white">تایید نهایی و امضای تراکنش خرید</h3>
              </div>
              <button
                onClick={() => setPurchasingNft(null)}
                className="text-white/40 hover:text-white bg-white/5 hover:bg-white/10 p-1.5 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content Body */}
            <div className="space-y-4 relative z-10">
              
              {/* NFT Info row */}
              <div className="flex items-center gap-4 bg-white/5 p-3.5 rounded-2xl border border-white/5">
                <img 
                  src={purchasingNft.imageUrl} 
                  alt={purchasingNft.name} 
                  className="w-16 h-16 rounded-xl object-cover border border-white/10"
                />
                <div className="text-right space-y-1">
                  <span className="text-[9px] text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20 font-bold">
                    {purchasingNft.category}
                  </span>
                  <h4 className="font-bold text-sm text-white">{purchasingNft.name}</h4>
                  <p className="text-[10px] text-white/50 truncate max-w-[220px]">
                    مالک فعلی: {purchasingNft.owner}
                  </p>
                </div>
              </div>

              {/* Fee and Cost breakdown */}
              <div className="space-y-2 bg-[#0c0827]/60 p-4 rounded-2xl border border-white/5">
                <h5 className="text-[11px] font-bold text-white/40 mb-2">صورت‌حساب و هزینه‌های شبکه بلاکچین</h5>
                
                <div className="flex justify-between items-center text-xs">
                  <span className="text-white/60">قیمت پایه اثر (NFT Price)</span>
                  <span className="font-mono text-white font-bold">{purchasingNft.price} ETH</span>
                </div>
                
                <div className="flex justify-between items-center text-xs">
                  <span className="text-white/60">کارمزد پلتفرم یونی کوین (2.5٪)</span>
                  <span className="font-mono text-cyan-300 font-medium">{(purchasingNft.price * 0.025).toFixed(4)} ETH</span>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-orange-400" />
                    <span className="text-white/60">هزینه گاز شبکه (Gas Cost)</span>
                  </div>
                  <span className="font-mono text-orange-400">0.0032 ETH</span>
                </div>

                <div className="border-t border-white/5 pt-2.5 mt-2 flex justify-between items-center text-sm font-black">
                  <span className="text-white">جمع کل پرداختی (Total Cost)</span>
                  <span className="font-mono text-cyan-400">
                    {(purchasingNft.price + (purchasingNft.price * 0.025) + 0.0032).toFixed(4)} ETH
                  </span>
                </div>
              </div>

              {/* Warning/Info label */}
              <div className="text-[10px] text-white/50 leading-relaxed font-sans bg-black/20 p-3 rounded-xl border border-white/5">
                تراکنش‌های اتریوم نهایی و غیرقابل بازگشت هستند. با تایید این تراکنش، قرارداد هوشمند یونی کوین مبلغ فوق را از موجودی کیف پول شما کسر کرده و شناسه مالکیت توکن (Token ID) را بلافاصله به کیف پول متصل انتقال می‌دهد.
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => setPurchasingNft(null)}
                  disabled={isConfirmingTx}
                  className="bg-white/5 hover:bg-white/10 text-white border border-white/10 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer text-center"
                >
                  انصراف
                </button>
                <button
                  onClick={() => {
                    setIsConfirmingTx(true);
                    setTimeout(() => {
                      executeBuyNFT(purchasingNft.id);
                      setIsConfirmingTx(false);
                      setPurchasingNft(null);
                    }, 1800); // simulated signing latency
                  }}
                  disabled={isConfirmingTx}
                  className="bg-gradient-to-l from-purple-600 to-cyan-500 hover:opacity-90 text-slate-950 py-3 rounded-2xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  {isConfirmingTx ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>در حال تایید و امضا...</span>
                    </>
                  ) : (
                    <>
                      <Coins className="w-4 h-4 text-slate-950" />
                      <span>تایید و پرداخت فوری</span>
                    </>
                  )}
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* Simple, Elegant footer with zero clutter */}
      <footer className="border-t border-white/5 py-6 mt-12 bg-slate-950/80 text-center text-[10px] text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-3">
          <span>UNICOIN © 2026 • SMART NFT & AI ANALYTICAL PROTOCOL</span>
          <span dir="rtl" className="font-sans">پلتفرم غیرمتمرکز و هوشمند یونی کوین - توسعه یافته با معماری فول‌استک اتریوم وب۳</span>
        </div>
      </footer>

    </div>
  );
}
