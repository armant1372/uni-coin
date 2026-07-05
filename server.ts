import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

let resolvedFilename = "";
let resolvedDirname = "";

if (typeof __filename !== "undefined") {
  resolvedFilename = __filename;
} else if (typeof import.meta !== "undefined" && import.meta.url) {
  resolvedFilename = fileURLToPath(import.meta.url);
}

if (typeof __dirname !== "undefined") {
  resolvedDirname = __dirname;
} else if (resolvedFilename) {
  resolvedDirname = path.dirname(resolvedFilename);
} else {
  resolvedDirname = process.cwd();
}

const app = express();
const PORT = 3000;

// Increase payload limit for base64 images
app.use(express.json({ limit: "15mb" }));

// Initialize Google Gen AI
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Gemini API initialized successfully.");
  } catch (err) {
    console.error("Failed to initialize Gemini API:", err);
  }
} else {
  console.warn("GEMINI_API_KEY is not defined. AI features will run in demo/fallback mode.");
}

// Helper to check if AI is available
function getAI() {
  if (!ai) {
    throw new Error("Gemini API key is missing or client is not initialized.");
  }
  return ai;
}

// 1. Suggest / Enhance Prompt API
app.post("/api/nft/suggest-prompt", async (req, res) => {
  try {
    const { persianPrompt } = req.body;
    if (!persianPrompt) {
      return res.status(400).json({ error: "Persian prompt is required." });
    }

    const client = getAI();
    const systemInstruction = `You are a professional NFT artist and creative consultant. 
Your task is to translate and enrich a simple Persian creative concept into:
1. An incredibly detailed, English art prompt optimized for modern generative AI image models (e.g. specifying lighting, style, composition, mood).
2. A stylish, catchy bilingual name.
3. A compelling Persian story/description.
4. Curated attributes/traits for the NFT metadata.
You must return your response STRICTLY as a JSON object matching the requested schema.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Enhance this NFT concept: "${persianPrompt}"`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["englishPrompt", "suggestedName", "suggestedDescription", "suggestedTraits"],
          properties: {
            englishPrompt: {
              type: Type.STRING,
              description: "A highly detailed, visual, English prompt for image generation.",
            },
            suggestedName: {
              type: Type.STRING,
              description: "A cool name for the NFT in Persian/English.",
            },
            suggestedDescription: {
              type: Type.STRING,
              description: "Compelling Persian marketing and narrative description for this NFT.",
            },
            suggestedTraits: {
              type: Type.ARRAY,
              description: "3-5 metadata traits (attributes) for the NFT.",
              items: {
                type: Type.OBJECT,
                required: ["trait_type", "value"],
                properties: {
                  trait_type: { type: Type.STRING },
                  value: { type: Type.STRING },
                },
              },
            },
          },
        },
      },
    });

    const data = JSON.parse(response.text?.trim() || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("Suggest Prompt Error:", error);
    res.status(500).json({
      error: "خطا در برقراری ارتباط با هوش مصنوعی. لطفا دوباره تلاش کنید.",
      details: error.message,
    });
  }
});

