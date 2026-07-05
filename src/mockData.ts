import { NFTItem, MarketCollection } from "./types";

// Helper to generate some dummy chart data
const generateChartData = (basePrice: number, volatility: number) => {
  const points = [];
  let currentPrice = basePrice;
  const labels = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر"];
  for (let i = 0; i < 7; i++) {
    const change = (Math.random() - 0.48) * volatility;
    currentPrice = Math.max(0.05, Number((currentPrice + change).toFixed(3)));
    points.push({
      name: labels[i],
      price: currentPrice
    });
  }
  return points;
};

export const initialNFTs: NFTItem[] = [
  {
    id: "unicoin-nft-1",
    name: "مینیاتور سیمرغ سایبر",
    description: "تلفیقی هنرمندانه از مینیاتور اصیل ایرانی و سبک سایبرپانک. سیمرغ افسانه‌ای با بال‌های فیبر نوری و هولوگرافی بر فراز البرز دیجیتالی.",
    imageUrl: "https://picsum.photos/seed/simurgh/600/600",
    creator: "0xArtisana...72f1",
    owner: "0xCollector...99b0",
    price: 1.85,
    traits: [
      { trait_type: "پیش‌زمینه", value: "البرز نئونی" },
      { trait_type: "موضوع", value: "سیمرغ هولوگرافیک" },
      { trait_type: "سبک", value: "سایبر-نگارگری" },
      { trait_type: "کمیابی", value: "افسانه‌ای (Legendary)" }
    ],
    category: "هنر دیجیتال",
    likes: 124,
    isMinted: true,
    transactionHash: "0x7a8d5f...31c2",
    mintedAt: "2026-06-28 14:32",
    views: 1450,
    filterName: "persian",
    borderStyle: "gold",
    transactionHistory: [
      {
        from: "0xArtisana...72f1",
        to: "0xCollector...99b0",
        price: 1.85,
        timestamp: "2026-06-28 15:10",
        txHash: "0x7a8d5f...31c2"
      },
      {
        from: "بلاکچین (ضرابخانه)",
        to: "0xArtisana...72f1",
        price: 0,
        timestamp: "2026-06-28 14:32",
        txHash: "0xmint_001_simurgh"
      }
    ]
  },
  {
    id: "unicoin-nft-2",
    name: "فرش دستبافت هولوگرافیک",
    description: "نقوش اصیل اصفهان با تار و پودهای نوری و الگوهای داینامیک که با کدهای بلاکچین رندر می‌شوند. این اثر بیانگر هنر سنتی در دنیای متاورس است.",
    imageUrl: "https://picsum.photos/seed/carpet/600/600",
    creator: "0xKashanTech...12e4",
    owner: "0xTehranVault...44a1",
    price: 3.45,
    traits: [
      { trait_type: "طرح", value: "لچک ترنج هولوگرافیک" },
      { trait_type: "رنگ‌بندی", value: "بنفش سایبر و طلایی" },
      { trait_type: "تاروپود", value: "کدهای اتریوم" },
      { trait_type: "کمیابی", value: "کمیاب (Rare)" }
    ],
    category: "هنر دیجیتال",
    likes: 98,
    isMinted: true,
    transactionHash: "0x2e8f11...92a5",
    mintedAt: "2026-06-30 09:15",
    views: 890,
    filterName: "cyber",
    borderStyle: "cyber",
    transactionHistory: [
      {
        from: "0xKashanTech...12e4",
        to: "0xTehranVault...44a1",
        price: 3.45,
        timestamp: "2026-06-30 10:02",
        txHash: "0x2e8f11...92a5"
      },
      {
        from: "بلاکچین (ضرابخانه)",
        to: "0xKashanTech...12e4",
        price: 0,
        timestamp: "2026-06-30 09:15",
        txHash: "0xmint_002_carpet"
      }
    ]
  },
  {
    id: "unicoin-nft-3",
    name: "یوزپلنگ زره‌پوش خلیج",
    description: "یوزپلنگ اصیل ایرانی مجهز به زره بیومکانیکی از جنس پلاتین که از مرزهای دیجیتالی حراست می‌کند. نمادی از حیات وحش و تکنولوژی آینده.",
    imageUrl: "https://picsum.photos/seed/cheetah/600/600",
    creator: "0xBioForge...8831",
    owner: "0xBioForge...8831",
    price: 0.95,
    traits: [
      { trait_type: "موجود", value: "یوزپلنگ ایرانی" },
      { trait_type: "زره", value: "بیومکانیک نانو" },
      { trait_type: "چشم‌ها", value: "اسکنر لیزری سرخ" },
      { trait_type: "کمیابی", value: "حماسی (Epic)" }
    ],
    category: "کارت‌های بازی",
    likes: 72,
    isMinted: true,
    transactionHash: "0x9c3d4f...11f8",
    mintedAt: "2026-07-01 18:40",
    views: 412,
    filterName: "golden",
    borderStyle: "glass",
    transactionHistory: [
      {
        from: "بلاکچین (ضرابخانه)",
        to: "0xBioForge...8831",
        price: 0,
        timestamp: "2026-07-01 18:40",
        txHash: "0xmint_003_cheetah"
      }
    ]
  },
  {
    id: "unicoin-nft-4",
    name: "کالیگرافی هکتیویست",
    description: "خطاطی نستعلیق سنتی با متون فلسفی نوین در هم تنیده شده با سورس کدهای وب۳. یک بیانیه هنری قدرتمند از تلفیق تمدن شرقی و دنیای سایبرپانک.",
    imageUrl: "https://picsum.photos/seed/calligraphy/600/600",
    creator: "0xMirzaCode...5512",
    owner: "0xCollector...99b0",
    price: 1.2,
    traits: [
      { trait_type: "قلم", value: "نستعلیق سایبر" },
      { trait_type: "مفهوم", value: "آزادی غیرمتمرکز" },
      { trait_type: "جوهر", value: "نئون مایع" },
      { trait_type: "کمیابی", value: "کمیاب (Rare)" }
    ],
    category: "کالیگرافی",
    likes: 115,
    isMinted: true,
    transactionHash: "0x5d9b2c...77a3",
    mintedAt: "2026-06-25 11:10",
    views: 1100,
    filterName: "mono",
    borderStyle: "pixel",
    transactionHistory: [
      {
        from: "0xMirzaCode...5512",
        to: "0xCollector...99b0",
        price: 1.2,
        timestamp: "2026-06-25 12:44",
        txHash: "0x5d9b2c...77a3"
      },
      {
        from: "بلاکچین (ضرابخانه)",
        to: "0xMirzaCode...5512",
        price: 0,
        timestamp: "2026-06-25 11:10",
        txHash: "0xmint_004_calligraphy"
      }
    ]
  }
];

