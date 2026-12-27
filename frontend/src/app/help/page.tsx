import type { Metadata } from "next";
import HelpPageClient from "@/components/HelpPageClient";

export const metadata: Metadata = {
  title: "使い方・ヘルプ | IsoValue",
  description:
    "IsoValueの操作ガイド、物件選び・事業者シミュレーションの手順、指標の見方、よくある質問（FAQ）。",
};

export default function HelpPage() {
  return <HelpPageClient />;
}