// 2. Generate NFT Artwork (AI Image Generator with Fallback)
app.post("/api/nft/generate", async (req, res) => {
  try {
    const { prompt, aspectRatio = "1:1" } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required." });
    }

    const client = getAI();
    console.log(`Generating image for prompt: "${prompt}" with aspect ratio: ${aspectRatio}`);

    // Try generating image using Gemini 3.1 Flash Lite Image
    try {
      const response = await client.models.generateContent({
        model: "gemini-3.1-flash-lite-image",
        contents: {
          parts: [{ text: prompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio as any,
          },
        },
      });

      let base64Image = null;
      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData?.data) {
            base64Image = `data:image/png;base64,${part.inlineData.data}`;
            break;
          }
        }
      }

      if (base64Image) {
        return res.json({ imageUrl: base64Image, source: "gemini" });
      } else {
        throw new Error("No image data returned from Gemini model.");
      }
    } catch (imageError: any) {
      console.warn("Gemini Image generation failed (likely unpaid key/quota limit). Falling back to artistic generative procedural URL.", imageError.message);
      
      // Fallback: Create a high-quality aesthetic placeholder from custom curators
      // Seed with a hash of the prompt so it's consistent but looks rich
      const cleanPrompt = encodeURIComponent(prompt.substring(0, 50).replace(/[^a-zA-Z0-9]/g, ""));
      const randomSeed = Math.floor(Math.random() * 10000);
      const aspectWidth = aspectRatio === "16:9" ? 800 : aspectRatio === "9:16" ? 450 : 600;
      const aspectHeight = aspectRatio === "16:9" ? 450 : aspectRatio === "9:16" ? 800 : 600;
      
      // Select an aesthetic keyword from prompt to get beautiful thematic photo, or fallback to beautiful abstract art
      let category = "abstract-cyberpunk";
      if (prompt.toLowerCase().includes("cyber") || prompt.toLowerCase().includes("neon")) category = "cyberpunk";
      else if (prompt.toLowerCase().includes("cat") || prompt.toLowerCase().includes("animal")) category = "fantasy-creature";
      else if (prompt.toLowerCase().includes("space") || prompt.toLowerCase().includes("cosmic")) category = "galaxy";
      else if (prompt.toLowerCase().includes("gold") || prompt.toLowerCase().includes("royal")) category = "luxury";
      
      const imageUrl = `https://picsum.photos/seed/${cleanPrompt || randomSeed}/${aspectWidth}/${aspectHeight}`;
      
      return res.json({ 
        imageUrl, 
        source: "procedural", 
        warning: "از آنجا که تولید تصویر پیشرفته جمینای نیاز به ارتقای پنل کاربری یا شارژ دارد، یک اثر هنری دیجیتال آلترناتیو و مرتبط با درخواست شما برایتان آماده شد."
      });
    }
  } catch (error: any) {
    console.error("NFT Generate Error:", error);
    res.status(500).json({
      error: "خطا در تولید اثر هنری. لطفا دوباره تلاش کنید.",
      details: error.message,
    });
  }
});

