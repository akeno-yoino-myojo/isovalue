"use client";

import React from "react";
import { Database, Layers, Sigma, X } from "lucide-react";

interface MethodologyModalProps {
  open: boolean;
  onClose: () => void;
  dataSourceMode: "static" | "api";
}

export default function MethodologyModal({
  open,
  onClose,
  dataSourceMode,
}: MethodologyModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "var(--modal-backdrop)" }}
    >
      <div className="flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded border border-[var(--border-strong)] bg-[var(--bg-surface)]">
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-3">
          <div className="flex items-center gap-2">
            <Sigma className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.75} />
            <h2 className="text-sm font-bold text-[var(--text-primary)]">数理モデル・データ出典</h2>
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

        <div className="custom-scroll flex-1 overflow-y-auto px-5 py-4 space-y-3 text-xs leading-relaxed text-[var(--text-secondary)]">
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
        </div>
      </div>
    </div>
  );
}
