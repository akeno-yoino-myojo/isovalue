"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Database,
  HelpCircle,
  Home,
  Layers,
  Sigma,
  X,
} from "lucide-react";
import { useLocale } from "@/lib/i18n";

interface MethodologyModalProps {
  open: boolean;
  onClose: () => void;
  dataSourceMode: "static" | "api";
  initialTab?: "guide" | "model";
}

export default function MethodologyModal({
  open,
  onClose,
  dataSourceMode,
  initialTab = "guide",
}: MethodologyModalProps) {
  const { t } = useLocale();
  const [tab, setTab] = React.useState<"guide" | "model">(initialTab);

  React.useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
      style={{ backgroundColor: "var(--modal-backdrop)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded border border-[var(--border-strong)] bg-[var(--bg-surface)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-2.5 sm:px-5 sm:py-3">
          <div className="flex items-center gap-2">
            {tab === "guide" ? (
              <HelpCircle className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.75} />
            ) : (
              <Sigma className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.75} />
            )}
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              {t("クイックヘルプ・仕様", "Quick Guide & Specifications")}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-sm p-1 text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
            aria-label="閉じる"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="grid grid-cols-2 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
          <button
            type="button"
            onClick={() => setTab("guide")}
            className={`flex items-center justify-center gap-1.5 border-b-2 px-3 py-2 text-xs font-semibold transition-colors ${
              tab === "guide"
                ? "border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--accent)]"
                : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{t("使い方ガイド", "Quick Guide")}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("model")}
            className={`flex items-center justify-center gap-1.5 border-b-2 px-3 py-2 text-xs font-semibold transition-colors ${
              tab === "model"
                ? "border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--accent)]"
                : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Sigma className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{t("数理モデル・出典", "Model & Sources")}</span>
          </button>
        </div>

        {/* Body */}
        <div className="custom-scroll flex-1 overflow-y-auto px-4 py-3.5 sm:px-5 sm:py-4 space-y-3 text-xs leading-relaxed text-[var(--text-secondary)]">
          {tab === "guide" ? (
            <>
              <section className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
                <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[var(--accent)]">
                  <Home className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>1. 物件選びモード（割安エリアを探す）</span>
                </h3>
                <ol className="list-inside list-decimal space-y-1 text-[11px] text-[var(--text-secondary)]">
                  <li>上部の検索窓から目的駅を選択（最大3駅まで追加可）し、出発時刻（05:00〜23:00）を指定。</li>
                  <li>地価・時間の範囲レンジ、用途区分、沿線で絞り込み、「近い順 / 安い順 / 割安順」でTOP10を確認。</li>
                  <li>地図上のメッシュまたはランキングをクリックすると、内訳・家賃目安・成約事例・物件検索リンクを表示。</li>
                </ol>
              </section>

              <section className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
                <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[var(--accent)]">
                  <Briefcase className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>2. 事業者・計画者モード（経済効果を試算する）</span>
                </h3>
                <ul className="list-inside list-disc space-y-1 text-[11px] text-[var(--text-secondary)]">
                  <li><strong>鉄道改善:</strong> 路線ごとの運行本数・表定速度・駅別介入を変更し、沿線資産価値への波及を試算。</li>
                  <li><strong>新規バス路線:</strong> 地図クリックでバス停とルートを描画し、鉄道空白地帯の短縮効果を確認。</li>
                  <li><strong>案A / 案B比較:</strong> 複数案のスナップショットを保存して差分比較・CSV出力が可能。</li>
                </ul>
              </section>

              <section className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
                <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[var(--accent)]">
                  <Layers className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>3. 地図・タイムライン・グラフのコツ</span>
                </h3>
                <ul className="list-inside list-disc space-y-1 text-[11px] text-[var(--text-secondary)]">
                  <li>拡大するとメッシュ解像度が Res 7 → 8 → 9 へ自動で細かくなり、徒歩距離差が明瞭になります。</li>
                  <li>ヘッダーの「推移」から2016〜2026年の変遷再生や変化率（%）表示を利用できます。</li>
                  <li>「共有」ボタンで現在の検索条件をURLコピーでき、そのまま他ユーザーへ展開できます。</li>
                </ul>
              </section>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Link
                  href="/help#faq"
                  onClick={onClose}
                  className="flex items-center justify-between rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                >
                  <span>よくある質問（FAQ）を見る</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
                </Link>
                <Link
                  href="/help#controls"
                  onClick={onClose}
                  className="flex items-center justify-between rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                >
                  <span>PC / スマホ操作一覧を見る</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
                </Link>
              </div>
            </>
          ) : (
            <>
              <section className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
                <h3 className="mb-1.5 text-xs font-bold text-[var(--accent)]">
                  1. 実質到達時間（T_eff）
                </h3>
                <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-[11px] text-[var(--text-primary)]">
                  T_eff = T_walk + T_wait + T_ride + T_transfer
                </div>
                <ul className="mt-2 list-inside list-disc space-y-0.5 text-[11px] text-[var(--text-muted)]">
                  <li>T_walk: 直線距離 ÷ 80m/分 × 迂回率 1.3</li>
                  <li>T_wait: 期待待ち時間 = 30 ÷ f（本/時）</li>
                  <li>T_ride: N02 / GTFS 路線拡張グラフ上の最短乗車時間</li>
                  <li>T_transfer: 乗換徒歩（4分）+ 期待待ち + 心理ペナルティ（既定5分/回）</li>
                </ul>
              </section>

              <section className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
                <h3 className="mb-1.5 text-xs font-bold text-[var(--accent)]">
                  2. 理論地価と穴場スコア（OLS残差分析）
                </h3>
                <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-[11px] text-[var(--text-primary)] space-y-0.5">
                  <div>ln(Price_i) = α + β · T_eff,i + ε_i</div>
                  <div>穴場スコア(%) = (exp(α + β · T_eff,i) − Price_i) ÷ 理論地価 × 100</div>
                </div>
              </section>

              <section className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
                <h3 className="mb-1.5 text-xs font-bold text-[var(--accent)]">
                  3. 事業者シミュレーション（鉄道・急行・新規バス）
                </h3>
                <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-[11px] text-[var(--text-primary)] space-y-0.5">
                  <div>ΔT_wait = 30 / f_new − 30 / f_old</div>
                  <div>T_eff_bus = T_walk_bus + 30/f_bus + T_ride_bus + T_transfer + T_rail_from_hub</div>
                  <div>理論地価上昇率 = exp(β · (T_eff,new − T_eff,old)) − 1</div>
                </div>
                <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">
                  沿線資産価値インパクト（億円）は H3 測地線面積 × 利用係数35% × 理論地価変化額の総和。
                </p>
              </section>

              <section className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5 space-y-1.5">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                  <Database className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                  4. データ出典（登録不要オープンデータ）
                </h3>
                <ul className="list-inside list-disc space-y-0.5 text-[11px] text-[var(--text-muted)]">
                  <li>国土数値情報 地価公示（L01）: 1都3県 2016〜2026年（46,948地点）</li>
                  <li>国土数値情報 鉄道データ（N02-25）: 首都圏124路線・1,501駅</li>
                  <li>GTFS-data.jp: 首都圏公開バスGTFS 12フィード（41路線・884停留所）</li>
                  <li>国土交通省 不動産情報ライブラリ: 取引価格情報（2024Q3〜2026Q2、301,019件）</li>
                </ul>
                <div className="flex items-center gap-1.5 pt-1 text-[10px] text-[var(--text-faint)]">
                  <Layers className="h-3 w-3" strokeWidth={1.75} />
                  <span>
                    取得層: {dataSourceMode === "api" ? "FastAPI" : "Static JSON (/data)"}（NEXT_PUBLIC_API_BASE_URL でAPI切替可能）
                  </span>
                </div>
              </section>
            </>
          )}
        </div>

        {/* Footer CTA */}
        <div className="flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-2.5 sm:px-5">
          <span className="hidden text-[11px] text-[var(--text-muted)] sm:inline">
            {t("操作手順・数理モデル・よくある質問の全文ページ", "Full guide, formulas, and FAQ")}
          </span>
          <Link
            href="/help"
            onClick={onClose}
            className="ml-auto flex h-8 items-center gap-1.5 whitespace-nowrap rounded border border-[var(--accent)] bg-[var(--accent)] px-3 text-xs font-medium text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            <span>{t("詳しい使い方・FAQページを開く", "Open Full Help & FAQ")}</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </div>
  );
}
