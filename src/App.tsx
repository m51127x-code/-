import React, { useState, useRef, useMemo, ChangeEvent } from "react";
import {
  Download,
  Upload,
  Settings,
  Check,
  Layout,
  Monitor,
  Smartphone,
  Edit3,
  Eye,
  ArrowRight,
  Package,
  Layers,
  Sparkles,
  Save,
  FileCode,
  Box,
  ArrowDown,
  X,
  Plus,
  ChevronDown,
  Palette,
  Tag,
} from "lucide-react";

// --- Types & Interfaces ---

type AnswerOption = "yes" | "no";
type AppMethodOption = "1" | "2";

interface Answers {
  needNewCategory: AnswerOption;
  needNewSpec: AnswerOption;
  appInterface: AnswerOption;
  appMethod: AppMethodOption;
}

interface CustomLabels {
  needNewCategory: string;
  needNewSpec: string;
  appInterface: string;
}

interface StepConfig {
  path: string;
  action: string;
  desc: string;
  borderColor: string;
}

interface ConfigData {
  scenario: string;
  answers: Answers;
  customLabels: CustomLabels;
  customTag: string;
  stepConfigs: Record<string, StepConfig>;
  images: Record<string, string[]>;
  version?: string;
  timestamp?: string;
}

interface FlowStep extends StepConfig {
  id: string;
  icon: string;
}

// Extend Window interface for html2canvas
declare global {
  interface Window {
    html2canvas: any;
  }
}

// --- Main Component ---

