import React, { useState } from "react";
import { NFTItem, NFTTrait, PromptSuggestionResponse, CustomizationOptions } from "../types";
import { Sparkles, Image, RefreshCw, Wand2, Plus, Sliders, ShieldCheck, Layers, Eye, Download, Info } from "lucide-react";

interface CreativeStudioProps {
  onAddNFT: (nft: NFTItem) => void;
  userWalletAddress: string;
  suggestedPromptData?: { prompt: string; name: string } | null;
  clearSuggestedPrompt?: () => void;
}

export default function CreativeStudio({ 
  onAddNFT, 
  userWalletAddress,
  suggestedPromptData,
  clearSuggestedPrompt
}: CreativeStudioProps) {
  // Concept & Enhancement states
  const [persianConcept, setPersianConcept] = useState("");
  const [isEnhancing, setIsEnhancing] = useState(false);

  // Collaborative co-signing & royalty splits states
  const [coSigners, setCoSigners] = useState<string[]>([]);
  const [newCoSigner, setNewCoSigner] = useState("");
  const [royaltySplit, setRoyaltySplit] = useState("50% Creator / 50% Co-Signer");

  const handleAddCoSigner = () => {
    if (newCoSigner.trim()) {
      setCoSigners([...coSigners, newCoSigner.trim()]);
      setNewCoSigner("");
    }
  };

  const handleRemoveCoSigner = (idx: number) => {
    setCoSigners(coSigners.filter((_, i) => i !== idx));
  };
  
  // Customization & Generated fields
  const [englishPrompt, setEnglishPrompt] = useState("");
  const [nftName, setNftName] = useState("");
  const [nftDescription, setNftDescription] = useState("");
  const [traits, setTraits] = useState<NFTTrait[]>([]);
  const [newTraitType, setNewTraitType] = useState("");
  const [newTraitValue, setNewTraitValue] = useState("");

  const [aspectRatio, setAspectRatio] = useState<"1:1" | "16:9" | "9:16">("1:1");
  const [generatedImageUrl, setGeneratedImageUrl] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [warningMessage, setWarningMessage] = useState("");
  
  // Customization choices
  const [customization, setCustomization] = useState<CustomizationOptions>({
    filter: "none",
    border: "none",
    signature: ""
  });

  // Load suggested prompt data if transferred from recommendations!
  React.useEffect(() => {
    if (suggestedPromptData) {
      setEnglishPrompt(suggestedPromptData.prompt);
      setNftName(suggestedPromptData.name);
      setPersianConcept(`[کانسپت اختصاصی پیشنهادی هوش مصنوعی: ${suggestedPromptData.name}]`);
      setNftDescription(`این اثر بر اساس تحلیل مستمر رفتار هنری و سلایق شخصی‌ام توسط هوش مصنوعی یونی‌کوین پیشنهاد و ضرب شده است.`);
      setTraits([
        { trait_type: "موتور پیشنهادی", value: "هوش مصنوعی یونی‌کوین" },
        { trait_type: "منبع ایده", value: "الگوریتم رفتار کاربر" }
      ]);
      
      if (clearSuggestedPrompt) {
        clearSuggestedPrompt();
      }
    }
  }, [suggestedPromptData]);

  // Minting states
  const [price, setPrice] = useState("0.5");
  const [category, setCategory] = useState("هنر دیجیتال");
  const [isMinting, setIsMinting] = useState(false);
  const [mintSuccess, setMintSuccess] = useState<NFTItem | null>(null);

  // Filters definitions for visual buttons
  const filtersList = [
    { id: "none", label: "عادی", class: "nft-filter-none" },
    { id: "persian", label: "مینیاتور گرم", class: "nft-filter-persian" },
    { id: "cyber", label: "سایبر نئون", class: "nft-filter-cyber" },
    { id: "golden", label: "شاهانه طلایی", class: "nft-filter-golden" },
    { id: "vintage", label: "کلاسیک اسید", class: "nft-filter-vintage" },
    { id: "mono", label: "تک‌رنگ زغالی", class: "nft-filter-mono" }
  ];

  const bordersList = [
    { id: "none", label: "بدون فریم" },
    { id: "cyber", label: "فریم سایبرپانک" },
    { id: "gold", label: "کادر طلایی سلطنتی" },
    { id: "glass", label: "شیشه مات هولو" },
    { id: "pixel", label: "پیکسلی رترو" }
  ];

  // 1. Suggest / Enhance Prompt
  const handleEnhancePrompt = async () => {
    if (!persianConcept.trim()) return;
    setIsEnhancing(true);
    setWarningMessage("");
    try {
      const res = await fetch("/api/nft/suggest-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ persianPrompt: persianConcept })
      });
      const data: PromptSuggestionResponse = await res.json();
      
      if (data.englishPrompt) {
        setEnglishPrompt(data.englishPrompt);
        setNftName(data.suggestedName);
        setNftDescription(data.suggestedDescription);
        setTraits(data.suggestedTraits);
      }
    } catch (err: any) {
      console.error(err);
      alert("خطا در بهینه‌سازی ایده با هوش مصنوعی. لطفاً دوباره تلاش کنید.");
    } finally {
      setIsEnhancing(false);
    }
  };

  // 2. Generate Image Art
  const handleGenerateArt = async () => {
    if (!englishPrompt.trim()) return;
    setIsGenerating(true);
    setWarningMessage("");
    try {
      const res = await fetch("/api/nft/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: englishPrompt, aspectRatio })
      });
      const data = await res.json();
      if (data.imageUrl) {
        setGeneratedImageUrl(data.imageUrl);
        if (data.warning) {
          setWarningMessage(data.warning);
        }
      } else {
        alert("خطا در بارگذاری تصویر تولید شده.");
      }
    } catch (err: any) {
      console.error(err);
      alert("خطا در تولید اثر هنری.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Trait management
  const handleAddTrait = () => {
    if (newTraitType.trim() && newTraitValue.trim()) {
      setTraits([...traits, { trait_type: newTraitType, value: newTraitValue }]);
      setNewTraitType("");
      setNewTraitValue("");
    }
  };

  const handleRemoveTrait = (index: number) => {
    setTraits(traits.filter((_, i) => i !== index));
  };

  // 3. Mint NFT on Mock blockchain
  const handleMintNFT = async () => {
    if (!generatedImageUrl) return;
    if (!nftName.trim()) {
      alert("لطفا نام اثر را وارد کنید.");
      return;
    }
    
    setIsMinting(true);
    
    // Simulate Blockchain delay
    setTimeout(() => {
      const txHash = "0x" + Array.from({length: 40}, () => Math.floor(Math.random()*16).toString(16)).join("");
      const blockNum = Math.floor(Math.random() * 500000) + 12000000;
      
      const newNFT: NFTItem = {
        id: `nft-${Date.now()}`,
        name: nftName,
        description: nftDescription || "یک اثر هنری زیبا خلق شده با هوش مصنوعی یونی کوین.",
        imageUrl: generatedImageUrl,
        creator: userWalletAddress,
        owner: userWalletAddress,
        price: parseFloat(price) || 0.1,
        traits: traits,
        category: category,
        likes: 1,
        views: 12,
        isMinted: true,
        transactionHash: txHash,
        mintedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
        filterName: customization.filter !== "none" ? customization.filter : undefined,
        borderStyle: customization.border !== "none" ? customization.border : undefined,
        signatureText: customization.signature || undefined,
        coSigners: coSigners.length > 0 ? coSigners : undefined,
        royaltySplit: coSigners.length > 0 ? royaltySplit : undefined,
        transactionHistory: [
          {
            from: "بلاکچین (ضرابخانه)",
            to: userWalletAddress,
            price: 0,
            timestamp: new Date().toISOString().replace("T", " ").substring(0, 16),
            txHash: txHash
          }
        ]
      };

      onAddNFT(newNFT);
      setMintSuccess(newNFT);
      setIsMinting(false);
    }, 2800);
  };

  // Reset workspace
  const handleReset = () => {
    setPersianConcept("");
    setEnglishPrompt("");
    setNftName("");
    setNftDescription("");
    setTraits([]);
    setGeneratedImageUrl("");
    setWarningMessage("");
    setMintSuccess(null);
    setCustomization({ filter: "none", border: "none", signature: "" });
    setCoSigners([]);
    setNewCoSigner("");
    setRoyaltySplit("50% Creator / 50% Co-Signer");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      
      {/* LEFT COLUMN: Input Workspace & Configuration (7 Cols) */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* Step 1: AI Prompt Suggestion & Backstory */}
        <div className="backdrop-blur-xl bg-white/5 p-6 rounded-3xl border border-white/10 space-y-4">
          <div className="flex items-center gap-2 justify-end text-right">
            <h3 className="text-sm font-bold text-cyan-300">گام اول: الهام‌بخش و دستیار ایده</h3>
            <Sparkles className="w-4 h-4 text-cyan-400" />
          </div>
          
          <div className="space-y-2 text-right">
            <label className="text-xs text-white/60 block font-sans">ایده یا توصیف خلاقانه خود را به فارسی بنویسید</label>
            <textarea
              value={persianConcept}
              onChange={(e) => setPersianConcept(e.target.value)}
              placeholder="مثال: یک سیمرغ با پرهای کریستالی و فوتونی بر فراز برج آزادی در یک شب بارانی نئونی"
              className="w-full bg-black/20 border border-white/10 rounded-2xl p-3 text-xs text-white/80 placeholder-white/20 focus:outline-none focus:border-cyan-500 text-right leading-relaxed h-20 resize-none"
              dir="rtl"
            />
          </div>

          <button
            onClick={handleEnhancePrompt}
            disabled={isEnhancing || !persianConcept.trim()}
            className="w-full bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/30 disabled:bg-white/5 disabled:text-white/20 rounded-xl py-2.5 text-xs transition-all flex items-center justify-center gap-2 cursor-pointer font-bold"
          >
            {isEnhancing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>هوش مصنوعی در حال پردازش و غنی‌سازی ایده...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4 text-cyan-300" />
                <span>ارتقای ایده و ترجمه هوشمند با Gemini AI</span>
              </>
            )}
          </button>
        </div>

        {/* Step 2: Generator Parameters & Generation */}
        <div className="backdrop-blur-xl bg-white/5 p-6 rounded-3xl border border-white/10 space-y-4">
          <div className="flex items-center gap-2 justify-end text-right">
            <h3 className="text-sm font-bold text-cyan-300">گام دوم: موتور تولید اثر هنری دیجیتال</h3>
            <Image className="w-4 h-4 text-purple-400" />
          </div>

          {/* Prompt English */}
          <div className="space-y-2 text-right">
            <label className="text-xs text-white/60 block font-sans">پرامپت نهایی انگلیسی (برای تغذیه به هوش مصنوعی تصویری)</label>
            <textarea
              value={englishPrompt}
              onChange={(e) => setEnglishPrompt(e.target.value)}
              placeholder="Detailed descriptive English prompt for artwork generation..."
              className="w-full bg-black/20 border border-white/10 rounded-2xl p-3 text-xs text-white/80 placeholder-white/20 focus:outline-none focus:border-purple-500 font-mono text-left h-24"
            />
          </div>

          {/* Configuration Grid */}
          <div className="grid grid-cols-2 gap-4">
            {/* Aspect Ratio choice */}
            <div className="text-right space-y-2">
              <label className="text-xs text-white/60 block">نسبت ابعاد اثر (Aspect Ratio)</label>
              <div className="grid grid-cols-3 bg-black/20 p-1 rounded-xl border border-white/10 text-xs font-mono text-center">
                {(["1:1", "16:9", "9:16"] as const).map((ratio) => (
                  <button
                    key={ratio}
                    onClick={() => setAspectRatio(ratio)}
                    className={`py-1.5 rounded-lg transition-all ${
                      aspectRatio === ratio
                        ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-bold"
                        : "text-white/40 hover:text-white"
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Category selection */}
            <div className="text-right space-y-2">
              <label className="text-xs text-white/60 block">دسته‌بندی اثر</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white/80 focus:outline-none focus:border-purple-500 text-right h-[38px]"
                dir="rtl"
              >
                <option value="هنر دیجیتال" className="bg-[#0f0c29]">هنر دیجیتال</option>
                <option value="کارت‌های بازی" className="bg-[#0f0c29]">کارت‌های بازی</option>
                <option value="کالیگرافی" className="bg-[#0f0c29]">کالیگرافی</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleGenerateArt}
            disabled={isGenerating || !englishPrompt.trim()}
            className="w-full bg-gradient-to-l from-purple-600 to-cyan-500 hover:scale-[1.02] active:scale-[0.98] disabled:from-white/10 disabled:to-white/10 disabled:text-white/20 text-white rounded-2xl py-3.5 text-sm font-bold tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-purple-500/20"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>در حال ترسیم و پردازش جزئیات نقاشی توسط هوش مصنوعی...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-cyan-300" />
                <span>تولید بوم اثر هنری دیجیتال</span>
              </>
            )}
          </button>
        </div>

        {/* Step 3: Customization Panel */}
        {generatedImageUrl && (
          <div className="backdrop-blur-xl bg-white/5 p-6 rounded-3xl border border-white/10 space-y-5 animate-fadeIn">
            <div className="flex items-center gap-2 justify-end text-right">
              <h3 className="text-sm font-bold text-cyan-300">گام سوم: شخصی‌سازی و امضای اثر</h3>
              <Sliders className="w-4 h-4 text-cyan-400" />
            </div>

            {/* Visual Filters */}
            <div className="space-y-2 text-right">
              <label className="text-xs text-white/60 block">اعمال فیلتر بصری هنری</label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {filtersList.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setCustomization({ ...customization, filter: f.id })}
                    className={`px-2 py-2 rounded-xl text-[11px] border transition-all ${
                      customization.filter === f.id
                        ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/30 font-bold"
                        : "bg-black/20 border-white/10 text-white/50 hover:text-white hover:border-white/20"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Borders selection */}
            <div className="space-y-2 text-right">
              <label className="text-xs text-white/60 block">انتخاب قاب و حاشیه دیجیتالی (Frames)</label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {bordersList.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => setCustomization({ ...customization, border: b.id })}
                    className={`px-1 py-1.5 rounded-xl text-[10px] border transition-all ${
                      customization.border === b.id
                        ? "bg-purple-500/20 text-purple-300 border-purple-500/30 font-bold"
                        : "bg-black/20 border-white/10 text-white/50 hover:text-white hover:border-white/20"
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Signature text and Metadata info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2 text-right">
                <label className="text-xs text-white/60 block">امضای دیجیتال / متن واترمرک</label>
                <input
                  type="text"
                  placeholder="مثال: Mirza Code ✍️"
                  value={customization.signature}
                  onChange={(e) => setCustomization({ ...customization, signature: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-2xl px-3 py-2 text-xs text-white placeholder-white/20 focus:outline-none focus:border-cyan-500 text-right"
                  dir="rtl"
                />
              </div>

              <div className="space-y-2 text-right">
                <label className="text-xs text-white/60 block">نام نهایی اثر هنری</label>
                <input
                  type="text"
                  value={nftName}
                  onChange={(e) => setNftName(e.target.value)}
                  className="w-full bg-black/20 border border-white/10 rounded-2xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 text-right"
                  dir="rtl"
                />
              </div>
            </div>

            {/* Description & Backstory */}
            <div className="space-y-2 text-right">
              <label className="text-xs text-white/60 block">داستان و بیوگرافی اثر (به فارسی)</label>
              <textarea
                value={nftDescription}
                onChange={(e) => setNftDescription(e.target.value)}
                className="w-full bg-black/20 border border-white/10 rounded-2xl p-3 text-xs text-white focus:outline-none focus:border-cyan-500 text-right h-16 leading-relaxed resize-none"
                dir="rtl"
              />
            </div>

            {/* Traits/Attributes Editor */}
            <div className="space-y-3 text-right">
              <label className="text-xs text-white/60 block">مشخصات فنی و صفات اثر (Traits)</label>
              
              {/* Render Existing Traits */}
              <div className="flex flex-wrap flex-row-reverse gap-2">
                {traits.map((t, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1.5 bg-black/20 border border-white/10 px-2.5 py-1 rounded-lg text-xs"
                  >
                    <button
                      onClick={() => handleRemoveTrait(idx)}
                      className="text-white/40 hover:text-rose-400 transition-colors text-[10px]"
                    >
                      ×
                    </button>
                    <span className="text-cyan-300 font-bold">{t.value}</span>
                    <span className="text-white/30">:</span>
                    <span className="text-white/50">{t.trait_type}</span>
                  </div>
                ))}
              </div>

              {/* Add New Trait Form */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={handleAddTrait}
                  className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs text-cyan-300 hover:text-white flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>افزودن صفت</span>
                </button>
                <input
                  type="text"
                  placeholder="رنگ چشم، پوشش، پیش‌زمینه..."
                  value={newTraitType}
                  onChange={(e) => setNewTraitType(e.target.value)}
                  className="bg-black/20 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none focus:border-cyan-500 text-right"
                  dir="rtl"
                />
                <input
                  type="text"
                  placeholder="مقداری مثل: نئونی، طلا..."
                  value={newTraitValue}
                  onChange={(e) => setNewTraitValue(e.target.value)}
                  className="bg-black/20 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none focus:border-cyan-500 text-right"
                  dir="rtl"
                />
              </div>
            </div>

            {/* Co-Signing & Revenue Split Royalty */}
            <div className="pt-4 border-t border-white/10 space-y-4 text-right" dir="rtl">
              <div className="flex items-center gap-1.5 justify-end">
                <h4 className="text-xs font-bold text-cyan-300">ضرابخانه همکاران و تقسیم امتیاز (Co-Signing & Royalty Split)</h4>
                <ShieldCheck className="w-4.5 h-4.5 text-cyan-400" />
              </div>
              <p className="text-[10px] text-white/50">
                می‌توانید آدرس سایر خالقان یا تاییدکنندگان همکار را جهت امضای دسته‌جمعی بلاکچین وارد کنید. نحوه توزیع سهم حق امتیاز (Royalty) را در فیلد مربوطه مشخص نمایید.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] text-white/60 block">درصد تقسیم حق امتیاز (Split Royalty %)</label>
                  <input
                    type="text"
                    placeholder="مثال: 50% Creator / 50% Co-Signer"
                    value={royaltySplit}
                    onChange={(e) => setRoyaltySplit(e.target.value)}
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none focus:border-cyan-500 text-right"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] text-white/60 block font-sans">آدرس همکار امضاکننده (Co-Signer Address)</label>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={handleAddCoSigner}
                      className="bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/20 px-3 py-1.5 rounded-xl text-xs transition-all shrink-0 font-sans cursor-pointer"
                    >
                      افزودن
                    </button>
                    <input
                      type="text"
                      placeholder="0x..."
                      value={newCoSigner}
                      onChange={(e) => setNewCoSigner(e.target.value)}
                      className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-white/25 focus:outline-none focus:border-cyan-500 font-mono text-left"
                    />
                  </div>
                </div>
              </div>

              {/* List of Co-Signers */}
              {coSigners.length > 0 && (
                <div className="bg-[#0a071d]/60 border border-white/5 rounded-xl p-3 space-y-2">
                  <span className="text-[10px] text-white/40 block">امضاکنندگان همکار فعلی (Co-Signers):</span>
                  <div className="flex flex-wrap gap-1.5 justify-end">
                    {coSigners.map((signer, idx) => (
                      <div key={idx} className="flex items-center gap-1.5 bg-cyan-950/40 border border-cyan-500/20 px-2.5 py-1 rounded-lg text-[10px] font-mono text-cyan-300">
                        <button
                          type="button"
                          onClick={() => handleRemoveCoSigner(idx)}
                          className="text-white/40 hover:text-rose-400 text-xs font-sans font-bold cursor-pointer"
                        >
                          ×
                        </button>
                        <span>{signer}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Blockchain Mint Settings */}
            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 bg-black/20 px-3 py-1.5 rounded-xl border border-white/10 w-full sm:w-auto">
                <span className="text-xs text-white/40 font-mono">ETH</span>
                <input
                  type="number"
                  step="0.05"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="bg-transparent text-xs text-cyan-300 font-bold font-mono focus:outline-none w-16 text-center"
                />
                <span className="text-xs text-white/60">:قیمت پایه گذاری</span>
              </div>

              <button
                onClick={handleMintNFT}
                disabled={isMinting}
                className="w-full sm:w-auto bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:from-emerald-800 disabled:to-teal-800 text-slate-950 text-xs font-black rounded-xl px-6 py-3 shadow-lg shadow-emerald-950/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isMinting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                    <span>در حال فراخوانی قرارداد هوشمند اتریوم...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-slate-950" />
                    <span>ضرب و ثبت اثر روی بلاکچین (Mint NFT)</span>
                  </>
                )}
              </button>
            </div>

          </div>
        )}

      </div>

      {/* RIGHT COLUMN: Interactive live previews & Mint Success alerts (5 Cols) */}
      <div className="lg:col-span-5 space-y-6">
        
        {/* Real-time Interactive Artwork Frame Preview */}
        <div className="backdrop-blur-xl bg-white/5 p-6 rounded-3xl border border-white/10 flex flex-col items-center">
          <div className="flex items-center gap-1.5 justify-end w-full text-right mb-4">
            <h3 className="text-sm font-bold text-cyan-300">پیش‌نمایش زنده اثر نهایی</h3>
            <Layers className="w-4 h-4 text-cyan-400" />
          </div>

          {!generatedImageUrl ? (
            <div className="w-full aspect-square bg-black/25 rounded-2xl border border-dashed border-white/10 flex flex-col items-center justify-center text-center p-6 text-white/40">
              <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center text-cyan-400 mb-3 animate-pulse">
                <Image className="w-6 h-6" />
              </div>
              <p className="text-xs font-sans max-w-[240px] leading-relaxed">
                پس از توصیف ایده خود و فشار دادن دکمه «تولید بوم اثر»، تابلوی هنری اختصاصی شما در این فریم نمایش داده می‌شود.
              </p>
            </div>
          ) : (
            <div className="w-full space-y-4">
              
              {/* Render dynamic warning if present */}
              {warningMessage && (
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-[10px] text-amber-300 flex items-start gap-2 text-right leading-relaxed" dir="rtl">
                  <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{warningMessage}</span>
                </div>
              )}

              {/* Dynamic canvas visualizer */}
              <div className="relative aspect-square w-full bg-black/20 rounded-2xl border border-white/10 flex items-center justify-center p-4 overflow-hidden shadow-inner">
                
                {/* Visualizer Frame */}
                <div className={`relative w-full h-full overflow-hidden rounded-xl transition-all duration-300 ${customization.border !== "none" ? `nft-border-${customization.border}` : "nft-border-none"}`}>
                  <img
                    src={generatedImageUrl}
                    alt="NFT Preview"
                    className={`w-full h-full object-cover transition-all duration-300 nft-filter-${customization.filter}`}
                  />
                  
                  {/* Watermark/Signature overlay */}
                  {customization.signature && (
                    <div className="absolute bottom-2 right-2 bg-black/75 backdrop-blur-md px-2 py-1 rounded text-[10px] font-mono text-cyan-300 border border-white/10 shadow-lg pointer-events-none">
                      ✍️ {customization.signature}
                    </div>
                  )}
                </div>

                {/* Dimension label */}
                <span className="absolute bottom-6 left-6 bg-black/60 backdrop-blur-md text-[10px] text-white/40 font-mono px-2 py-0.5 rounded-md border border-white/5">
                  {aspectRatio}
                </span>
              </div>

              {/* Metadata Quick-Info Display */}
              <div className="bg-black/20 p-4 rounded-2xl border border-white/10 space-y-3 text-right" dir="rtl">
                <div className="flex justify-between border-b border-white/5 pb-2">
                  <span className="text-white/40 text-xs">نام اثر:</span>
                  <span className="text-white text-xs font-bold">{nftName || "بدون نام"}</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-2">
                  <span className="text-white/40 text-xs">قیمت پایه‌گذاری:</span>
                  <span className="text-cyan-300 text-xs font-mono font-bold">{price} ETH</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40 text-xs">فیلتر / قاب فیزیکی:</span>
                  <span className="text-purple-300 text-xs font-medium">
                    {filtersList.find(f => f.id === customization.filter)?.label} / {bordersList.find(b => b.id === customization.border)?.label}
                  </span>
                </div>
              </div>

            </div>
          )}
        </div>

        {/* Minting Contract Success Overlay / Card */}
        {mintSuccess && (
          <div className="bg-emerald-950/20 border border-emerald-500/30 p-6 rounded-3xl text-right animate-scaleIn space-y-4" dir="rtl">
            <div className="flex items-center gap-2 justify-end text-emerald-300">
              <h3 className="font-bold text-sm">تراکنش موفقیت‌آمیز ثبت بلاکچین!</h3>
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>

            <p className="text-xs text-white/80 leading-relaxed">
              اثر خلاقانه شما با موفقیت به توکن بی‌همتا (NFT) تبدیل شد، فراداده‌های آن در IPFS ذخیره شد و روی زنجیره توکن‌های هوشمند ثبت گردید. این اثر اکنون در بازارگاه قابل معامله است.
            </p>

            <div className="bg-black/20 p-3 rounded-2xl border border-white/10 text-[10px] font-mono space-y-2 text-left">
              <div className="flex justify-between text-white/50">
                <span>Transaction Hash:</span>
                <span className="text-emerald-400 truncate max-w-[200px] font-bold">{mintSuccess.transactionHash}</span>
              </div>
              <div className="flex justify-between text-white/50">
                <span>Block Number:</span>
                <span className="text-white font-bold">#14,582,310</span>
              </div>
              <div className="flex justify-between text-white/50">
                <span>Gas Fees Paid:</span>
                <span className="text-cyan-300">0.0042 ETH</span>
              </div>
              <div className="flex justify-between text-white/50">
                <span>IPFS Metadata Hash:</span>
                <span className="text-white/30 truncate max-w-[200px]">QmYwAP...b4f9</span>
              </div>
            </div>

            <button
              onClick={handleReset}
              className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white py-2 rounded-xl text-xs transition-colors cursor-pointer font-bold"
            >
              شروع خلق اثر جدید
            </button>
          </div>
        )}

      </div>

    </div>
  );
}
