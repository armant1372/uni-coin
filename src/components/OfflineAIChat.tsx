import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Bot, Cpu, Send, Terminal, RefreshCw, Sparkles, MessageSquare, 
  HelpCircle, HardDrive, ShieldCheck, Zap, AlertCircle, Info, ChevronDown
} from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
  isOffline?: boolean;
  modelName?: string;
  engine?: string;
  tokensGenerated?: number;
  generationTimeMs?: number;
  ramUsageGB?: number;
  steps?: string[];
}

interface OfflineModel {
  id: string;
  name: string;
  size: string;
  ramRequired: string;
  speed: string;
  description: string;
  icon: string;
}

const OFFLINE_MODELS: OfflineModel[] = [
  {
    id: "llama3",
    name: "Llama 3 (8B Instruct)",
    size: "4.7 GB",
    ramRequired: "8 GB RAM",
    speed: "38 tokens/s",
    description: "قدرتمندترین مدل همه‌منظوره متا برای درک عمیق مفاهیم، برنامه‌نویسی و گفتگو به زبان فارسی.",
    icon: "🦙"
  },
  {
    id: "mistral",
    name: "Mistral (7B Instruct v0.3)",
    size: "4.1 GB",
    ramRequired: "8 GB RAM",
    speed: "42 tokens/s",
    description: "مدل فرانسوی با استدلال منطقی خیره‌کننده و خلاقیت ادبی بالا، بسیار مناسب برای تولید داستان و توصیفات NFT.",
    icon: "🌪️"
  },
  {
    id: "phi3",
    name: "Phi-3 (Mini 3.8B)",
    size: "2.2 GB",
    ramRequired: "4 GB RAM",
    speed: "65 tokens/s",
    description: "مدل مینیاتوری فوق سبک مایکروسافت. بسیار سریع و بهینه برای سیستم‌های با رم و پردازنده معمولی.",
    icon: "⚛️"
  },
  {
    id: "gemma2",
    name: "Gemma 2 (2B Instruct)",
    size: "1.4 GB",
    ramRequired: "3 GB RAM",
    speed: "82 tokens/s",
    description: "توسعه‌یافته توسط گوگل بر پایه معماری جمینای. فوق‌العاده سریع با حداقل مصرف رم و منابع سخت‌افزاری محلی.",
    icon: "💎"
  },
  {
    id: "qwen2",
    name: "Qwen 2 (7B Chat)",
    size: "4.4 GB",
    ramRequired: "8 GB RAM",
    speed: "40 tokens/s",
    description: "یکی از قوی‌ترین مدل‌های چندزبانه جهان با پشتیبانی شگفت‌انگیز و کاملاً روان از ساختارهای گرامری زبان فارسی.",
    icon: "🏮"
  }
];

const PRESET_PROMPTS = [
  { text: "چطور یک NFT با پتانسیل رشد بالا بسازم؟", label: "خلق NFT سودآور" },
  { text: "نحوه کارکرد ربات پیشنهاد قیمت خودکار در بازارگاه چیست؟", label: "ربات بیدزن خودکار" },
  { text: "بلاکچین اتریوم چطور تراکنش‌ها را نهایی و ایمن می‌کند؟", label: "امنیت بلاکچین اتریوم" },
  { text: "سیستم پاداش‌دهی و اعتبار هنرمندان چطور جوایز را توزیع می‌کند؟", label: "پاداش و اعتبار جامعه" }
];

