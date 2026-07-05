import React from "react";
import { NFTItem } from "../types";
import { ArrowLeftRight, Clock, Award, ShieldCheck } from "lucide-react";

interface ActivityProps {
  nft: NFTItem;
}

export default function Activity({ nft }: ActivityProps) {
  // Chronologically sorted list of previous owners and sale prices.
  // Standard sort is descending by timestamp to show the most recent transactions first.
  const history = [...(nft.transactionHistory || [])].sort((a, b) => {
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
  });

  return (
    <div className="bg-black/35 rounded-xl border border-white/10 p-3 space-y-2 mt-2 text-right animate-scaleIn" dir="rtl">
      <div className="flex items-center gap-1.5 justify-end pb-1.5 border-b border-white/5">
        <span className="text-[10px] font-bold text-cyan-300">سوابق زنجیره‌ای و فعالیت (Activity Log)</span>
        <ArrowLeftRight className="w-3.5 h-3.5 text-cyan-400" />
      </div>

      {/* Co-Signers & Splits if available */}
      {nft.coSigners && nft.coSigners.length > 0 && (
        <div className="bg-purple-950/20 border border-purple-500/20 p-2 rounded-lg text-[10px] space-y-1">
          <div className="flex items-center gap-1 justify-end text-purple-300 font-bold">
            <span>امضاکنندگان همکار اثر:</span>
            <ShieldCheck className="w-3 h-3 text-purple-400" />
          </div>
          <div className="flex flex-col gap-1 font-mono text-purple-200">
            {nft.coSigners.map((signer, i) => (
              <span key={i} className="truncate text-right" title={signer}>
                ✍️ {signer}
              </span>
            ))}
          </div>
          {nft.royaltySplit && (
            <div className="pt-1 text-white/50 text-[9px] border-t border-purple-500/10 flex justify-between">
              <span className="text-cyan-300 font-bold">{nft.royaltySplit}</span>
              <span>توزیع درآمد حق امتیاز:</span>
            </div>
          )}
        </div>
      )}

      {history.length === 0 ? (
        <p className="text-[10px] text-white/40 text-center font-sans py-1">هیچ تاریخچه معاملاتی روی این اثر ثبت نشده است.</p>
      ) : (
        <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
          {history.map((tx, idx) => (
            <div
              key={idx}
              className="flex flex-col gap-1 bg-[#0b0821]/40 hover:bg-[#0b0821]/80 border border-white/5 rounded-lg p-2 transition-all"
            >
              <div className="flex items-center justify-between text-[9px]">
                <span className="text-cyan-300 font-mono font-bold">
                  {tx.price > 0 ? `${tx.price} ETH` : "ضرب اولیه (Mint)"}
                </span>
                <span className="text-white/40 flex items-center gap-1 font-mono text-[8px]">
                  <Clock className="w-2.5 h-2.5" />
                  <span>{tx.timestamp}</span>
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1 text-[8px] text-white/50 font-mono leading-tight">
                <div className="text-right truncate" title={tx.from}>
                  از: {tx.from.startsWith("0x") ? tx.from.substring(0, 6) + "..." : tx.from}
                </div>
                <div className="text-left truncate" title={tx.to}>
                  به: {tx.to.startsWith("0x") ? tx.to.substring(0, 6) + "..." : tx.to}
                </div>
              </div>

              {tx.txHash && (
                <div className="text-[7px] text-white/20 font-mono text-left truncate pt-0.5 border-t border-white/5">
                  Tx: {tx.txHash}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