export const initialCollections: MarketCollection[] = [
  {
    id: "col-1",
    name: "یوزپلنگ‌های سایبری (Cyber Cheetahs)",
    category: "هنر دیجیتال / ژنراتیو",
    floorPrice: 0.85,
    volume24h: 124.5,
    change24h: 12.8,
    itemsCount: 5000,
    ownersCount: 2150,
    chartData: generateChartData(0.85, 0.12)
  },
  {
    id: "col-2",
    name: "نگارگری آینده (Future Miniatures)",
    category: "هنرهای تجسمی / کلاسیک سایبر",
    floorPrice: 2.1,
    volume24h: 89.2,
    change24h: -4.5,
    itemsCount: 1500,
    ownersCount: 890,
    chartData: generateChartData(2.1, 0.25)
  },
  {
    id: "col-3",
    name: "آواهای غیرمتمرکز (Decentralized Beats)",
    category: "موسیقی و ویدیو",
    floorPrice: 0.32,
    volume24h: 42.1,
    change24h: 24.3,
    itemsCount: 3000,
    ownersCount: 1420,
    chartData: generateChartData(0.32, 0.05)
  },
  {
    id: "col-4",
    name: "کالیگرافی بلاکچین (Blockchain Calligraphy)",
    category: "کالیگرافی و تایپوگرافی",
    floorPrice: 1.15,
    volume24h: 67.8,
    change24h: 5.2,
    itemsCount: 2200,
    ownersCount: 1100,
    chartData: generateChartData(1.15, 0.15)
  }
];