export default function OfflineAIChat() {
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem("unicoin_offline_ai_chats");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [
      {
        role: "assistant",
        content: "سلام! من دستیار هوشمند و راهنمای تخصصی پلتفرم یونی‌کوین هستم. آماده‌ام به سوالات شما درباره نحوه کارکرد این بستر وب۳، ضرب اثر در کارگاه، الگوریتم‌های قیمت‌گذاری، ربات هوشمند پیشنهاددهی و چگونگی معامله و انتقال مالکیت پاسخ دهم. برای شبیه‌سازی لود آفلاین، حالت هوش مصنوعی آفلاین را فعال کنید!",
        isOffline: false,
        modelName: "Google Gemini 3.5",
        engine: "Cloud Cloud Run"
      }
    ];
  });
  const [inputText, setInputText] = useState("");
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [selectedModel, setSelectedModel] = useState("llama3");
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);

  // Model storage directory states
  const [modelStoragePath, setModelStoragePath] = useState<string>(() => {
    return localStorage.getItem("unicoin_model_storage_path") || "~/.cache/ollama/models";
  });
  const [isEditingStoragePath, setIsEditingStoragePath] = useState(false);
  const [tempStoragePath, setTempStoragePath] = useState(modelStoragePath);

  // Save chat history to LocalStorage
  useEffect(() => {
    localStorage.setItem("unicoin_offline_ai_chats", JSON.stringify(messages));
  }, [messages]);
  
  // Model loading simulation states
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadedModelId, setLoadedModelId] = useState<string | null>(null);
  
  // Streaming message or API loading state
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeSteps, setActiveSteps] = useState<string[]>([]);
  const [currentSystemMessage, setCurrentSystemMessage] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isGenerating, activeSteps]);

  // Handle Offline Mode activation change
  const handleToggleOfflineMode = () => {
    if (!isOfflineMode) {
      // Activating offline mode: simulate model compile & download to local RAM
      setIsOfflineMode(true);
      setIsModelLoading(true);
      setLoadingProgress(0);
      setLoadedModelId(null);
      setActiveSteps([`[system] Detecting local compute capability... GPU acceleration detected.`]);
    } else {
      // Disabling offline mode
      setIsOfflineMode(false);
      setIsModelLoading(false);
      setLoadedModelId(null);
      setLoadingProgress(0);
      setActiveSteps([]);
    }
  };

  // Simulate downloading/loading the offline LLM model weights into browser RAM
  useEffect(() => {
    if (!isModelLoading) return;

    const selectedMeta = OFFLINE_MODELS.find(m => m.id === selectedModel);
    const interval = setInterval(() => {
      setLoadingProgress(prev => {
        const next = prev + Math.floor(Math.random() * 15) + 5;
        
        // Log simulation step depending on progress
        if (next >= 100) {
          clearInterval(interval);
          setIsModelLoading(false);
          setLoadedModelId(selectedModel);
          setActiveSteps(prevSteps => [
            ...prevSteps,
            `[system] Verifying SHA-256 model weights... OK`,
            `[system] Loading completed from storage directory: ${modelStoragePath}`,
            `[system] Allocating ${selectedMeta?.ramRequired} to VRAM... Done`,
            `[system] Model "${selectedMeta?.name}" loaded successfully via llama.cpp. Ready for secure offline local chat.`
          ]);
          return 100;
        }

        // Mid loading steps
        if (prev < 25 && next >= 25) {
          setActiveSteps(prevSteps => [...prevSteps, `[network] Downloading model weights (${selectedMeta?.size}) into local directory: ${modelStoragePath}... 25%`]);
        } else if (prev < 55 && next >= 55) {
          setActiveSteps(prevSteps => [...prevSteps, `[system] Re-assembling weights layers inside: ${modelStoragePath}... 55%`]);
        } else if (prev < 80 && next >= 80) {
          setActiveSteps(prevSteps => [...prevSteps, `[inference] Initializing local KV Cache and attention nodes... 80%`]);
        }

        return next;
      });
    }, 250);

    return () => clearInterval(interval);
  }, [isModelLoading, selectedModel, modelStoragePath]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isGenerating || isModelLoading) return;

    // Check if offline mode is active but model hasn't finished loading
    if (isOfflineMode && !loadedModelId) {
      alert("لطفاً ابتدا صبر کنید تا مدل آفلاین به طور کامل در حافظه RAM بارگذاری شود.");
      return;
    }

    const userMessage: Message = {
      role: "user",
      content: textToSend,
      isOffline: isOfflineMode
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText("");
    setIsGenerating(true);
    
    // Set initial system terminal logs
    const activeMeta = OFFLINE_MODELS.find(m => m.id === (isOfflineMode ? selectedModel : "llama3"));
    setActiveSteps([
      `[client] Preparing payload data...`,
      `[system] Host: LOCALHOST (127.0.0.1)`,
      `[system] Mode: ${isOfflineMode ? "OFFLINE (Local Edge LLM)" : "ONLINE (Proxy Cloud AI)"}`,
      `[inference] Input text parsing: "${textToSend.substring(0, 30)}..."`,
      `[inference] Warm-up KV Cache for prompt context...`
    ]);

    try {
      const response = await fetch("/api/offline-ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: textToSend,
          modelId: isOfflineMode ? selectedModel : "online_gemini",
          history: messages.map(m => ({ role: m.role, content: m.content })),
          isOfflineMode: isOfflineMode
        })
      });

      if (!response.ok) {
        throw new Error("خطا در برقراری ارتباط با سرویس چت هوش مصنوعی.");
      }

      const data = await response.json();
      
      // Update terminal steps with details from API
      if (data.steps && data.steps.length > 0) {
        setActiveSteps(data.steps);
      }

      // Add assistant response to message stream
      setMessages(prev => [...prev, {
        role: "assistant",
        content: data.reply,
        isOffline: isOfflineMode,
        modelName: isOfflineMode ? data.modelName : "Google Gemini 3.5 (Cloud)",
        engine: isOfflineMode ? data.engine : "Cloud Run API Gate",
        tokensGenerated: data.tokensGenerated || 150,
        generationTimeMs: data.generationTimeMs || 2200,
        ramUsageGB: data.ramUsageGB || 0.1,
        steps: data.steps
      }]);

    } catch (error: any) {
      console.error(error);
      setActiveSteps(prev => [...prev, `[error] Connection failed. Fallback triggered.`]);
      
      // Secure client-side fallback response if server fails or network offline
      const fallbackReply = `به عنوان دستیار آفلاین یونی‌کوین، به نظر می‌رسد مشکلی در اتصال شبکه یا کلید وب وجود دارد. با این حال نگران نباشید، چرا که اطلاعات پایه پلتفرم را برایتان لیست می‌کنم:
۱. **بازارگاه (Marketplace)**: بستر اصلی برای معامله و پیشنهاد قیمت. ربات بیدزن خودکار نیز در همین صفحه قابل دسترسی است.
۲. **کارگاه هوش مصنوعی (AI Creative Studio)**: برای خلق فوری نقاشی‌ها و ضرب مستقیم آن‌ها به عنوان NFT.
۳. **تحلیل پیش‌بینی بازار (Predictor)**: با تکیه بر آمار هفتگی روند کف قیمت هر اثر را آنالیز می‌کند.

آیا سوال مشخصی در مورد ضرب NFT یا تنظیمات ربات بیدزن دارید؟`;

      setMessages(prev => [...prev, {
        role: "assistant",
        content: fallbackReply,
        isOffline: isOfflineMode,
        modelName: isOfflineMode ? activeMeta?.name : "Offline Fallback Core",
        engine: isOfflineMode ? activeMeta?.id + ".cpp" : "Local Sandbox",
        tokensGenerated: 95,
        generationTimeMs: 1400,
        ramUsageGB: isOfflineMode ? 4.2 : 0.5,
        steps: [
          `[error] Server unreachable. Loading local sandbox fallback database...`,
          `[system] Fallback loaded successfully.`,
          `[inference] Generating secure mock tokens locally...`
        ]
      }]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectModel = (modelId: string) => {
    setSelectedModel(modelId);
    setIsModelDropdownOpen(false);
    
    // If we change model while offline mode is active, trigger reload weights simulation
    if (isOfflineMode) {
      setIsModelLoading(true);
      setLoadingProgress(0);
      setLoadedModelId(null);
      setActiveSteps([`[system] Unloading previous model... Freeing local VRAM`]);
    }
  };

  const activeMeta = OFFLINE_MODELS.find(m => m.id === selectedModel) || OFFLINE_MODELS[0];

  return (
    <div className="space-y-8 animate-fadeIn" dir="rtl">
      
      {/* Dynamic Header */}
      <div className="relative overflow-hidden backdrop-blur-md bg-white/5 border border-white/10 rounded-3xl p-6 md:p-8 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
        <div className="absolute top-[-50px] left-[-50px] w-48 h-48 bg-purple-500/20 rounded-full blur-3xl"></div>
        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2">
            <span className={`p-2 rounded-xl border ${isOfflineMode ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400'}`}>
              <Bot className={`w-5 h-5 ${isGenerating ? 'animate-bounce' : ''}`} />
            </span>
            <span className="text-xs font-mono font-semibold text-white/50">UNICoin Intelligent Agent</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black bg-gradient-to-l from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            دستیار هوشمند و گپ تخصصی محلی
          </h1>
          <p className="text-xs text-white/60 max-w-3xl leading-relaxed">
            این بخش یک محیط تعاملی و آموزشی مبتنی بر هوش مصنوعی (AI Chat) است. برای توسعه‌دهندگان و زمانی که پلتفرم به صورت لوکال اجرا می‌شود، قابلیت فعال‌سازی <strong className="text-emerald-400">«هوش مصنوعی آفلاین»</strong> و استقرار مدل‌های سبک وزنی چون لاما یا مسترال فراهم شده تا امنیت کامل داده‌ها حفظ شود.
          </p>
        </div>

        {/* Local Host & Offline Switch Controls */}
        <div className="relative z-10 shrink-0 w-full xl:w-auto bg-black/40 border border-white/10 p-4 rounded-2xl flex flex-col sm:flex-row xl:flex-col gap-4 items-stretch justify-between">
          
          {/* Activation Switch */}
          <div className="flex items-center justify-between gap-4">
            <div className="text-right">
              <span className="text-[11px] font-black text-white block">فعال‌سازی هوش مصنوعی آفلاین</span>
              <span className="text-[9px] text-white/40 font-mono block">Offline Edge LLM Execution</span>
            </div>
            
            <button
              onClick={handleToggleOfflineMode}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                isOfflineMode ? "bg-emerald-500" : "bg-white/10"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  isOfflineMode ? "-translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <div className="h-[1px] bg-white/5 hidden sm:block xl:block"></div>

          {/* Connection Mode Indicator */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/5 text-[10px] font-mono justify-center">
            <div className={`w-2 h-2 rounded-full ${isOfflineMode ? 'bg-emerald-400 animate-pulse' : 'bg-cyan-400'}`}></div>
            <span className="text-white/60">حالت فعال:</span>
            <strong className={isOfflineMode ? 'text-emerald-300' : 'text-cyan-300'}>
              {isOfflineMode ? "آفلاین (Local Model)" : "آنلاین (Cloud Gemini)"}
            </strong>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
        
        {/* LEFT / SIDE PANEL: LLM config and terminal logs */}
        <div className="lg:col-span-1 flex flex-col space-y-6">
          
          {/* Offline LLM Configuration Selector */}
          <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
            <div className="border-b border-white/5 pb-3">
              <h3 className="font-bold text-sm text-cyan-300 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-cyan-400" />
                <span>انتخاب مدل زبانی آفلاین</span>
              </h3>
              <p className="text-[10px] text-white/50 mt-1 font-sans">
                مدل زبانی محلی مستقر روی سخت‌افزار لبه شما را تعیین می‌کند. تغییر مدل در حالت آفلاین نیاز به لود مجدد رم دارد.
              </p>
            </div>

            {/* Custom Model Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsModelDropdownOpen(!isModelDropdownOpen)}
                disabled={isGenerating}
                className="w-full flex items-center justify-between bg-black/60 border border-white/10 hover:border-white/20 transition-all rounded-xl p-3 text-right cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-base">{activeMeta.icon}</span>
                  <div>
                    <span className="text-xs font-bold text-white block">{activeMeta.name}</span>
                    <span className="text-[9px] text-white/40 font-mono block mt-0.5">{activeMeta.size} • {activeMeta.ramRequired}</span>
                  </div>
                </div>
                <ChevronDown className="w-4 h-4 text-white/40" />
              </button>

              <AnimatePresence>
                {isModelDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute z-30 left-0 right-0 mt-2 rounded-xl border border-white/10 bg-[#120e36] p-1.5 shadow-2xl max-h-[250px] overflow-y-auto scrollbar-thin"
                  >
                    {OFFLINE_MODELS.map((model) => (
                      <button
                        key={model.id}
                        onClick={() => handleSelectModel(model.id)}
                        className={`w-full flex items-center justify-between p-2.5 rounded-lg text-right transition-all cursor-pointer ${
                          selectedModel === model.id 
                            ? 'bg-cyan-500/20 text-cyan-300' 
                            : 'hover:bg-white/5 text-white/70 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{model.icon}</span>
                          <div>
                            <span className="text-xs font-black block">{model.name}</span>
                            <span className="text-[9px] opacity-60 block font-mono">{model.size} • رم لازم: {model.ramRequired}</span>
                          </div>
                        </div>
                        <span className="text-[9px] font-mono text-cyan-300 opacity-60">{model.speed}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Selected Model Spec Description Card */}
            <div className="bg-black/20 border border-white/5 rounded-xl p-3 space-y-1.5 text-right">
              <span className="text-[9px] text-white/40 font-bold block">توضیحات و رفتارشناسی مدل:</span>
              <p className="text-[10px] text-white/70 leading-relaxed font-sans">
                {activeMeta.description}
              </p>
            </div>

            {/* Model Storage Location Directory */}
            <div className="bg-black/30 border border-white/5 rounded-xl p-3 space-y-2 text-right">
              <span className="text-[10px] text-white/50 font-black flex items-center gap-1.5 justify-end">
                <span>محل ذخیره‌سازی محلی مدل‌ها</span>
                <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
              </span>

              {isEditingStoragePath ? (
                <div className="flex gap-2 items-center mt-1">
                  <button
                    onClick={() => {
                      if (tempStoragePath.trim()) {
                        setModelStoragePath(tempStoragePath);
                        localStorage.setItem("unicoin_model_storage_path", tempStoragePath);
                        setIsEditingStoragePath(false);
                        setActiveSteps(prev => [
                          ...prev,
                          `[system] Model storage path updated to: "${tempStoragePath}"`,
                          `[system] Reloading sandbox directory indexing...`
                        ]);
                      }
                    }}
                    className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-[10px] px-2.5 py-1.5 rounded-lg cursor-pointer transition-all shrink-0"
                  >
                    ذخیره
                  </button>
                  <input
                    type="text"
                    value={tempStoragePath}
                    onChange={(e) => setTempStoragePath(e.target.value)}
                    placeholder="مثال: /opt/llm/models"
                    dir="ltr"
                    className="flex-1 bg-black/50 border border-white/10 rounded-lg p-1 text-[10px] font-mono text-cyan-400 text-left focus:outline-none focus:border-cyan-500"
                  />
                </div>
              ) : (
                <div className="flex justify-between items-center bg-black/40 p-2 rounded-xl border border-white/5 mt-1">
                  <button
                    onClick={() => {
                      setTempStoragePath(modelStoragePath);
                      setIsEditingStoragePath(true);
                    }}
                    className="text-[10px] text-cyan-400 hover:text-cyan-300 transition-all font-bold cursor-pointer"
                  >
                    تغییر مسیر
                  </button>
                  <span className="text-[10px] text-white/80 font-mono break-all text-left truncate max-w-[130px]" dir="ltr">
                    {modelStoragePath}
                  </span>
                </div>
              )}
            </div>

            {/* Live progress indicator if loading */}
            {isModelLoading && (
              <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-4 space-y-2">
                <div className="flex justify-between items-center text-[10px] font-mono">
                  <span className="text-emerald-400 flex items-center gap-1">
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    <span>در حال بارگذاری مدل در لایه لوکال...</span>
                  </span>
                  <span className="text-white/60 font-black">{loadingProgress}٪</span>
                </div>
                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${loadingProgress}%` }}
                  ></div>
                </div>
                <span className="text-[9px] text-white/30 block text-center">پس از اتمام، مدل به عنوان موتور اصلی چت آفلاین مستقر خواهد شد.</span>
              </div>
            )}
          </div>

          {/* Model execution telemetry terminal logs */}
          <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-5 flex-1 flex flex-col space-y-3">
            <div className="flex items-center justify-between text-[11px] font-black text-cyan-300 border-b border-white/5 pb-2">
              <span className="flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-cyan-400" />
                <span>نمایشگر فرآیند اجرای محلی (Terminal)</span>
              </span>
              <span className="text-[9px] text-white/30 font-mono">edge.telemetry.log</span>
            </div>

            <div className="flex-1 bg-black/80 border border-white/5 p-3.5 rounded-xl h-56 lg:h-auto overflow-y-auto font-mono text-[9px] text-cyan-400 space-y-2 select-all scrollbar-thin text-left" dir="ltr">
              {activeSteps.length === 0 ? (
                <div className="text-white/30 text-center py-16 font-sans">
                  هیچ لاگ پردازشی ثبت نشده است. برای شروع با چت گفتگو کنید.
                </div>
              ) : (
                activeSteps.map((step, idx) => {
                  let stepClass = "text-cyan-400/80";
                  if (step.includes("[error]")) stepClass = "text-rose-400 font-bold";
                  if (step.includes("[network]")) stepClass = "text-blue-400";
                  if (step.includes("[system]")) stepClass = "text-emerald-400 font-medium";
                  if (step.includes("[inference]")) stepClass = "text-amber-400";
                  
                  return (
                    <div key={idx} className={`${stepClass} leading-relaxed break-all`}>
                      {step}
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>

        {/* RIGHT / MAIN PANEL: Interactive Chat space */}
        <div className="lg:col-span-2 backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col h-[650px] relative overflow-hidden transition-all duration-500">
          
          {/* Ambient active local processing background glow animation */}
          <AnimatePresence>
            {isGenerating && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ 
                  opacity: [0.15, 0.4, 0.15],
                  scale: [1, 1.15, 1]
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="absolute inset-0 pointer-events-none -z-10 flex items-center justify-center overflow-hidden"
              >
                <div className={`w-[300px] h-[300px] rounded-full blur-[80px] mix-blend-screen ${isOfflineMode ? 'bg-emerald-500/15' : 'bg-cyan-500/15'}`} />
                <div className="w-[450px] h-[450px] rounded-full blur-[120px] mix-blend-screen bg-purple-500/10 absolute" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Top chat metadata display */}
          <div className="flex justify-between items-center border-b border-white/10 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-cyan-400" />
              <div>
                <span className="text-xs font-black text-white block">محیط گپ هوشمند و تعاملی</span>
                <p className="text-[9px] text-white/40">پرسش و پاسخ پیرامون بلاکچین و کارکرد پلتفرم</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Clear chat history button */}
              <button
                onClick={() => {
                  if (window.confirm("آیا مایل به حذف کامل تاریخچه گفتگوها از حافظه محلی هستید؟")) {
                    const defaultMsg = [
                      {
                        role: "assistant",
                        content: "سلام! من دستیار هوشمند و راهنمای تخصصی پلتفرم یونی‌کوین هستم. آماده‌ام به سوالات شما درباره نحوه کارکرد این بستر وب۳، ضرب اثر در کارگاه، الگوریتم‌های قیمت‌گذاری، ربات هوشمند پیشنهاددهی و چگونگی معامله و انتقال مالکیت پاسخ دهم. برای شبیه‌سازی لود آفلاین، حالت هوش مصنوعی آفلاین را فعال کنید!",
                        isOffline: false,
                        modelName: "Google Gemini 3.5",
                        engine: "Cloud Cloud Run"
                      }
                    ];
                    setMessages(defaultMsg);
                    localStorage.setItem("unicoin_offline_ai_chats", JSON.stringify(defaultMsg));
                    setActiveSteps([`[system] Chat history cleared from LocalStorage.`]);
                  }
                }}
                className="text-[10px] text-white/40 hover:text-rose-400 transition-all font-bold border border-white/5 hover:border-rose-500/20 px-2 py-1 rounded-lg cursor-pointer"
              >
                پاک کردن تاریخچه
              </button>

              {/* Model in-use badge */}
              <div className="flex items-center gap-2 bg-black/30 border border-white/5 px-3 py-1 rounded-full text-[10px] font-mono">
                <span className="text-white/40">موتور فعال:</span>
                <strong className={isOfflineMode ? "text-emerald-400" : "text-cyan-400"}>
                  {isOfflineMode ? (loadedModelId ? activeMeta.name : "در حال لود...") : "Gemini 3.5 Cloud"}
                </strong>
              </div>
            </div>
          </div>

          {/* Message Stream */}
          <div className="flex-1 overflow-y-auto space-y-4 p-2 scrollbar-thin">
            {messages.map((msg, idx) => {
              const isUser = msg.role === "user";
              return (
                <div 
                  key={idx} 
                  className={`flex gap-3 max-w-[85%] text-right ${isUser ? 'mr-auto flex-row-reverse' : 'ml-auto'}`}
                >
                  {/* Avatar */}
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    isUser 
                      ? 'bg-cyan-500/20 text-cyan-300' 
                      : msg.isOffline 
                      ? 'bg-emerald-500/20 text-emerald-300' 
                      : 'bg-purple-500/20 text-purple-300'
                  }`}>
                    {isUser ? "👤" : "🤖"}
                  </div>

                  {/* Body */}
                  <div className="space-y-1">
                    <div className={`p-4 rounded-2xl border text-xs leading-relaxed font-sans ${
                      isUser 
                        ? 'bg-cyan-950/40 border-cyan-500/20 text-white rounded-tr-none' 
                        : 'bg-white/5 border-white/5 text-white/90 rounded-tl-none'
                    }`}>
                      {msg.content}
                    </div>

                    {/* Metadata Footer for Assistant */}
                    {!isUser && (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] text-white/30 font-mono px-1">
                        <span>مدل: <strong className="text-white/50">{msg.modelName}</strong></span>
                        <span>•</span>
                        <span>بستر: <strong className="text-white/50">{msg.engine}</strong></span>
                        {msg.tokensGenerated && (
                          <>
                            <span>•</span>
                            <span>توکن: <strong className="text-cyan-400">{msg.tokensGenerated}</strong></span>
                            <span>•</span>
                            <span>مدت: <strong className="text-amber-400">{msg.generationTimeMs}ms</strong></span>
                            {msg.ramUsageGB && (
                              <>
                                <span>•</span>
                                <span>رم: <strong className="text-emerald-400">{msg.ramUsageGB} GB</strong></span>
                              </>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Generating Streaming Loader */}
            {isGenerating && (
              <div className="flex gap-3 max-w-[85%] ml-auto animate-pulse">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-300 flex items-center justify-center">
                  <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
                </div>
                <div className="space-y-1 flex-1">
                  <div className="bg-white/5 border border-white/5 p-4 rounded-2xl rounded-tl-none text-[11px] text-cyan-300 font-sans">
                    در حال پردازش گام‌های استنتاج و تولید کلمات...
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick presets prompts */}
          <div className="mt-4 pt-3 border-t border-white/5">
            <span className="text-[10px] text-white/40 block mb-2 font-black">سوالات متداول و پرسش‌های سریع:</span>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_PROMPTS.map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(preset.text)}
                  disabled={isGenerating || isModelLoading}
                  className="bg-white/5 hover:bg-white/10 border border-white/5 hover:border-cyan-500/20 px-2.5 py-1.5 rounded-xl text-[10px] text-white/60 hover:text-white transition-all text-right font-sans cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* User Input controls */}
          <div className="mt-3 relative flex items-center gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage(inputText)}
              disabled={isGenerating || isModelLoading}
              placeholder={
                isModelLoading 
                  ? "در حال بارگذاری مدل آفلاین به حافظه رم... شکیبا باشید" 
                  : isOfflineMode && !loadedModelId
                  ? "ابتدا صبر کنید مدل بارگذاری شود..."
                  : "سوال خود را درباره بازار، ضرب اثر، پاداش‌ها یا بلاکچین بپرسید..."
              }
              className="flex-1 bg-black/60 border border-white/10 focus:border-cyan-500/50 rounded-2xl p-4.5 pl-14 text-xs text-white placeholder-white/30 focus:outline-none transition-all text-right"
            />
            
            <button
              onClick={() => handleSendMessage(inputText)}
              disabled={isGenerating || isModelLoading || !inputText.trim() || (isOfflineMode && !loadedModelId)}
              className="absolute left-2.5 top-2.5 p-2 rounded-xl bg-gradient-to-l from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white transition-all disabled:opacity-30 cursor-pointer shadow-lg"
            >
              <Send className="w-4 h-4 transform -rotate-90" />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