const App: React.FC = () => {
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [scenario, setScenario] = useState<string>("new");
  const [customTag, setCustomTag] = useState<string>("");

  const [answers, setAnswers] = useState<Answers>({
    needNewCategory: "no",
    needNewSpec: "no",
    appInterface: "yes",
    appMethod: "1",
  });

  const [customLabels, setCustomLabels] = useState<CustomLabels>({
    needNewCategory: "是否建立新分類？",
    needNewSpec: "是否建立新規格？",
    appInterface: "是否需要 APP 接單？",
  });

  const COLOR_PALETTE = {
    DEFAULT: "#71717a",
    GRAY: "#8e93a1",
    GREEN: "#96d1c9",
    ORANGE: "#f6c483",
  } as const;

  const [stepConfigs, setStepConfigs] = useState<Record<string, StepConfig>>({
    cat: {
      path: "廠務模組 > 基本資料 > 〔品類資料管理〕",
      action: "建立子類別",
      desc: "於左側資料夾結構按右鍵執行『建立子類別』",
      borderColor: COLOR_PALETTE.DEFAULT,
    },
    spec: {
      path: "廠務模組 > 基本資料 > 〔規格單位管理〕",
      action: "新增規格單位",
      desc: "新增商品所需的特定規格與子單位",
      borderColor: COLOR_PALETTE.DEFAULT,
    },
    base: {
      path: "廠務模組 > 基本資料 > 〔品項資料管理〕",
      action: "建置品項基本檔",
      desc: "『品項設定』建置基本資料，並注意基本單位；『商品規格維護』確認基本單位換算、單位重與包裝型態",
      borderColor: COLOR_PALETTE.DEFAULT,
    },
    base_ext: {
      path: "廠務模組 > 基本資料 > 〔品項資料管理〕",
      action: "維護既有商品明細",
      desc: "進入現用品項進行規格維護與內容更新",
      borderColor: COLOR_PALETTE.DEFAULT,
    },
    item_spec: {
      path: "廠務模組 > 基本資料 > 〔品項資料管理〕",
      action: "商品規格維護",
      desc: "切換到『商品規格維護』新增規格；確認基本單位換算、單位重與包裝型態",
      borderColor: COLOR_PALETTE.DEFAULT,
    },
    app_cat: {
      path: "廠務模組 > 基本資料 > 〔產品分類管理〕",
      action: "建立子類別",
      desc: "確認APP顯示分類；若需要新增，請於左側資料夾結構按右鍵執行『建立子類別』",
      borderColor: COLOR_PALETTE.DEFAULT,
    },
    app_manual: {
      path: "廠務模組 > 基本資料 > 〔產品內容管理〕",
      action: "產品內容手動對應",
      desc: "進入『對應商品』分頁，手動新增新規格。",
      borderColor: COLOR_PALETTE.DEFAULT,
    },
    app_batch: {
      path: "廠務模組 > 基本資料 > 〔產品內容管理〕",
      action: "批次新增與維護產品內容",
      desc: "點選上方工具列『批次新增』；依照分類進行執行批次新增；點選新上架產品維護產品內容",
      borderColor: COLOR_PALETTE.DEFAULT,
    },
  });

  const [images, setImages] = useState<Record<string, string[]>>({});
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const flowContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const version = "v1.3.2";

  const renderIcon = (name: string, className: string = "") => {
    const props = { size: 24, className };
    switch (name) {
      case "Layout":
        return <Layout {...props} />;
      case "Settings":
        return <Settings {...props} />;
      case "Monitor":
        return <Monitor {...props} />;
      case "Smartphone":
        return <Smartphone {...props} />;
      case "Layers":
        return <Layers {...props} />;
      default:
        return <Package {...props} />;
    }
  };

  const flowSteps: FlowStep[] = useMemo(() => {
    const steps: FlowStep[] = [];
    if (scenario === "new" && answers.needNewCategory === "yes") {
      steps.push({ id: "cat", icon: "Layout", ...stepConfigs.cat });
    }
    if (answers.needNewSpec === "yes") {
      steps.push({ id: "spec", icon: "Settings", ...stepConfigs.spec });
    }
    if (scenario === "new") {
      steps.push({ id: "base", icon: "Monitor", ...stepConfigs.base });
    } else {
      steps.push({ id: "base_ext", icon: "Monitor", ...stepConfigs.base_ext });
    }
    steps.push({ id: "item_spec", icon: "Layers", ...stepConfigs.item_spec });

    if (
      scenario === "new" &&
      answers.needNewCategory === "yes" &&
      answers.appInterface === "yes"
    ) {
      steps.push({ id: "app_cat", icon: "Layout", ...stepConfigs.app_cat });
    }
    if (answers.appInterface === "yes") {
      const stepKey = answers.appMethod === "1" ? "app_manual" : "app_batch";
      steps.push({ id: stepKey, icon: "Smartphone", ...stepConfigs[stepKey] });
    }
    return steps;
  }, [scenario, answers, stepConfigs]);

  const downloadConfig = () => {
    const configData: ConfigData = {
      scenario,
      answers,
      customLabels,
      customTag,
      stepConfigs,
      images,
      version,
      timestamp: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(configData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `SOP-Config-${version}-${new Date().getTime()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importConfig = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const result = event.target?.result as string;
        const data: Partial<ConfigData> = JSON.parse(result);
        if (data.scenario) setScenario(data.scenario);
        if (data.answers) setAnswers(data.answers);
        if (data.customLabels) setCustomLabels(data.customLabels);
        if (data.customTag !== undefined) setCustomTag(data.customTag);
        if (data.stepConfigs) setStepConfigs(data.stepConfigs);
        if (data.images) setImages(data.images);
      } catch (err) {
        console.error("Config import failed", err);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const renderDescription = (text: string) => {
    if (!text) return null;
    const parts = text.split(/[；;]/).filter((p) => p.trim() !== "");
    return (
      <div className="space-y-4">
        {parts.map((part, i) => (
          <div key={i} className="relative pl-7 block min-h-[1.75rem]">
            <div className="absolute left-0 top-[0.65em] w-1.5 h-[18px] bg-[#009688] rounded-full opacity-80" />
            <span className="text-[#334155] font-medium text-[15.5px] tracking-tight leading-7 block">
              {part.trim()}
            </span>
          </div>
        ))}
      </div>
    );
  };

  const exportAsImage = async () => {
    setIsExporting(true);
    try {
      if (!window.html2canvas) {
        const script = document.createElement("script");
        script.src =
          "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
        document.head.appendChild(script);
        await new Promise((resolve) => (script.onload = resolve));
      }
      const originalElement = flowContainerRef.current;
      if (!originalElement) return;
      const canvas = await window.html2canvas(originalElement, {
        backgroundColor: "#ffffff",
        scale: 3,
        useCORS: true,
        logging: false,
        allowTaint: true,
        imageTimeout: 0,
        onclone: (clonedDoc: Document) => {
          const clonedRoot = clonedDoc.querySelector(
            '[data-report-root="true"]'
          ) as HTMLElement;
          if (clonedRoot) {
            clonedRoot.style.width = "1000px";
            clonedRoot.style.padding = "80px";
            clonedRoot.style.borderRadius = "0px";
            clonedRoot.style.boxShadow = "none";
            clonedRoot.style.background = "#ffffff";
          }
        },
      });
      const link = document.createElement("a");
      link.download = `SOP-Report-HighRes-${version}.png`;
      link.href = canvas.toDataURL("image/png", 1.0);
      link.click();
    } catch (e) {
      console.error("Export failed:", e);
    } finally {
      setIsExporting(false);
    }
  };

  const handleImageUpload = (id: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () =>
        setImages((prev) => ({
          ...prev,
          [id]: [...(prev[id] || []), reader.result as string],
        }));
      reader.readAsDataURL(file);
    }
    e.target.value = "";
  };

  const updateStepColor = (id: string, color: string) => {
    setStepConfigs((prev) => ({
      ...prev,
      [id]: { ...prev[id], borderColor: color },
    }));
  };

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700;900&display=swap"
        rel="stylesheet"
      />
      <div className="flex flex-col h-screen bg-[#f1f5f9] font-['PingFang_TC','Noto_Sans_TC',sans-serif] antialiased text-slate-800">
        <nav className="h-16 bg-[#33334d] flex items-center justify-between px-8 shrink-0 z-30 shadow-xl border-b border-white/5">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-gradient-to-tr from-[#8e93a1] to-[#96d1c9] rounded-xl flex items-center justify-center shadow-inner">
              <Box size={20} className="text-white" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-base text-white tracking-tight leading-none">
                  ProductFlow Master
                </h1>
                <span className="bg-[#f6c483] text-[#33334d] text-[9px] font-black px-1.5 py-0.5 rounded-md leading-none">
                  {version}
                </span>
              </div>
              <p className="text-[10px] text-[#96d1c9] font-black tracking-[0.2em] uppercase mt-1 opacity-80">
                Process SOP Assessment
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-white/5 p-1 rounded-xl mr-2 border border-white/10">
              <button
                onClick={downloadConfig}
                className="px-4 py-1.5 text-[11px] font-bold text-white/70 hover:text-white transition-all"
              >
                <Save size={14} className="inline mr-1.5 mb-0.5 opacity-70" />{" "}
                儲存配置
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-1.5 text-[11px] font-bold text-white/70 hover:text-white transition-all"
              >
                <FileCode
                  size={14}
                  className="inline mr-1.5 mb-0.5 opacity-70"
                />{" "}
                讀取配置
              </button>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept=".json"
                onChange={importConfig}
              />
            </div>
            <button
              onClick={() => setIsAdmin(!isAdmin)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-bold transition-all border ${
                isAdmin
                  ? "bg-[#009688] text-white border-transparent"
                  : "bg-white/10 text-white border-white/20 hover:bg-white/20"
              }`}
            >
              {isAdmin ? <Eye size={14} /> : <Edit3 size={14} />}{" "}
              {isAdmin ? "預覽報表" : "編輯內容"}
            </button>
            {!isAdmin && (
              <button
                onClick={exportAsImage}
                disabled={isExporting}
                className="bg-white text-[#33334d] px-6 py-2 rounded-xl text-[11px] font-black hover:bg-[#96d1c9] transition-all shadow-xl disabled:opacity-50"
              >
                {isExporting ? "處理中..." : "匯出清晰圖檔"}
              </button>
            )}
          </div>
        </nav>
        <div className="flex flex-1 overflow-hidden">
          <aside className="w-80 bg-white border-r border-slate-200 overflow-y-auto p-8 space-y-10 z-20 shadow-sm">
            <section>
              <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.25em] mb-6">
                情境路徑
              </h3>
              <div className="space-y-4">
                <ScenarioCard
                  active={scenario === "new"}
                  onClick={() => setScenario("new")}
                  title="全新商品建置"
                  activeColor="bg-[#33334d]"
                />
                <ScenarioCard
                  active={scenario === "spec"}
                  onClick={() => setScenario("spec")}
                  title="既有規格擴充"
                  activeColor="bg-[#33334d]"
                />
              </div>
            </section>
            <section className="space-y-8">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-1 h-3 bg-[#f6c483] rounded-full"></div>
                <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.25em]">
                  需求配置
                </h3>
              </div>
              <SidebarAction
                isAdmin={isAdmin}
                label={customLabels.needNewCategory}
                onLabelChange={(v) =>
                  setCustomLabels((p) => ({ ...p, needNewCategory: v }))
                }
                value={answers.needNewCategory}
                onChange={(v) =>
                  setAnswers((p) => ({
                    ...p,
                    needNewCategory: v as AnswerOption,
                  }))
                }
                visible={scenario === "new"}
                activeColor="bg-[#33334d]"
              />
              <SidebarAction
                isAdmin={isAdmin}
                label={customLabels.needNewSpec}
                onLabelChange={(v) =>
                  setCustomLabels((p) => ({ ...p, needNewSpec: v }))
                }
                value={answers.needNewSpec}
                onChange={(v) =>
                  setAnswers((p) => ({ ...p, needNewSpec: v as AnswerOption }))
                }
                activeColor="bg-[#33334d]"
              />
              <SidebarAction
                isAdmin={isAdmin}
                label={customLabels.appInterface}
                onLabelChange={(v) =>
                  setCustomLabels((p) => ({ ...p, appInterface: v }))
                }
                value={answers.appInterface}
                onChange={(v) =>
                  setAnswers((p) => ({ ...p, appInterface: v as AnswerOption }))
                }
                activeColor="bg-[#33334d]"
              />
              {answers.appInterface === "yes" && (
                <div className="pt-6 border-t border-slate-100 space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="w-1 h-3 bg-[#009688] rounded-full"></div>
                    <p className="text-[11px] font-black text-[#009688] tracking-widest uppercase">
                      APP 上架方式
                    </p>
                  </div>
                  <div className="flex flex-col gap-2.5">
                    <SmallToggle
                      active={answers.appMethod === "1"}
                      onClick={() =>
                        setAnswers((p) => ({ ...p, appMethod: "1" }))
                      }
                      label="手動對應"
                      activeColor="bg-[#33334d]"
                    />
                    <SmallToggle
                      active={answers.appMethod === "2"}
                      onClick={() =>
                        setAnswers((p) => ({ ...p, appMethod: "2" }))
                      }
                      label="批次上架"
                      activeColor="bg-[#33334d]"
                    />
                  </div>
                </div>
              )}
            </section>
          </aside>
          <main className="flex-1 overflow-y-auto p-12 bg-[#f8fafc] relative">
            <div
              className="max-w-4xl mx-auto space-y-10 bg-white rounded-[2.8rem] shadow-[0_20px_60px_-15px_rgba(51,51,77,0.08)] p-16 border border-slate-50 relative z-10"
              ref={flowContainerRef}
              data-report-root="true"
            >
              <div className="text-center space-y-5 mb-14 relative">
                <div className="inline-flex items-center gap-2 px-6 py-1.5 bg-slate-50 rounded-full text-slate-400 text-[10px] font-bold uppercase tracking-[0.4em] border border-slate-100">
                  <Sparkles size={12} className="text-[#96d1c9]" /> SOP
                  Assessment Report
                </div>
                <h2 className="text-[44px] font-black text-[#33334d] tracking-tighter leading-tight">
                  {scenario === "new"
                    ? "全新商品建置作業流程"
                    : "既有品項規格擴充流程"}
                </h2>
                <div className="flex flex-col items-center gap-4 mt-6">
                  <div className="flex justify-center gap-2">
                    <div className="w-14 h-2.5 bg-[#8e93a1] rounded-full"></div>
                    <div className="w-14 h-2.5 bg-[#96d1c9] rounded-full"></div>
                    <div className="w-14 h-2.5 bg-[#f6c483] rounded-full"></div>
                  </div>
                  <div className="flex flex-col items-center min-h-[32px]">
                    {isAdmin ? (
                      <div className="flex items-center gap-1.5 border-b border-slate-200 px-1 transition-all hover:border-[#96d1c9]">
                        <Tag
                          size={12}
                          className="text-slate-300 translate-y-[2px]"
                        />
                        <input
                          placeholder="輸入標籤內容..."
                          className="bg-transparent text-[13px] font-bold text-slate-700 outline-none w-36 text-center placeholder:text-slate-200 placeholder:font-normal"
                          value={customTag}
                          onChange={(e) => setCustomTag(e.target.value)}
                        />
                      </div>
                    ) : (
                      customTag && (
                        <div className="flex items-center gap-1.5 animate-in fade-in slide-in-from-bottom-2">
                          <Tag
                            size={11}
                            className="text-[#96d1c9] translate-y-[2px]"
                          />
                          <span className="text-[13px] font-black text-slate-500 tracking-wider">
                            {customTag}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
              <div className="space-y-0 relative">
                {flowSteps.map((step, idx) => {
                  const stepImages = images[step.id] || [];
                  const showImageSection = isAdmin || stepImages.length > 0;
                  const currentBorderColor =
                    step.borderColor || COLOR_PALETTE.DEFAULT;
                  return (
                    <React.Fragment key={`${step.id}-${idx}`}>
                      <div
                        className="step-container relative bg-white border rounded-[2.5rem] overflow-hidden flex flex-col shadow-[0_10px_40px_-10px_rgba(0,0,0,0.12)] transition-all duration-300"
                        style={{ borderColor: currentBorderColor }}
                      >
                        <div
                          className={`p-10 ${
                            showImageSection ? "pb-2" : "pb-10"
                          } space-y-7`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-start gap-8 w-full">
                              <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border border-slate-100 bg-[#f8fafc] text-slate-400">
                                {renderIcon(
                                  step.icon,
                                  "stroke-[2.5px] w-7 h-7"
                                )}
                              </div>
                              <div className="min-w-0 pt-0.5 flex-1 space-y-2">
                                <div className="mb-3">
                                  {isAdmin ? (
                                    <div className="flex items-center gap-2 group/path relative">
                                      <div className="relative inline-block w-full">
                                        <div className="absolute top-0 left-0 w-full h-[1.2em] bg-slate-200/50 -z-0 pointer-events-none" />
                                        <input
                                          className="relative z-10 w-full text-[13.5px] font-bold text-slate-600 uppercase tracking-[0.12em] bg-transparent px-1 py-0 rounded outline-none leading-none"
                                          style={{
                                            fontFamily:
                                              "'PingFang TC', 'Heiti TC', 'Microsoft JhengHei', sans-serif",
                                          }}
                                          value={step.path}
                                          onChange={(e) =>
                                            setStepConfigs((p) => ({
                                              ...p,
                                              [step.id]: {
                                                ...p[step.id],
                                                path: e.target.value,
                                              },
                                            }))
                                          }
                                        />
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="relative inline-block group h-fit">
                                      <div className="absolute top-0 left-0 w-full h-[1.2em] bg-slate-200/50 -z-0" />
                                      <p
                                        className="relative z-10 text-[13.5px] font-bold text-slate-600 uppercase tracking-[0.05em] leading-none px-1"
                                        style={{
                                          fontFamily:
                                            "'PingFang TC', 'Heiti TC', 'Microsoft JhengHei', sans-serif",
                                        }}
                                      >
                                        {step.path}
                                      </p>
                                    </div>
                                  )}
                                </div>
                                {isAdmin ? (
                                  <input
                                    className="w-full text-xl font-black text-[#33334d] bg-slate-50 px-4 py-2 rounded-xl border border-slate-200 outline-none"
                                    value={step.action}
                                    onChange={(e) =>
                                      setStepConfigs((p) => ({
                                        ...p,
                                        [step.id]: {
                                          ...p[step.id],
                                          action: e.target.value,
                                        },
                                      }))
                                    }
                                  />
                                ) : (
                                  <h4 className="text-[26px] font-black text-[#33334d] tracking-tight leading-tight">
                                    {step.action}
                                  </h4>
                                )}
                              </div>
                            </div>
                            <div className="bg-[#33334d] text-white rounded-[12px] px-6 py-2.5 text-[10px] font-black tracking-[0.25em] uppercase shrink-0 ml-4 inline-flex items-center justify-center min-w-[90px] shadow-lg">
                              STEP {idx + 1}
                            </div>
                          </div>
                          <div className="pl-[88px] pr-6">
                            {isAdmin ? (
                              <textarea
                                className="w-full text-[15px] text-slate-600 bg-slate-50 p-5 rounded-2xl h-28 font-medium border border-slate-200 resize-none outline-none"
                                value={step.desc}
                                onChange={(e) =>
                                  setStepConfigs((p) => ({
                                    ...p,
                                    [step.id]: {
                                      ...p[step.id],
                                      desc: e.target.value,
                                    },
                                  }))
                                }
                              />
                            ) : (
                              renderDescription(step.desc)
                            )}
                          </div>
                        </div>
                        {showImageSection && (
                          <div className="px-10 pb-10 space-y-12 mt-6">
                            {stepImages.map((imgSrc, imgIdx) => (
                              <div
                                key={imgIdx}
                                className="space-y-0 group/img relative"
                              >
                                <div className="flex">
                                  <div className="bg-[#009688] text-white px-6 py-2 rounded-t-xl inline-flex items-center justify-center text-[10px] font-black tracking-[0.2em] uppercase shadow-sm">
                                    SCREENSHOT{" "}
                                    {stepImages.length > 1 ? imgIdx + 1 : ""}
                                  </div>
                                </div>
                                <div
                                  className="relative rounded-2xl rounded-tl-none overflow-hidden border bg-[#f8fafc] p-1.5 shadow-xl transition-all"
                                  style={{
                                    borderColor: `${currentBorderColor}80`,
                                    imageRendering: "crisp-edges",
                                  }}
                                >
                                  <img
                                    src={imgSrc}
                                    className="w-full h-auto object-contain block rounded-xl shadow-inner"
                                    alt="系統截圖"
                                  />
                                  {isAdmin && (
                                    <button
                                      onClick={() =>
                                        setImages((prev) => {
                                          const currentList = [
                                            ...(prev[step.id] || []),
                                          ];
                                          currentList.splice(imgIdx, 1);
                                          return {
                                            ...prev,
                                            [step.id]: currentList,
                                          };
                                        })
                                      }
                                      className="absolute top-6 right-6 w-10 h-10 bg-[#33334d]/90 text-white rounded-xl flex items-center justify-center hover:bg-red-500 transition-all shadow-lg"
                                    >
                                      <X size={18} />
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                            {isAdmin && (
                              <label className="block w-full cursor-pointer bg-slate-50 border-2 border-dashed border-slate-300 hover:border-[#009688] hover:bg-white rounded-3xl transition-all group/upload mb-4">
                                <div className="flex flex-col items-center justify-center py-14 text-slate-400 group-hover/upload:text-[#009688]">
                                  <div className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center shadow-sm mb-4">
                                    <Plus size={24} />
                                  </div>
                                  <span className="text-[11px] font-black uppercase tracking-[0.3em]">
                                    上傳系統操作截圖
                                  </span>
                                </div>
                                <input
                                  type="file"
                                  className="hidden"
                                  accept="image/*"
                                  onChange={(e) =>
                                    handleImageUpload(step.id, e)
                                  }
                                />
                              </label>
                            )}
                          </div>
                        )}
                        {isAdmin && (
                          <div className="bg-slate-50/80 border-t border-slate-200 px-10 py-4 flex items-center gap-5 justify-between">
                            <div className="flex items-center gap-3">
                              <Palette size={14} className="text-slate-400" />
                              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                Border Color
                              </span>
                            </div>
                            <div className="flex gap-3">
                              {[
                                {
                                  key: "DEFAULT",
                                  color: COLOR_PALETTE.DEFAULT,
                                },
                                { key: "GRAY", color: COLOR_PALETTE.GRAY },
                                { key: "GREEN", color: COLOR_PALETTE.GREEN },
                                { key: "ORANGE", color: COLOR_PALETTE.ORANGE },
                              ].map((item) => (
                                <button
                                  key={item.key}
                                  onClick={() =>
                                    updateStepColor(step.id, item.color)
                                  }
                                  className={`w-7 h-7 rounded-full border-2 transition-all ${
                                    currentBorderColor === item.color
                                      ? "scale-125 shadow-md border-white"
                                      : "border-transparent hover:scale-110 opacity-60 hover:opacity-100"
                                  }`}
                                  style={{ backgroundColor: item.color }}
                                  title={item.key}
                                />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      {idx < flowSteps.length - 1 && (
                        <div className="flex justify-center py-6">
                          <div className="relative flex flex-col items-center">
                            <div className="w-[1.5px] h-8 bg-slate-200 rounded-full"></div>
                            <div
                              className="w-11 h-11 rounded-full bg-white border flex items-center justify-center shadow-md relative z-10 my-1"
                              style={{ borderColor: currentBorderColor }}
                            >
                              <ArrowDown
                                size={20}
                                className="text-[#33334d] stroke-[2.5px]"
                              />
                            </div>
                            <div className="w-[1.5px] h-8 bg-slate-200 rounded-full"></div>
                          </div>
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
              <div className="pt-24 pb-4 text-center border-t border-slate-50">
                <div className="flex flex-col items-center gap-2 opacity-40">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#f6c483]"></div>
                    <p className="text-[10px] font-black text-slate-500 tracking-[0.3em] uppercase">
                      {version} MASTER DOCUMENT
                    </p>
                    <div className="w-1.5 h-1.5 rounded-full bg-[#009688]"></div>
                  </div>
                  <p className="text-[9px] font-bold text-slate-400 tracking-widest uppercase">
                    Released 202603 • System SOP Assessment Tool
                  </p>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </>
  );
};

// --- Sub-Components ---

interface ScenarioCardProps {
  active: boolean;
  onClick: () => void;
  title: string;
  activeColor: string;
}

const ScenarioCard: React.FC<ScenarioCardProps> = ({
  active,
  onClick,
  title,
  activeColor,
}) => (
  <button
    onClick={onClick}
    className={`relative w-full flex items-center justify-between p-6 rounded-2xl border-2 transition-all duration-500 ${
      active
        ? `${activeColor} border-transparent text-white shadow-2xl scale-[1.02]`
        : "bg-white border-slate-100 text-slate-500 hover:border-slate-200 hover:bg-slate-50 shadow-sm"
    }`}
  >
    {active && (
      <div className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-[#f6c483] rounded-r-full"></div>
    )}
    <span className="text-[15.5px] font-bold tracking-tight">{title}</span>
    {active ? (
      <div className="w-6 h-6 bg-[#96d1c9] rounded-full flex items-center justify-center shadow-inner">
        <Check size={14} className="stroke-[4px] text-[#33334d]" />
      </div>
    ) : (
      <ArrowRight size={16} className="opacity-20" />
    )}
  </button>
);

interface SidebarActionProps {
  label: string;
  onLabelChange: (v: string) => void;
  value: string;
  onChange: (v: string) => void;
  visible?: boolean;
  isAdmin: boolean;
  activeColor: string;
}

const SidebarAction: React.FC<SidebarActionProps> = ({
  label,
  onLabelChange,
  value,
  onChange,
  visible = true,
  isAdmin,
  activeColor,
}) => {
  if (!visible) return null;
  return (
    <div className="space-y-4">
      <div className="px-1">
        {isAdmin ? (
          <input
            value={label}
            onChange={(e) => onLabelChange(e.target.value)}
            className="w-full text-[12px] font-bold bg-white border border-slate-200 p-3 rounded-xl text-slate-800 shadow-inner focus:border-[#009688] outline-none"
          />
        ) : (
          <span className="text-[13.5px] font-black text-slate-700 tracking-wide uppercase">
            {label}
          </span>
        )}
      </div>
      <div className="flex gap-2 p-1.5 bg-slate-100/50 rounded-2xl border border-slate-200/60 shadow-inner">
        {(["yes", "no"] as const).map((opt) => (
          <button
            key={opt}
            onClick={() => onChange(opt)}
            className={`flex-1 py-2.5 rounded-xl text-[12px] font-black transition-all ${
              value === opt
                ? `${activeColor} text-white shadow-lg`
                : "text-slate-400 hover:text-slate-600 hover:bg-white/50"
            }`}
          >
            {opt === "yes" ? "需要" : "不需要"}
          </button>
        ))}
      </div>
    </div>
  );
};

interface SmallToggleProps {
  active: boolean;
  onClick: () => void;
  label: string;
  activeColor: string;
}

const SmallToggle: React.FC<SmallToggleProps> = ({
  active,
  onClick,
  label,
  activeColor,
}) => (
  <button
    onClick={onClick}
    className={`w-full py-4 px-6 text-left rounded-xl text-[13.5px] font-black transition-all border-2 ${
      active
        ? `${activeColor} border-transparent text-white shadow-xl scale-[1.01]`
        : "bg-white border-slate-100 text-slate-500 hover:border-slate-200 shadow-sm"
    }`}
  >
    {label}
  </button>
);

export default App;
