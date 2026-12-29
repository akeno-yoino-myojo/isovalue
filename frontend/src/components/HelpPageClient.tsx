"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  Bus,
  ChevronDown,
  Clock,
  Compass,
  Database,
  Download,
  ExternalLink,
  Footprints,
  Globe,
  HelpCircle,
  History,
  Home,
  Hourglass,
  Layers,
  MapPin,
  Monitor,
  Moon,
  Route,
  Search,
  Share2,
  Sigma,
  SlidersHorizontal,
  Smartphone,
  Sun,
  TrainFront,
  TrendingDown,
  Zap,
} from "lucide-react";
import { useLocale } from "@/lib/i18n";
import IsoValueLogo from "./IsoValueLogo";

interface SectionItem {
  id: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const SECTIONS: SectionItem[] = [
  { id: "quickstart", label: "クイックスタート", shortLabel: "開始手順", icon: Compass },
  { id: "buyer", label: "物件選びモード", shortLabel: "物件選び", icon: Home },
  { id: "planner", label: "事業者・計画者モード", shortLabel: "事業者試算", icon: Briefcase },
  { id: "map-analytics", label: "地図・タイムライン・グラフ", shortLabel: "地図・推移", icon: Layers },
  { id: "metrics", label: "指標・数理モデル・出典", shortLabel: "数理モデル", icon: Sigma },
  { id: "faq", label: "よくある質問（FAQ）", shortLabel: "FAQ", icon: HelpCircle },
  { id: "controls", label: "操作ヒント（PC / スマホ）", shortLabel: "操作一覧", icon: Monitor },
];

const SCENARIO_LINKS = [
  {
    title: "東京通勤 × 住宅地で割安探索",
    meta: "08:00発 / 45分以内 / 割安順",
    href: "/?mode=buyer&dest=tokyo&hour=8&lu=residential&tMax=45&sort=undervalued",
    icon: TrendingDown,
  },
  {
    title: "渋谷・新宿 2拠点の中間探索",
    meta: "08:00発 / 最大時間 / 安い順",
    href: "/?mode=buyer&dest=shibuya,shinjuku&mdMode=max&hour=8&lu=residential&tMax=45&sort=cheapest",
    icon: MapPin,
  },
  {
    title: "事業者モードで増発・バス試算",
    meta: "鉄道ダイヤ改正・新規バス路線",
    href: "/?mode=planner&dest=tokyo&hour=8",
    icon: Briefcase,
  },
];

const FAQ_ITEMS = [
  {
    q: "乗換案内アプリと所要時間が少し違うのはなぜですか？",
    a: "通常の乗換案内は「乗車時間＋特定の1本の時刻表」で計算しますが、IsoValueは「実質到達時間（T_eff）」を採用しています。駅までの徒歩時間（迂回率1.3倍・河川迂回補正あり）、運行頻度から算出する期待待ち時間（30 ÷ 本数/時）、乗換時の徒歩・待ち時間・心理ペナルティ（既定5分/回、ON/OFF可）を合算するため、本数の少ない路線ほど実際の体感に近く長めに表示されます。",
  },
  {
    q: "地図上に六角形メッシュが表示されない場所があるのはなぜですか？",
    a: "皇居・大規模公園（代々木公園や新宿御苑など）・羽田空港・横田基地・広い河川敷といった非居住域をマスキングしているためです。また、地価公示データの分布密度や対象エリア外（1都3県の主要圏外）も描画対象外になります。",
  },
  {
    q: "穴場スコア（割安率）がプラス・マイナスとはどういう意味ですか？",
    a: "全対象エリアの「実質到達時間（T_eff）」と「実地価の対数（ln Price）」から単回帰モデルで算出した「理論地価」を基準にしています。プラス（+）は「交通利便性の割に地価が安い（割安）」、マイナス（−）は「ブランド価値や商業集積等により交通利便性以上に高い（割高）」を意味します。",
  },
  {
    q: "物件総額や家賃の目安はどのように算出していますか？",
    a: "国土交通省「不動産情報ライブラリ」の実成約データ（2024Q3〜2026Q2）による最寄駅ごとの㎡単価（サンプル数3件以上の駅）を優先使用し、不足する駅は公示地価ベースの回帰推定式で補完しています。65㎡中古マンション総額や1R/2LDK月額家賃は参考目安としてご活用ください。",
  },
  {
    q: "新規バス路線シミュレーションの描き方は？",
    a: "「事業者」モードに切り替え、パネル内の「新規バス」タブで「新規バス路線を作成」をONにします。地図上を順番にクリックしてバス停（停留所）を配置し、最後に接続する既存駅付近をクリックまたは「路線を確定」を押すと、徒歩800m圏内のセルに対して実質到達時間の短縮幅と沿線資産価値インパクトが即時計算されます。",
  },
  {
    q: "スマホでの操作方法を教えてください。",
    a: "スマホ画面では下部ナビゲーションの4タブ（「地図」「探索 / 試算」「詳細」「グラフ」）で表示を切り替えます。「探索」タブで条件を設定してランキングのカードをタップすると、「詳細」シートが自動で開きます。凡例は地図左下の「凡例」ピルをタップすると開閉できます。",
  },
  {
    q: "現在の検索条件を他の人に共有したり、Excelで分析できますか？",
    a: "ヘッダー右上の「共有」ボタンをクリックすると、モード・目的地・出発時刻・地価/時間レンジ・用途区分・ソート順などを含んだURLがコピーされます。また、「探索」または「事業者」パネル内の「CSV」ボタンからExcelで文字化けしにくいUTF-8（BOM付き）形式でダウンロードできます。",
  },
];

export default function HelpPageClient() {
  const { t, locale, toggleLocale } = useLocale();
  const [isDark, setIsDark] = React.useState(false);
  const [openFaq, setOpenFaq] = React.useState<number | null>(0);
  const scrollContainerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const handleToggleTheme = React.useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      try {
        window.localStorage.setItem("udc-theme", next ? "dark" : "light");
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const scrollToSection = React.useCallback((id: string) => {
    const el = document.getElementById(id);
    const container = scrollContainerRef.current;
    if (!el || !container) return;
    const offset = window.innerWidth >= 1024 ? 66 : 104;
    const top =
      el.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop - offset;
    container.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }, []);

  return (
    <div
      ref={scrollContainerRef}
      className="custom-scroll h-[100dvh] w-full overflow-y-auto overflow-x-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]"
    >
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 flex h-[50px] items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 lg:px-5">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 rounded-sm transition-opacity hover:opacity-85"
          >
            <IsoValueLogo className="h-7 w-7 shrink-0" />
            <span className="whitespace-nowrap font-sans text-sm font-semibold tracking-tight text-[var(--text-primary)]">
              IsoValue
            </span>
          </Link>
          <span className="text-[var(--text-faint)]">/</span>
          <span className="truncate text-xs font-medium text-[var(--text-secondary)]">
            {t("使い方・ヘルプ", "Help & Guide")}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={locale === "ja" ? "Switch to English" : "日本語に切替"}
            title={locale === "ja" ? "Switch to English" : "日本語に切替"}
            className="flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 text-[11px] font-semibold tracking-tight text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
          >
            <Globe className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            <span>{locale === "ja" ? "EN" : "JA"}</span>
          </button>
          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={isDark ? t("ライトモードに切替", "Switch to Light Mode") : t("ダークモードに切替", "Switch to Dark Mode")}
            title={isDark ? t("ライトモードに切替", "Switch to Light Mode") : t("ダークモードに切替", "Switch to Dark Mode")}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
          >
            {isDark ? (
              <Sun className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>
          <Link
            href="/"
            className="flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded border border-[var(--accent)] bg-[var(--accent)] px-2.5 text-xs font-medium text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{t("アプリに戻る", "Back to App")}</span>
          </Link>
        </div>
      </header>

      {/* Mobile Sticky Section Jump Bar */}
      <nav
        aria-label="目次ナビゲーション"
        className="custom-scroll sticky top-[50px] z-20 flex gap-1.5 overflow-x-auto border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 lg:hidden"
      >
        {SECTIONS.map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => scrollToSection(s.id)}
              className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              <Icon className="h-3 w-3 text-[var(--accent)]" strokeWidth={1.75} />
              <span>{s.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Main 2-Column Layout */}
      <div className="mx-auto flex max-w-6xl gap-7 px-3.5 py-5 sm:px-5 lg:px-6 lg:py-8">
        {/* Desktop Sticky TOC */}
        <aside className="sticky top-[74px] hidden w-[220px] shrink-0 self-start lg:block">
          <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
            <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-faint)]">
              {t("目次", "Contents")}
            </div>
            <ul className="space-y-0.5">
              {SECTIONS.map((s) => {
                const Icon = s.icon;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(s.id)}
                      className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
                      <span className="truncate">{s.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-3 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
            <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-faint)]">
              プリセットで開く
            </div>
            <div className="space-y-1.5">
              {SCENARIO_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center justify-between gap-2 rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                >
                  <span className="truncate">{item.title}</span>
                  <ArrowRight className="h-3 w-3 shrink-0 text-[var(--text-faint)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" strokeWidth={1.75} />
                </Link>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Content Column */}
        <main className="min-w-0 flex-1 space-y-8 pb-12">
          {/* Hero Banner */}
          <section className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-6">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-[var(--accent)]">
              <span className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-0.5">
                操作ガイド・FAQ
              </span>
              <span className="text-[var(--text-muted)]">首都圏1都3県 / 124路線・1,501駅</span>
            </div>
            <h1 className="mt-2.5 text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              {t("IsoValue 使い方・ヘルプ", "IsoValue User Guide & Help")}
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              {t(
                "公共交通の「実質到達時間（T_eff）」と地価データを掛け合わせ、割安エリア探索とダイヤ改正・路線新設の経済効果試算を行うための操作リファレンスです。",
                "Operational reference for exploring undervalued neighborhoods and simulating transit frequency, speed, and feeder-bus economic impacts using effective travel time (T_eff) and open land-value data."
              )}
            </p>

            {/* 3 Quick Scenario Launchers */}
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {SCENARIO_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex flex-col justify-between rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3 transition-colors hover:border-[var(--accent)] hover:bg-[var(--bg-selected)]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <Icon className="h-4 w-4 shrink-0 text-[var(--accent)]" strokeWidth={1.75} />
                      <ArrowRight
                        className="h-3.5 w-3.5 shrink-0 text-[var(--text-faint)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
                        strokeWidth={1.75}
                      />
                    </div>
                    <div className="mt-2">
                      <div className="text-xs font-semibold text-[var(--text-primary)]">
                        {item.title}
                      </div>
                      <div className="mt-0.5 text-[11px] tabular-nums text-[var(--text-muted)]">
                        {item.meta}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Section 1: Quickstart */}
          <section id="quickstart" className="scroll-mt-24 space-y-3">
            <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-2">
              <Compass className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.75} />
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                1. クイックスタート（3ステップ）
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                <div className="font-mono text-[11px] font-bold tabular-nums text-[var(--accent)]">
                  STEP 01
                </div>
                <h3 className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                  目的地と出発時刻を選ぶ
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  上部ヘッダーの検索窓から主要駅・任意駅（1,501駅）を選択します。複数拠点は「+」ボタンで最大3駅まで追加でき、出発時刻は05:00〜23:00の間で調整できます。
                </p>
              </div>
              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                <div className="font-mono text-[11px] font-bold tabular-nums text-[var(--accent)]">
                  STEP 02
                </div>
                <h3 className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                  モードを選んで条件を調整
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  住む場所を探すなら「物件選び」、増発・速達化や新規バス路線の効果を試算するなら「事業者」に切り替えます。スライダーや沿線指定で即時に地図が更新されます。
                </p>
              </div>
              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                <div className="font-mono text-[11px] font-bold tabular-nums text-[var(--accent)]">
                  STEP 03
                </div>
                <h3 className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                  詳細・グラフで比較し共有
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  地図上のメッシュまたはTOP10カードを選ぶと、時間内訳・家賃目安・10年推移・物件検索リンクが表示されます。「共有」でURL発行、「CSV」で一覧出力が可能です。
                </p>
              </div>
            </div>
          </section>

          {/* Section 2: Buyer Mode */}
          <section id="buyer" className="scroll-mt-24 space-y-3">
            <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-2">
              <Home className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.75} />
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                2. 物件選びモード（一般ユーザー向け）
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                  <Search className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                  目的駅検索・複数目的地・出発時刻
                </h3>
                <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  <li className="flex gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
                    <span>
                      <strong>任意駅検索:</strong> 駅名・ひらがな入力で首都圏1,501駅から目的地を選べます。
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <UsersDot />
                    <span>
                      <strong>複数目的地（最大3駅）:</strong> 「+」で共働き先や学校などを追加し、「平均」または「最大（最長通勤）」で合成評価できます。
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
                    <span>
                      <strong>出発時刻（05:00〜23:00）:</strong> 時間帯別の運行頻度に応じて期待待ち時間と経路が再計算されます。
                    </span>
                  </li>
                </ul>
              </div>

              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                  条件レンジ絞り込み・並び替え
                </h3>
                <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  <li>
                    <strong>地価・時間の同時レンジ:</strong> デュアルスライダーまたは数値入力で最小〜最大を同時に指定できます。上限端（地価300万円/㎡・時間120分）は全範囲として扱われます。
                  </li>
                  <li>
                    <strong>用途区分・沿線フィルタ:</strong> 「すべて / 住宅地 / 商業地 / 工業・他」と全124路線からの絞り込みに対応。
                  </li>
                  <li>
                    <strong>3種の並び替え:</strong> 「近い順」「安い順」「割安順」を切り替えると、地図のハイライト配色とTOP10ランキングが連動します。
                  </li>
                </ul>
              </div>

              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                  <Building2 className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                  エリア詳細・物件検索連携
                </h3>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  エリアを選択すると、住所・最寄駅、電車＋待ちと徒歩の内訳バー、実地価と理論地価の比較、マンション総額・家賃目安（推計）、直近の実成約事例、2016〜2026年の地価推移を確認できます。
                </p>
                <p className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                  <ExternalLink className="h-3 w-3 shrink-0" strokeWidth={1.75} />
                  <span>「賃貸 / 中古マンション / 戸建・土地」別に SUUMO・at home・LIFULL HOME&apos;S へ直接遷移できます。</span>
                </p>
              </div>

              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                  <Share2 className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                  条件URL共有・CSVエクスポート
                </h3>
                <div className="space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  <p className="flex gap-2">
                    <Share2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
                    <span>ヘッダーの「共有」で、現在の条件をそのまま再現できるURLをクリップボードにコピーできます。</span>
                  </p>
                  <p className="flex gap-2">
                    <Download className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
                    <span>TOP10ヘッダーの「CSV」から、該当エリア一覧をUTF-8（BOM付き）形式で出力できます。</span>
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Section 3: Planner Mode */}
          <section id="planner" className="scroll-mt-24 space-y-3">
            <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-2">
              <Briefcase className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.75} />
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                3. 事業者・計画者モード（鉄道・不動産・自治体向け）
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                  <TrainFront className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                  増発・速達化シミュレーション
                </h3>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  対象路線を選び、運行本数（本/時・ヘッドウェイ）と表定速度（km/h）を変更します。該当路線を使う全H3エリアの実質到達時間変化（ΔT_eff）と理論地価上昇率・沿線資産価値インパクト（億円）がブラウザ上で即時再計算されます。
                </p>
              </div>

              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                  <Zap className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                  駅別介入（速達・アクセス・乗換改善）
                </h3>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  路線内の各駅に対して個別に時間短縮を設定できます。施策種別に応じて「急行停車・速達化効果」「駅アクセス改善効果」「乗換改善効果」が自動ラベル分けされ、周辺セルの地価上昇効果がランキングに反映されます。
                </p>
              </div>

              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                  <Bus className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                  新規フィーダーバス路線シミュレーター
                </h3>
                <ol className="list-inside list-decimal space-y-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  <li>「新規バス」タブで「新規バス路線を作成」をONにする。</li>
                  <li>地図上をクリックしてバス停とルートを順次描画する。</li>
                  <li>運行本数・表定速度・接続駅乗換時間を調整して確定する。</li>
                </ol>
                <p className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                  <Route className="h-3 w-3 shrink-0" strokeWidth={1.75} />
                  <span>各バス停の徒歩800m圏内で既存より到達時間が短縮されるセルのみ更新されます。</span>
                </p>
              </div>

              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                  <BarChart3 className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                  案A / 案B スナップショット比較
                </h3>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  異なるダイヤ改正案やバス路線案を「案A」「案B」として保存すると、対象セル数・平均短縮時間・推計資産価値インパクトの差分を並べて比較できます。シミュレーション結果のCSV出力も可能です。
                </p>
              </div>
            </div>
          </section>