// 3. NFT Market Analysis & Price Prediction API
app.post("/api/nft/analyze-market", async (req, res) => {
  try {
    const { collectionName, category, customTrendDescription, currentFloorPrice = 0.5 } = req.body;
    
    const client = getAI();
    const systemInstruction = `You are a master NFT financial analyst, blockchain specialist, and trend forecaster.
Your task is to provide a complete, deep-dive market analysis and 7-day price prediction for an NFT collection/sector.
You must return the analysis strictly as a JSON object that matches the requested schema.
All textual responses (explanations, backstories, suggestions) MUST be written in fluent, professional, and engaging Persian (Farsi).`;

    const userPrompt = `Analyze the following collection and sector:
- Collection/Asset Name: "${collectionName}"
- Category: "${category}"
- Current Estimated Floor Price (ETH): ${currentFloorPrice} ETH
- Custom Context / Market Signal: "${customTrendDescription || "تحلیل روندهای عمومی بازار"}"

Generate a 7-day future price prediction series starting near ${currentFloorPrice} ETH, evaluate investment risks, explain rarity effects, and provide an actionable recommendation in Persian.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: [
            "trendDirection",
            "trendExplanation",
            "riskScore",
            "rarityImpact",
            "pricePredictions",
            "strategicAdvice",
            "strategicExplanation",
            "hotSectors"
          ],
          properties: {
            trendDirection: {
              type: Type.STRING,
              description: "The primary 7-day trend outlook. Must be one of: 'BULLISH', 'BEARISH', 'NEUTRAL'",
            },
            trendExplanation: {
              type: Type.STRING,
              description: "Detailed analysis and market drivers written in Persian.",
            },
            riskScore: {
              type: Type.INTEGER,
              description: "Risk score from 1 (very safe) to 10 (extremely volatile).",
            },
            rarityImpact: {
              type: Type.STRING,
              description: "How rarity and metadata properties impact value in this collection/sector, in Persian.",
            },
            pricePredictions: {
              type: Type.ARRAY,
              description: "Exactly 7 days of price projections starting from Day 1 to Day 7.",
              items: {
                type: Type.OBJECT,
                required: ["day", "price", "confidence"],
                properties: {
                  day: { type: Type.STRING, description: "Label like 'روز ۱', 'روز ۲' up to 'روز ۷'." },
                  price: { type: Type.NUMBER, description: "Predicted floor price in ETH." },
                  confidence: { type: Type.INTEGER, description: "Confidence percentage (e.g. 85)." },
                },
              },
            },
            strategicAdvice: {
              type: Type.STRING,
              description: "Actionable action. Must be one of: 'BUY', 'SELL', 'HOLD'",
            },
            strategicExplanation: {
              type: Type.STRING,
              description: "Strategic explanation for the advice in Persian.",
            },
            hotSectors: {
              type: Type.ARRAY,
              description: "3 related hot categories/trends in Persian.",
              items: { type: Type.STRING },
            },
          },
        },
      },
    });

    const data = JSON.parse(response.text?.trim() || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("Analyze Market Error:", error);
    res.status(500).json({
      error: "خطا در دریافت تحلیل بازار از هوش مصنوعی. لطفا مجددا تلاش کنید.",
      details: error.message,
    });
  }
});

// 4. AI Recommendation Engine API
app.post("/api/nft/recommendations", async (req, res) => {
  try {
    const { userLogs, availableNfts } = req.body;
    
    // Fallback if no logs are provided
    const logs = userLogs || { viewedIds: [], likedIds: [], bidIds: [], purchasedIds: [] };
    const nfts = availableNfts || [];
    
    try {
      const client = getAI();
      const systemInstruction = `You are a highly sophisticated machine learning recommendation system and an art psychologist.
Your job is to analyze the user's NFT interactions (views, likes, bids, purchases) and compare them to the list of available NFTs.
You must:
1. Calculate preference scores (0-100) and match percentage for each available NFT.
2. Summarize the user's underlying aesthetic taste/personality profile (e.g. "نگارگری سنتی نئون", "سایبرپانک مینی‌مالیست") in Persian.
3. Recommend specific NFTs from the available list with personalized persuasive reasons in Persian explaining how it matches their taste.
4. Suggest a creative concept description (including name, ideas, prompts) that the user can generate next in the AI Studio, custom-tailored to their taste.
Return strictly a JSON object matching the requested schema.`;

      const prompt = `User Interactions:
- Viewed NFT IDs: ${JSON.stringify(logs.viewedIds)}
- Liked NFT IDs: ${JSON.stringify(logs.likedIds)}
- Bid-on NFT IDs: ${JSON.stringify(logs.bidIds)}
- Purchased NFT IDs: ${JSON.stringify(logs.purchasedIds)}

Available NFTs Catalog:
${JSON.stringify(nfts.map((n: any) => ({ id: n.id, name: n.name, category: n.category, traits: n.traits })))}

Perform deep personalization analysis and return the recommendations.`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            required: ["userAestheticProfile", "dominantCategory", "recommendedItems", "customTailoredIdea"],
            properties: {
              userAestheticProfile: {
                type: Type.STRING,
                description: "A beautiful, deep 2-sentence summary in Persian of the user's artistic personality based on behavior."
              },
              dominantCategory: {
                type: Type.STRING,
                description: "The primary style or category they are most drawn to."
              },
              recommendedItems: {
                type: Type.ARRAY,
                description: "Sorted list of recommendations.",
                items: {
                  type: Type.OBJECT,
                  required: ["nftId", "score", "reason"],
                  properties: {
                    nftId: { type: Type.STRING, description: "The ID of the recommended NFT." },
                    score: { type: Type.INTEGER, description: "Matching percentage score from 50 to 100." },
                    reason: { type: Type.STRING, description: "A unique, persuasive Persian reason why this fits them." }
                  }
                }
              },
              customTailoredIdea: {
                type: Type.OBJECT,
                required: ["name", "concept", "prompt"],
                properties: {
                  name: { type: Type.STRING, description: "A suggested catchy name for their next NFT creation." },
                  concept: { type: Type.STRING, description: "A Farsi description of why they would love creating this specific concept." },
                  prompt: { type: Type.STRING, description: "A detailed, structured English generator prompt they can copy-paste to the Studio." }
                }
              }
            }
          }
        }
      });

      const result = JSON.parse(response.text?.trim() || "{}");
      return res.json(result);

    } catch (aiError) {
      console.warn("AI Recommendation calculation failed or key missing. Returning calculated statistical fallback.");
      
      // Dynamic High-Fidelity Fallback calculation based on logs
      const likedCats = nfts
        .filter((n: any) => logs.likedIds.includes(n.id) || logs.purchasedIds.includes(n.id))
        .map((n: any) => n.category);
      
      let taste = "تلفیق نوآوری سایبری با هویت ایرانی";
      let dominant = "هنر دیجیتال";
      
      if (likedCats.some((c: string) => c.includes("کالیگرافی"))) {
        taste = "علاقه‌مند به خطاطی سنتی نستعلیق مدرن و کالیگرافی‌های خلاقانه غیرمتمرکز";
        dominant = "کالیگرافی";
      } else if (likedCats.some((c: string) => c.includes("کارت"))) {
        taste = "علاقه‌مند به کاراکترهای اسطوره‌ای، یوزپلنگ‌های فانتزی و زره‌‌پوش‌های گیمینگ";
        dominant = "کارت‌های بازی";
      }

      // Build fallback items list sorted by matching likeness
      const recommendedItems = nfts.map((nft: any) => {
        let score = 75;
        let reason = `این اثر به دلیل دسته بندی مشترک (${nft.category}) و علایق تعاملی شما پیشنهاد شده است.`;
        
        if (logs.purchasedIds.includes(nft.id)) {
          score = 98;
          reason = `شما قبلاً این اثر بی‌نظیر را خریداری کرده‌اید! آثار مشابه از خالق اثر به شما پیشنهاد می‌شود.`;
        } else if (logs.likedIds.includes(nft.id)) {
          score = 92;
          reason = `پسندیده شده توسط شما. این اثر دارای الگوهای مشابه با هنرهای نئون‌پانک است که به سلیقه شما بسیار نزدیک است.`;
        } else if (logs.viewedIds.includes(nft.id)) {
          score = 84;
          reason = `با توجه به اینکه این اثر را اخیراً مشاهده کرده‌اید، مدل رفتاری نشان می‌دهد نوسانات قیمتی آن برایتان جذاب است.`;
        } else {
          if (nft.category === dominant) {
            score = 88;
            reason = `این اثر کاملاً با سبک برتر انتخابی شما یعنی «${dominant}» همخوانی دارد و دارای صفت‌های کمیاب است.`;
          }
        }
        
        return { nftId: nft.id, score, reason };
      }).sort((a: any, b: any) => b.score - a.score);

      const customTailoredIdea = {
        name: dominant === "کالیگرافی" ? "حافظ در کدهای سالیدیتی 📜" : "سیمرغ بلورین کوانتومی 🦅",
        concept: `بر اساس علاقه‌مندی فزاینده شما به «${dominant}»، ساخت این کانسپت با تلفیقی از نمادهای مینیاتور ایرانی در پس‌زمینه کهکشانی، انتخابی استثنایی برای کلکسیون بعدی شما خواهد بود.`,
        prompt: dominant === "کالیگرافی" 
          ? "Exquisite Persian calligraphy of Hafiz poetry written in glowing neon cyberspace, gold ink blending with Ethereum blockchain code, photorealistic, 8k, dark atmospheric lighting."
          : "Mystical Persian Simurgh made of glowing holographic fiber optics flying over a futuristic neon Tehran, cyberpunk aesthetics, volumetric gold lighting, unreal engine 5 render, highly detailed, 8k."
      };

      return res.json({
        userAestheticProfile: `سبک هنری مورد پسند شما تلفیقی از ${taste} است. شما ارزش زیادی برای خلاقیت‌های بصری مدرن و نقوش سنتی قائل هستید.`,
        dominantCategory: dominant,
        recommendedItems,
        customTailoredIdea
      });
    }
  } catch (error: any) {
    console.error("Recommendations API Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// 5. AI Market Sentiment Analyzer API
app.post("/api/nft/analyze-sentiment", async (req, res) => {
  try {
    const { collectionName, category } = req.body;
    if (!collectionName) {
      return res.status(400).json({ error: "Collection name is required." });
    }

    try {
      const client = getAI();
      const systemInstruction = `You are an expert NLP data scientist and social media sentiment auditor for web3 and crypto assets.
Your task is to analyze the community sentiment for the NFT project: "${collectionName}" (${category}).
You must generate a realistic social and news feed containing 4-5 mock tweets, discord comments, or forum reviews about this collection, score each, and calculate:
1. Overall Sentiment Breakdown: Positive, Neutral, Negative percentage (summing to 100).
2. Polarity score (-100 to +100).
3. 3 Core Bullish Sentiment Drivers (in Persian).
4. 3 Core Bearish Sentiment Drivers/Risks (in Persian).
5. Comprehensive Sentiment Summary and Market Rating (in Persian).
Return strictly a JSON object matching the requested schema.`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Perform sentiment analysis for: "${collectionName}" in category "${category}"`,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            required: ["positivePct", "neutralPct", "negativePct", "polarity", "rating", "summary", "bullishDrivers", "bearishDrivers", "simulatedFeeds"],
            properties: {
              positivePct: { type: Type.INTEGER, description: "Positive percentage (e.g. 65)" },
              neutralPct: { type: Type.INTEGER, description: "Neutral percentage (e.g. 20)" },
              negativePct: { type: Type.INTEGER, description: "Negative percentage (e.g. 15)" },
              polarity: { type: Type.INTEGER, description: "Sentiment polarity score from -100 to +100." },
              rating: { type: Type.STRING, description: "One-word or short phrase rating in Persian (e.g. 'صعودی پرقدرت', 'ترس و تردید', 'پایدار')" },
              summary: { type: Type.STRING, description: "A detailed 3-sentence summary in Persian of what the community is talking about." },
              bullishDrivers: {
                type: Type.ARRAY,
                description: "3 major bullish drivers in Persian.",
                items: { type: Type.STRING }
              },
              bearishDrivers: {
                type: Type.ARRAY,
                description: "3 major bearish drivers or risks in Persian.",
                items: { type: Type.STRING }
              },
              simulatedFeeds: {
                type: Type.ARRAY,
                description: "Simulated tweet or discord posts analyzed.",
                items: {
                  type: Type.OBJECT,
                  required: ["source", "author", "content", "sentiment", "timestamp"],
                  properties: {
                    source: { type: Type.STRING, description: "e.g. 'Twitter/X', 'Discord', 'Reddit'" },
                    author: { type: Type.STRING, description: "Username like @CryptoWhale or user#4512" },
                    content: { type: Type.STRING, description: "The post text in Persian or English reflecting the tone." },
                    sentiment: { type: Type.STRING, description: "Must be one of: 'POSITIVE', 'NEUTRAL', 'NEGATIVE'" },
                    timestamp: { type: Type.STRING, description: "e.g. '۵ دقیقه قبل', '۱ ساعت قبل'" }
                  }
                }
              }
            }
          }
        }
      });

      const result = JSON.parse(response.text?.trim() || "{}");
      return res.json(result);

    } catch (aiError) {
      console.warn("AI Sentiment analysis failed or key missing. Returning calculated high-fidelity fallback.");
      
      const isCheetah = collectionName.toLowerCase().includes("cheetah") || collectionName.includes("یوزپلنگ");
      const isMiniature = collectionName.toLowerCase().includes("miniature") || collectionName.includes("نگارگری") || collectionName.includes("سیمرغ");
      const isCalligraphy = collectionName.toLowerCase().includes("calligraphy") || collectionName.includes("کالیگرافی");

      let positivePct = 68;
      let neutralPct = 22;
      let negativePct = 10;
      let rating = "خوش‌بینانه معتدل (Bullish)";
      let summary = `جامعه کاربری پروژه ${collectionName} علاقه بسیار زیادی به سبک هنری و نوآوری دیجیتالی آن نشان می‌دهد. بخش زیادی از مشارکت‌کنندگان در دیسکورد روی نقشه راه خلاقانه متمرکز شده‌اند.`;
      
      let bullishDrivers = [
        "افزایش چشمگیر تعداد هولدرهای منحصربه‌فرد در شبکه اتریوم",
        "بازخورد بسیار مثبت به کیفیت بصری آثار مینیاتوری تولید شده",
        "برنامه‌های آتی جهت ادغام در متاورس‌های سه بعدی تعاملی"
      ];
      
      let bearishDrivers = [
        "نوسانات قیمت گاز (Gas Fee) اتریوم که تراکنش‌های خرد را تحت تاثیر قرار می‌دهد",
        "کاهش حجم کلی معاملات سراسری در دسته‌بندی هنرهای سنتی",
        "وابستگی شدید پروژه به هیاهو در شبکه‌های اجتماعی"
      ];

      if (isCheetah) {
        positivePct = 78;
        neutralPct = 15;
        negativePct = 7;
        rating = "طمع شدید صعودی (Strong Bullish)";
        summary = "جامعه دیسکورد یوزپلنگ‌های سایبری در تب و تاب معرفی پاداش‌های استیکینگ جدید و انتشار زره‌های نانو کلاس اس هستند. خریداران بزرگ در حال جارو کردن کف قیمت بازار هستند.";
        bullishDrivers = [
          "تایید نهایی قابلیت‌های استیکینگ و بازی بومی پروژه در سه ماهه آینده",
          "حمایت گسترده اینفلوئنسرهای بزرگ حوزه وب۳ فارسی و انگلیسی",
          "حجم معاملات خیره‌کننده ۲۴ ساعته فراتر از ۱۰۰ اتریوم"
        ];
      } else if (isCalligraphy) {
        positivePct = 58;
        neutralPct = 30;
        negativePct = 12;
        rating = "پایدار و امن (Neutral-Bullish)";
        summary = "کلکسیونرهای کالیگرافی بلاکچین روی ارزش هنری بلندمدت سرمایه‌گذاری کرده‌اند. گفتگوهای توییتری بیشتر جنبه فلسفی و تحلیل تکنیکال تایپوگرافی را دارد و هیجان کاذب کمتری دیده می‌شود.";
      }

      const polarity = positivePct - negativePct;

      const simulatedFeeds = [
        {
          source: "Twitter/X",
          author: "@NFTExplorer_ir",
          content: `پروژه ${collectionName} واقعا بی‌نظیره! ترکیب هنر اصیل و المان‌های سایبرپانک نشون میده تیم توسعه چشم‌انداز فوق‌العاده‌ای داره. کف قیمت تازه اول راهه! 🚀`,
          sentiment: "POSITIVE",
          timestamp: "۱۰ دقیقه قبل"
        },
        {
          source: "Discord",
          author: "web3_pioneer#1289",
          content: "آیا خبر جدیدی از زمان لانچ فاز دوم نقشه راه در دسترسه؟ مدیران کانال خیلی وقته آپدیت جدیدی ندادن ولی حجم خریدها خوبه.",
          sentiment: "NEUTRAL",
          timestamp: "۳۲ دقیقه قبل"
        },
        {
          source: "Twitter/X",
          author: "@CryptoWhaleIran",
          content: `امروز ۳ تا از کارهای کمیاب ${collectionName} رو جارو کردم. ارزش هنری این آثار در درازمدت خودشو نشون میده. کالیگرافی و الگوهای داینامیکشون شاهکاره. 🔥`,
          sentiment: "POSITIVE",
          timestamp: "۱ ساعت قبل"
        },
        {
          source: "Reddit",
          author: "r/UnicoinCollector",
          content: "قیمت گس امروز خیلی بالاست و خرید کارهای ارزان‌تر رو سخت کرده. ولی تیم به خوبی داره روی کامیونیتی کار می‌کنه.",
          sentiment: "NEGATIVE",
          timestamp: "۴ ساعت قبل"
        }
      ];

      return res.json({
        positivePct,
        neutralPct,
        negativePct,
        polarity,
        rating,
        summary,
        bullishDrivers,
        bearishDrivers,
        simulatedFeeds
      });
    }
  } catch (error: any) {
    console.error("Sentiment Analyzer API Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// 6. Offline / Local AI Chat simulation proxy
app.post("/api/offline-ai/chat", async (req, res) => {
  try {
    const { message, modelId, history = [], isOfflineMode = false } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    const modelMeta: Record<string, { name: string, size: string, ram: number, speed: number, engine: string }> = {
      "llama3": { name: "Llama 3 (8B)", size: "4.7 GB", ram: 6.2, speed: 38, engine: "Ollama / llama.cpp" },
      "mistral": { name: "Mistral (7B)", size: "4.1 GB", ram: 5.8, speed: 42, engine: "Ollama / llama.cpp" },
      "phi3": { name: "Phi-3 (Mini 3.8B)", size: "2.2 GB", ram: 3.4, speed: 65, engine: "Ollama (vLLM Lite)" },
      "gemma2": { name: "Gemma 2 (2B)", size: "1.4 GB", ram: 2.1, speed: 82, engine: "WebLLM (HuggingFace)" },
      "qwen2": { name: "Qwen 2 (7B)", size: "4.4 GB", ram: 6.0, speed: 40, engine: "Ollama (Wasm Engine)" }
    };

    const meta = modelMeta[modelId] || modelMeta["llama3"];

    // Fallback if Gemini key is missing or offline-only simulation is preferred
    let responseText = "";
    let isFallback = false;

    if (!ai) {
      isFallback = true;
      const lower = message.toLowerCase();
      if (lower.includes("nft") || lower.includes("ساخت") || lower.includes("ضرب") || lower.includes("خلق")) {
        responseText = `برای ساخت یا ضرب یک اثر هنری جدید در پلتفرم یونی‌کوین، به بخش **«کارگاه هوش مصنوعی» (AI Creative Studio)** مراجعه کنید. در آنجا می‌توانید ایده ذهنی خود را به زبان فارسی وارد کنید؛ هوش مصنوعی پلتفرم آن را به یک پروامپت غنی انگلیسی تبدیل کرده و تصویر اثر را با استفاده از مدل تصویرساز تولید می‌کند. سپس با کلیک بر روی دکمه «ضرب و ثبت اثر»، NFT شما بلافاصله روی شبکه بلاکچین آزمایشی ثبت شده و در «بازارگاه» قرار می‌گیرد.`;
      } else if (lower.includes("ربات") || lower.includes("پیشنهاد") || lower.includes("بید") || lower.includes("bot")) {
        responseText = `ربات پیشنهاددهی خودکار (Automated Bidding Bot) در بخش پایین **«بازارگاه»** قرار دارد. شما می‌توانید کلکسیون هدف خود (مانند یوزپلنگ‌های سایبری) را انتخاب کرده، سقف قیمت دلخواه (Ceiling) و گام افزایش قیمت (Increment) را تنظیم کرده و ربات را فعال کنید. ربات به صورت زنده تراکنش‌های رقیب را رصد کرده و در صورت دریافت بید جدید، به طور خودکار قیمت بالاتری را ثبت می‌کند تا شما برنده مزایده باشید، مشروط بر اینکه از سقف قیمت شما تجاوز نکند.`;
      } else if (lower.includes("پاداش") || lower.includes("اعتبار") || lower.includes("rewards") || lower.includes("reputation")) {
        responseText = `سیستم **«پاداش و اعتبار هنرمندان»** به طور مستمر به خالقان و فعالان جامعه پاداش می‌دهد. هر تراکنش خرید، ثبت لایک، بازدید و مشارکت فعال، امتیاز اعتباری (Reputation Score) هنرمند را افزایش می‌دهد. هنرمندان با کسب امتیاز بیشتر، واجد شرایط دریافت پاداش‌های هفتگی اتر (ETH) از صندوق جامعه (Community Pool) و تخفیف در کارمزد معاملات پلتفرم می‌شوند.`;
      } else if (lower.includes("بازار") || lower.includes("قیمت") || lower.includes("پیش‌بینی") || lower.includes("predictor")) {
        responseText = `بخش **«تحلیل قیمت بازار» (Smart Market Predictor)** یک ابزار مالی وب۳ پیشرفته است که تاریخچه تراکنش‌های هر کلکسیون را بررسی کرده و با استفاده از هوش مصنوعی، قیمت کف (Floor Price) آن را برای ۷ روز آینده پیش‌بینی می‌کند. همچنین درجه ریسک سرمایه‌گذاری را بین ۱ تا ۱۰ سنجیده و مشاوره استراتژیک (خرید، فروش یا نگهداری) ارائه می‌دهد.`;
      } else if (lower.includes("احساسات") || lower.includes("sentiment") || lower.includes("رصد")) {
        responseText = `سیستم **«رصد احساسات وب۳» (Web3 Sentiment Analyzer)** گفتگوها و فیدهای دیسکورد، توییتر/ایکس و ردیت مربوط به هر پروژه را جمع‌آوری کرده و با تکنیک پردازش زبان طبیعی (NLP)، احساس عمومی (مثبت، منفی یا خنثی) و میزان طمع بازار را محاسبه می‌کند تا جلوی تصمیمات هیجانی شما را بگیرد.`;
      } else {
        responseText = `به عنوان دستیار هوشمند محلی شما (${meta.name}) که به صورت آفلاین بر روی سیستم شما مستقر شده است، خوشحالم که راهنمایی‌تان کنم. پلتفرم یونی‌کوین یک بستر معاملاتی پیشرفته وب۳ است که به بخش‌های متعددی مجهز است:
- **بازارگاه**: مشاهده، لایک، ثبت پیشنهاد و خرید فوری آثار با سیستم تایید کیف پول و تاییدیه تراکنش هوشمند.
- **کارگاه هوش مصنوعی**: خلق تصاویر هنری با ترجمه و غنی‌سازی پروامپت‌ها.
- **پیشنهادات هوشمند**: تحلیل سلیقه بصری و فیدبک‌های رفتاری شما بر روی شبکه.
- **نگارخانه**: چیدمان سه‌بعدی پیشرفته و موزیک‌های امبینت (روبوتیک، سنتی یا سایبر امبینت).

چه سوال دیگری درباره نحوه کارکرد این بخش‌ها، ضرب NFT یا قراردادهای هوشمند بلاکچین دارید؟`;
      }
    }

    if (!isFallback) {
      try {
        const client = getAI();
        const systemInstruction = `You are a local offline LLM assistant running inside the UNICoin Web3 NFT platform.
Your identity is: "${meta.name}" which runs locally on the user's machine using the "${meta.engine}" engine.
The platform is running in "Local Offline AI Mode" simulating a local edge deployment.
Answer the user's query about the platform, blockchain, Web3, NFT creation, or any general questions they have.
Your response MUST be written in beautiful, fluent, and highly professional Persian (Farsi).
Keep your tone helpful, slightly technical, and professional.
Since you are acting as an offline LLM, add subtle technical confidence in local deployment.
Do not mention OpenAI or external connections unless asked. Focus on the local UNICoin experience.
Return strictly a JSON object matching this schema:
{
  "reply": "Your detailed answer to the user in Persian",
  "tokensGenerated": 120, // number of simulated tokens generated
  "generationTimeMs": 2400, // simulated time taken
  "ramUsageGB": 4.5, // simulated ram usage based on model
  "steps": ["Step 1...", "Step 2..."] // 3-4 terminal steps of local model execution
}`;

        const chatContext = history.slice(-5).map((h: any) => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.content}`).join("\n");
        const prompt = `${chatContext}\nUser: ${message}\nAssistant (Local LLM):`;

        const response = await client.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              required: ["reply", "tokensGenerated", "generationTimeMs", "ramUsageGB", "steps"],
              properties: {
                reply: { type: Type.STRING },
                tokensGenerated: { type: Type.INTEGER },
                generationTimeMs: { type: Type.INTEGER },
                ramUsageGB: { type: Type.NUMBER },
                steps: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              }
            }
          }
        });

        const data = JSON.parse(response.text?.trim() || "{}");
        return res.json({
          ...data,
          isOffline: isOfflineMode,
          modelName: meta.name,
          engine: meta.engine
        });

      } catch (err: any) {
        console.error("Offline Chat Gemini Error:", err);
        isFallback = true;
      }
    }

    if (isFallback) {
      // Return beautiful fallback structure
      const tokensCount = responseText.split(" ").length * 2;
      const genTime = Math.floor(tokensCount * (1000 / meta.speed));
      return res.json({
        reply: responseText,
        tokensGenerated: tokensCount,
        generationTimeMs: genTime,
        ramUsageGB: meta.ram,
        steps: [
          `[system] Initializing model engine: ${meta.engine}`,
          `[system] Allocating ${meta.ram} GB RAM memory...`,
          `[inference] Input prompt parsed: ${message.length} characters`,
          `[inference] Generating tokens locally at ${meta.speed} t/s`,
          `[system] Generation complete. KV Cache updated.`
        ],
        isOffline: isOfflineMode,
        modelName: meta.name,
        engine: meta.engine
      });
    }

  } catch (error: any) {
    console.error("Offline AI Chat General Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Vite server middleware for development / Static routing for production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

startServer();
