import React from "react";
import { useLanguage, Language } from "../i18n";
import { Globe } from "lucide-react";

export default function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className={`inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80 shadow-2xs ${className}`}>
      <Globe className="h-3.5 w-3.5 text-slate-500 ml-1 mr-0.5 shrink-0" />
      <button
        type="button"
        onClick={() => setLanguage("bm")}
        className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
          language === "bm"
            ? "bg-white text-orange-700 shadow-xs border border-orange-200/60"
            : "text-slate-500 hover:text-slate-900 hover:bg-slate-200/50"
        }`}
        title={t.bmName}
      >
        BM
      </button>
      <button
        type="button"
        onClick={() => setLanguage("en")}
        className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
          language === "en"
            ? "bg-white text-orange-700 shadow-xs border border-orange-200/60"
            : "text-slate-500 hover:text-slate-900 hover:bg-slate-200/50"
        }`}
        title={t.enName}
      >
        EN
      </button>
    </div>
  );
}
