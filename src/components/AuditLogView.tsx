import React, { useState } from "react";
import { SppDatabase } from "../types";
import { FileText, Search, Filter, RefreshCw, Clock } from "lucide-react";
import { useLanguage } from "../i18n";

interface AuditLogViewProps {
  db: SppDatabase;
  onRefresh: () => void;
}

export default function AuditLogView({ db, onRefresh }: AuditLogViewProps) {
  const { t } = useLanguage();
  const { audit_logs } = db;
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedModule, setSelectedModule] = useState("");

  // Filter logs
  const filteredLogs = audit_logs.filter((log) => {
    // Search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const desc = log.description.toLowerCase();
      const action = log.action.toLowerCase();
      if (!desc.includes(query) && !action.includes(query)) {
        return false;
      }
    }

    // Module filter
    if (selectedModule && log.module_name !== selectedModule) {
      return false;
    }

    return true;
  });

  // Helpers for formatting
  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const hour = date.getHours();
      const min = String(date.getMinutes()).padStart(2, "0");
      const ampm = hour >= 12 ? "PM" : "AM";
      const formattedHour = hour % 12 || 12;
      return `${formattedHour}:${min} ${ampm}`;
    } catch {
      return "";
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const day = String(date.getDate()).padStart(2, "0");
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    } catch {
      return "";
    }
  };

  return (
    <div className="space-y-6" id="spp-audit-root">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-200 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 font-sans flex items-center gap-2" id="audit-title">
            <FileText className="h-6 w-6 text-orange-600" />
            {t.auditLogTitle}
          </h1>
          <p className="text-sm text-slate-500 font-sans mt-1" id="audit-subtitle">
            {t.auditLogSubtitle}
          </p>
        </div>
        <button
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-gray-200 rounded-lg hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer"
          id="audit-refresh-btn"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          {t.refreshData}
        </button>
      </div>

      {/* Local filters & search row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white p-4 border border-gray-200 rounded-xl shadow-xs" id="audit-filters-row">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchLogPlaceholder}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-gray-300 focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            id="audit-search"
          />
        </div>

        {/* Module filter */}
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-400 shrink-0" />
          <select
            value={selectedModule}
            onChange={(e) => setSelectedModule(e.target.value)}
            className="w-full text-xs rounded-lg border border-gray-300 px-3 py-2.5 focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            id="audit-filter-module"
          >
            <option value="">{t.allModules}</option>
            <option value="Activity">{t.moduleActivity}</option>
            <option value="Officer">{t.moduleOfficer}</option>
            <option value="Division">{t.moduleDivision}</option>
            <option value="Category">{t.moduleCategory}</option>
          </select>
        </div>

        <div className="text-right flex items-center justify-end text-xs font-semibold text-slate-400 font-mono">
          {(t.showingLogsCount || "Menunjukkan {filtered} daripada {total} rekod log audit")
            .replace("{filtered}", String(filteredLogs.length))
            .replace("{total}", String(audit_logs.length))}
        </div>
      </div>

      {/* Audit Logs list card */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-2xs overflow-hidden" id="audit-logs-card">
        <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto custom-scrollbar">
          {filteredLogs.length === 0 ? (
            <div className="p-16 text-center text-slate-400 font-sans space-y-3">
              <FileText className="h-10 w-10 mx-auto stroke-1" />
              <p className="text-sm">{t.noAuditLogsFound}</p>
            </div>
          ) : (
            filteredLogs.map((log) => {
              const isDelete = log.action.toLowerCase().includes("delete") || log.action.toLowerCase().includes("padam");
              const isCreate = log.action.toLowerCase().includes("create") || log.action.toLowerCase().includes("add") || log.action.toLowerCase().includes("tambah");

              return (
                <div
                  key={log.id}
                  className="p-5 hover:bg-slate-50/50 transition-colors flex flex-col md:flex-row md:items-start gap-4 md:gap-6 font-sans text-xs"
                >
                  {/* Timestamp col */}
                  <div className="md:w-32 flex md:flex-col gap-2 md:gap-1 shrink-0 font-mono text-slate-500">
                    <span className="font-bold text-slate-700">{formatDate(log.created_at)}</span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatTime(log.created_at)}
                    </span>
                  </div>

                  {/* Log description details */}
                  <div className="flex-1 space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold ${
                          isDelete
                            ? "bg-rose-50 text-rose-700 border border-rose-100"
                            : isCreate
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                            : "bg-blue-50 text-blue-700 border border-blue-100"
                        }`}
                      >
                        {log.action}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {t.moduleLabel || "Modul"}: {log.module_name}
                      </span>
                    </div>
                    <p className="text-slate-700 font-medium leading-relaxed break-words whitespace-pre-wrap">
                      {log.description}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