          {/* Section 4: Map, Timeline & Analytics */}
          <section id="map-analytics" className="scroll-mt-24 space-y-3">
            <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-2">
              <Layers className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.75} />
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                4. 地図レイヤー・タイムライン・グラフ
              </h2>
            </div>

            <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
              <div className="divide-y divide-[var(--border-hairline)] text-xs">
                <div className="grid grid-cols-1 gap-1 p-3.5 sm:grid-cols-[180px_1fr] sm:gap-4">
                  <div className="font-semibold text-[var(--text-primary)]">
                    H3 マルチ解像度（LOD）
                  </div>
                  <div className="leading-relaxed text-[var(--text-secondary)]">
                    ズームレベルに応じて表示メッシュの細かさが自動で切り替わります（広域: Res 7 / 中域: Res 8 / 詳細: Res 9）。拡大すると同一駅周辺でも徒歩距離の違いが色と数値で確認できます。
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-1 p-3.5 sm:grid-cols-[180px_1fr] sm:gap-4">
                  <div className="font-semibold text-[var(--text-primary)]">
                    等時線・強調・路線・3D
                  </div>
                  <div className="leading-relaxed text-[var(--text-secondary)]">
                    地図右上のツールバーから「穴場 / 時間 / 地価」の色分け切替、等時線（15/30/45/60分）のON/OFF、等時線のみを強調するモード、鉄道路線網表示、3D立体表示を切り替えられます。
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-1 p-3.5 sm:grid-cols-[180px_1fr] sm:gap-4">
                  <div className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                    <History className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                    <span>タイムライン（2016〜2026）</span>
                  </div>
                  <div className="leading-relaxed text-[var(--text-secondary)]">
                    ヘッダーの「推移」ボタンで画面下部にタイムラインバーを表示します。再生/一時停止、速度切替（1x / 2x）、主要イベントマーカー、「基準年からの変化率（%）」表示に対応しています。
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-1 p-3.5 sm:grid-cols-[180px_1fr] sm:gap-4">
                  <div className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                    <BarChart3 className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                    <span>散布図・分布・推移グラフ</span>
                  </div>
                  <div className="leading-relaxed text-[var(--text-secondary)]">
                    PCでは下部ドロワー、スマホでは下部「グラフ」タブから、「到達時間×地価 散布図（回帰直線つき）」「地価帯ヒストグラム」「10年地価推移トレンド」を確認できます。
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Section 5: Metrics, Math Model & Data Sources */}
          <section id="metrics" className="scroll-mt-24 space-y-3">
            <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-2">
              <Sigma className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.75} />
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                5. 指標の見方・数理モデル・データ出典
              </h2>
            </div>

            <div className="space-y-3">
              {/* T_eff */}
              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                <h3 className="text-xs font-bold text-[var(--accent)]">
                  実質到達時間（T_eff）
                </h3>
                <div className="mt-2 overflow-x-auto rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2 font-mono text-[11px] text-[var(--text-primary)]">
                  T_eff = T_walk + T_wait + T_ride + T_transfer
                </div>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2.5 text-[11px]">
                    <div className="flex items-center gap-1 font-semibold text-[var(--text-primary)]">
                      <Footprints className="h-3 w-3 text-[var(--accent)]" strokeWidth={1.75} />
                      <span>T_walk（徒歩）</span>
                    </div>
                    <p className="mt-1 text-[var(--text-muted)]">直線距離 ÷ 80m/分 × 迂回率1.3（主要河川横断時は迂回補正）</p>
                  </div>
                  <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2.5 text-[11px]">
                    <div className="flex items-center gap-1 font-semibold text-[var(--text-primary)]">
                      <Hourglass className="h-3 w-3 text-[var(--accent)]" strokeWidth={1.75} />
                      <span>T_wait（期待待ち）</span>
                    </div>
                    <p className="mt-1 text-[var(--text-muted)]">30 ÷ 運行本数（本/時）。毎時6本なら平均5分待ち</p>
                  </div>
                  <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2.5 text-[11px]">
                    <div className="flex items-center gap-1 font-semibold text-[var(--text-primary)]">
                      <TrainFront className="h-3 w-3 text-[var(--accent)]" strokeWidth={1.75} />
                      <span>T_ride（乗車）</span>
                    </div>
                    <p className="mt-1 text-[var(--text-muted)]">N02 / GTFS 路線グラフ上の時間帯別・最短乗車時間</p>
                  </div>
                  <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2.5 text-[11px]">
                    <div className="flex items-center gap-1 font-semibold text-[var(--text-primary)]">
                      <ArrowLeftRight className="h-3 w-3 text-[var(--accent)]" strokeWidth={1.75} />
                      <span>T_transfer（乗換）</span>
                    </div>
                    <p className="mt-1 text-[var(--text-muted)]">乗換徒歩（4分）+ 期待待ち + 心理ペナルティ（既定5分/回）</p>
                  </div>
                </div>
              </div>

              {/* Regression & Planner formulas */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                  <h3 className="text-xs font-bold text-[var(--accent)]">
                    理論地価と穴場スコア（OLS残差分析）
                  </h3>
                  <div className="mt-2 overflow-x-auto rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2 font-mono text-[11px] text-[var(--text-primary)] space-y-1">
                    <div>ln(Price_i) = α + β · T_eff,i + ε_i</div>
                    <div>理論地価 = exp(α + β · T_eff,i)</div>
                    <div>穴場スコア(%) = (理論地価 − Price_i) ÷ 理論地価 × 100</div>
                  </div>
                  <p className="mt-2 text-[11px] leading-relaxed text-[var(--text-muted)]">
                    R²は回帰モデルの当てはまり度合い（1に近いほど交通利便性で地価をよく説明）、βは実質1分短縮ごとの地価感応度を示します。
                  </p>
                </div>

                <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                  <h3 className="text-xs font-bold text-[var(--accent)]">
                    事業者シミュレーション推計式
                  </h3>
                  <div className="mt-2 overflow-x-auto rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2 font-mono text-[11px] text-[var(--text-primary)] space-y-1">
                    <div>ΔT_wait = 30 / f_new − 30 / f_old</div>
                    <div>T_eff_bus = T_walk_bus + 30/f_bus + T_ride_bus + T_transfer + T_rail</div>
                    <div>理論地価上昇率 = exp(β · (T_eff,new − T_eff,old)) − 1</div>
                  </div>
                  <p className="mt-2 text-[11px] leading-relaxed text-[var(--text-muted)]">
                    沿線資産価値インパクト（億円）は H3 測地線面積 × 利用係数35% × 理論地価変化額の総和で試算しています。
                  </p>
                </div>
              </div>

              {/* Data Sources Table */}
              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                  <Database className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                  データ出典（登録不要オープンデータ）
                </h3>
                <div className="mt-2.5 overflow-x-auto">
                  <table className="w-full min-w-[460px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[var(--border-hairline)] text-[10px] font-semibold uppercase text-[var(--text-muted)]">
                        <th className="py-1.5 pr-3">データセット</th>
                        <th className="py-1.5 pr-3">提供元</th>
                        <th className="py-1.5">収録内容・規模</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)] text-[11px] tabular-nums text-[var(--text-secondary)]">
                      <tr>
                        <td className="py-2 pr-3 font-medium text-[var(--text-primary)]">地価公示（L01）</td>
                        <td className="py-2 pr-3">国土数値情報</td>
                        <td className="py-2">1都3県 2016〜2026年（46,948地点）</td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-3 font-medium text-[var(--text-primary)]">鉄道データ（N02-25）</td>
                        <td className="py-2 pr-3">国土数値情報</td>
                        <td className="py-2">首都圏 124路線・1,501駅</td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-3 font-medium text-[var(--text-primary)]">公開バス GTFS</td>
                        <td className="py-2 pr-3">GTFS-data.jp</td>
                        <td className="py-2">首都圏 12フィード（41路線・884停留所）</td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-3 font-medium text-[var(--text-primary)]">不動産取引価格情報</td>
                        <td className="py-2 pr-3">国土交通省 不動産情報ライブラリ</td>
                        <td className="py-2">2024Q3〜2026Q2（301,019件）</td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-3 font-medium text-[var(--text-primary)]">逆ジオコーディングAPI</td>
                        <td className="py-2 pr-3">国土地理院</td>
                        <td className="py-2">補間セル選択時の町丁目住所フォールバック</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>

          {/* Section 6: FAQ */}
          <section id="faq" className="scroll-mt-24 space-y-3">
            <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-2">
              <HelpCircle className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.75} />
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                6. よくある質問（FAQ）
              </h2>
            </div>

            <div className="divide-y divide-[var(--border-hairline)] rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] sm:text-[13px]"
                    >
                      <span>Q{idx + 1}. {item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform ${
                          isOpen ? "rotate-180 text-[var(--accent)]" : ""
                        }`}
                        strokeWidth={1.75}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Section 7: Controls (PC vs Mobile) */}
          <section id="controls" className="scroll-mt-24 space-y-3">
            <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-2">
              <Monitor className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.75} />
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                7. 操作ヒント（PC / スマホ）
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                  <Monitor className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                  PC（デスクトップ）
                </h3>
                <ul className="mt-2.5 divide-y divide-[var(--border-hairline)] text-xs text-[var(--text-secondary)]">
                  <li className="flex justify-between gap-2 py-1.5">
                    <span className="text-[var(--text-muted)]">地図移動 / 拡大</span>
                    <span className="font-medium text-[var(--text-primary)]">ドラッグ / ホイール</span>
                  </li>
                  <li className="flex justify-between gap-2 py-1.5">
                    <span className="text-[var(--text-muted)]">3D角度・回転</span>
                    <span className="font-medium text-[var(--text-primary)]">右ドラッグ（Ctrl+ドラッグ）</span>
                  </li>
                  <li className="flex justify-between gap-2 py-1.5">
                    <span className="text-[var(--text-muted)]">簡易データ確認</span>
                    <span className="font-medium text-[var(--text-primary)]">セルへホバー</span>
                  </li>
                  <li className="flex justify-between gap-2 py-1.5">
                    <span className="text-[var(--text-muted)]">詳細パネル表示</span>
                    <span className="font-medium text-[var(--text-primary)]">セルをクリック</span>
                  </li>
                  <li className="flex justify-between gap-2 py-1.5">
                    <span className="text-[var(--text-muted)]">散布図・推移グラフ</span>
                    <span className="font-medium text-[var(--text-primary)]">下部ドロワーを展開</span>
                  </li>
                </ul>
              </div>

              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                  <Smartphone className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                  スマホ（タッチ操作）
                </h3>
                <ul className="mt-2.5 divide-y divide-[var(--border-hairline)] text-xs text-[var(--text-secondary)]">
                  <li className="flex justify-between gap-2 py-1.5">
                    <span className="text-[var(--text-muted)]">地図移動 / 拡大</span>
                    <span className="font-medium text-[var(--text-primary)]">1本指ドラッグ / ピンチ</span>
                  </li>
                  <li className="flex justify-between gap-2 py-1.5">
                    <span className="text-[var(--text-muted)]">目的地・時刻設定</span>
                    <span className="font-medium text-[var(--text-primary)]">ヘッダー2段目</span>
                  </li>
                  <li className="flex justify-between gap-2 py-1.5">
                    <span className="text-[var(--text-muted)]">画面切替</span>
                    <span className="font-medium text-[var(--text-primary)]">下部4タブ（地図・探索・詳細・グラフ）</span>
                  </li>
                  <li className="flex justify-between gap-2 py-1.5">
                    <span className="text-[var(--text-muted)]">凡例の確認</span>
                    <span className="font-medium text-[var(--text-primary)]">左下「凡例」ピルをタップ</span>
                  </li>
                  <li className="flex justify-between gap-2 py-1.5">
                    <span className="text-[var(--text-muted)]">バス停の追加</span>
                    <span className="font-medium text-[var(--text-primary)]">地図画面上で順次タップ</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Footer CTA */}
          <footer className="flex flex-col items-start justify-between gap-3 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center">
            <div>
              <div className="text-xs font-semibold text-[var(--text-primary)]">
                マップに戻って探索・シミュレーションを始める
              </div>
              <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                ライト / ダークモードや検索条件はアプリ側と同期されます。
              </div>
            </div>
            <Link
              href="/"
              className="flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded border border-[var(--accent)] bg-[var(--accent)] px-3 text-xs font-medium text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>IsoValue を開く</span>
            </Link>
          </footer>
        </main>
      </div>
    </div>
  );
}

function UsersDot() {
  return (
    <span className="mt-1 flex h-3 w-3 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-subtle)]">
      <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
    </span>
  );
}
