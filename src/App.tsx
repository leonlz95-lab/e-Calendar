import React, { useState, useEffect, useCallback } from "react";
import { SppDatabase, Activity } from "./types";
import { useLanguage } from "./i18n";
import LanguageSwitcher from "./components/LanguageSwitcher";
import {
  fetchDatabase,
  createActivity as apiCreateActivity,
  updateActivity as apiUpdateActivity,
  deleteActivity as apiDeleteActivity,
  subscribeToRealtime,
} from "./lib/api";
import Dashboard from "./components/Dashboard";
import SharedCalendar from "./components/SharedCalendar";
import OfficerDirectory from "./components/OfficerDirectory";
import SettingsView from "./components/Settings";
import AuditLogView from "./components/AuditLogView";
import ActivityDetailsPopup from "./components/ActivityDetailsPopup";
import ActivityModal from "./components/ActivityModal";
import {
  Calendar,
  Users,
  Settings,
  FileText,
  Search,
  Menu,
  Plus,
  Filter,
  X,
  Compass,
  Database,
  LayoutDashboard,
  Clock,
  MapPin,
  Tag,
  HelpCircle,
} from "lucide-react";

type NavigationTab = "dashboard" | "calendar" | "directory" | "settings" | "audit";

export default function App() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<NavigationTab>("dashboard");
  const [db, setDb] = useState<SppDatabase | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Mobile sidebar visibility
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Popup / Form triggers
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [activityToEdit, setActivityToEdit] = useState<Activity | undefined>(undefined);
  const [initialDateYmd, setInitialDateYmd] = useState<string | undefined>(undefined);

  // Selected Date for calendar view
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<Date>(new Date());

  // Show Public Holidays state (default true)
  const [showPublicHolidays, setShowPublicHolidays] = useState(true);

  // Search & Filter state
  const [filters, setFilters] = useState({
    officerId: "",
    divisionId: "",
    categoryId: "",
    date: "",
    location: "",
    searchQuery: "",
  });

  const loadData = useCallback(async () => {
    try {
      const data = await fetchDatabase();
      setDb(data);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Gagal menyambung ke pangkalan data sistem.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch initial db and set up SSE subscription
  useEffect(() => {
    loadData();

    const unsubscribe = subscribeToRealtime(() => {
      // Refresh DB on real-time SSE trigger
      loadData();
    });

    return () => {
      unsubscribe();
    };
  }, [loadData]);

  // Reset filters
  const resetFilters = () => {
    setFilters({
      officerId: "",
      divisionId: "",
      categoryId: "",
      date: "",
      location: "",
      searchQuery: "",
    });
  };

  // Helper for current local YMD date
  const getTodayLocalYmd = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // Actions
  const handleOpenAddActivity = (dateYmd?: string) => {
    setActivityToEdit(undefined);
    setInitialDateYmd(dateYmd || getTodayLocalYmd());
    setIsActivityModalOpen(true);
  };

  const handleOpenEditActivity = (act: Activity) => {
    setActivityToEdit(act);
    setIsActivityModalOpen(true);
  };

  const handleSaveActivity = async (payload: any) => {
    if (activityToEdit) {
      await apiUpdateActivity(activityToEdit.id, payload);
    } else {
      await apiCreateActivity(payload);
    }
    await loadData();
  };

  const handleDeleteActivity = async (id: string, deleterId: string) => {
    await apiDeleteActivity(id, deleterId);
    await loadData();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans space-y-4">
        <div className="h-12 w-12 rounded-full border-4 border-orange-200 border-t-orange-600 animate-spin" />
        <div className="text-center">
          <h2 className="text-sm font-bold text-slate-800">Sila Tunggu Sebentar...</h2>
          <p className="text-xs text-slate-400 mt-1">Sistem sedang memuatkan pangkalan data e-Calendar</p>
        </div>
      </div>
    );
  }

  if (error || !db) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans p-6 text-center max-w-md mx-auto space-y-4">
        <div className="h-12 w-12 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
          <X className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">Sambungan Gagal</h2>
          <p className="text-xs text-slate-500 mt-1">{error || "Pangkalan data gagal dimuatkan."}</p>
        </div>
        <button
          onClick={() => {
            setLoading(true);
            loadData();
          }}
          className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs py-2.5 rounded-lg transition-colors shadow-xs"
        >
          Cuba Semula
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col md:flex-row font-sans text-slate-700 antialiased" id="spp-application-frame">
      
      {/* ----------------- SIDEBAR CONTAINER ----------------- */}
      <aside
        className={`fixed inset-y-0 left-0 bg-slate-900 text-slate-300 w-72 z-30 flex flex-col justify-between border-r border-slate-800 transition-transform md:translate-x-0 transform ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        id="spp-sidebar"
      >
        <div className="flex flex-col flex-1 min-h-0">
          {/* Logo Branding Header */}
          <div className="p-6 border-b border-slate-800 shrink-0 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-orange-600/10 border border-orange-500/20 flex items-center justify-center text-orange-500 shadow-xs">
                <Calendar className="h-5.5 w-5.5" />
              </div>
              <div>
                <h1 className="text-sm font-bold text-white tracking-wide font-sans leading-none">
                  {t.appTitle}
                </h1>
                <span className="text-[9px] font-semibold text-orange-400 font-mono tracking-wider block mt-1 uppercase">
                  JPW SABAH
                </span>
              </div>
            </div>
            {/* Mobile close button */}
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="md:hidden text-slate-500 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigasi Links */}
          <nav className="p-4 space-y-1.5 overflow-y-auto custom-scrollbar flex-1 shrink-0">
            <button
              onClick={() => {
                setActiveTab("dashboard");
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === "dashboard"
                  ? "bg-orange-600 text-white shadow-md font-bold"
                  : "hover:bg-slate-800/60 hover:text-white text-slate-400"
              }`}
              id="sidebar-nav-dashboard"
            >
              <LayoutDashboard className="h-4 w-4 shrink-0" />
              {t.navDashboard}
            </button>

            <button
              onClick={() => {
                setActiveTab("calendar");
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === "calendar"
                  ? "bg-orange-600 text-white shadow-md font-bold"
                  : "hover:bg-slate-800/60 hover:text-white text-slate-400"
              }`}
              id="sidebar-nav-calendar"
            >
              <Calendar className="h-4 w-4 shrink-0" />
              {t.navCalendar}
            </button>

            <button
              onClick={() => {
                setActiveTab("directory");
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === "directory"
                  ? "bg-orange-600 text-white shadow-md font-bold"
                  : "hover:bg-slate-800/60 hover:text-white text-slate-400"
              }`}
              id="sidebar-nav-directory"
            >
              <Users className="h-4 w-4 shrink-0" />
              {t.navDirectory}
            </button>

            <button
              onClick={() => {
                setActiveTab("settings");
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === "settings"
                  ? "bg-orange-600 text-white shadow-md font-bold"
                  : "hover:bg-slate-800/60 hover:text-white text-slate-400"
              }`}
              id="sidebar-nav-settings"
            >
              <Settings className="h-4 w-4 shrink-0" />
              {t.navSettings}
            </button>

            <button
              onClick={() => {
                setActiveTab("audit");
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === "audit"
                  ? "bg-orange-600 text-white shadow-md font-bold"
                  : "hover:bg-slate-800/60 hover:text-white text-slate-400"
              }`}
              id="sidebar-nav-audit"
            >
              <FileText className="h-4 w-4 shrink-0" />
              {t.navAudit}
            </button>
          </nav>
        </div>

        {/* System metadata Footer */}
        <div className="p-6 border-t border-slate-800 shrink-0 font-mono text-[9px] text-slate-500 flex flex-col gap-1 bg-slate-950/40">
          <p className="flex items-center gap-1.5 text-slate-400 font-semibold"><Database className="h-3 w-3 text-emerald-500" /> PostgreSQL & Realtime</p>
          <p className="mt-1">{t.sector}</p>
          <p>© 2026 JPW Sabah</p>
        </div>
      </aside>

      {/* Background Overlay for mobile menu */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-20 md:hidden"
        />
      )}

      {/* ----------------- MAIN VIEW CANVAS AREA ----------------- */}
      <div className="flex-1 flex flex-col md:pl-72 min-h-0" id="spp-main-section">
        
        {/* Top Header Navigation bar */}
        <header className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center z-10 shrink-0" id="spp-topbar">
          <div className="flex items-center gap-3">
            {/* Hamburger button */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2 text-slate-500 hover:text-slate-900 transition-colors border border-gray-200 rounded-lg hover:bg-slate-50"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex flex-col">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                {t.systemSub}
              </span>
              <span className="text-[10px] text-slate-400">
                {t.department}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Language Switcher Control */}
            <LanguageSwitcher />

            {/* Live Synchronizer Badge */}
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700 font-sans shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="h-2 w-2 rounded-full bg-emerald-500 absolute" />
              {t.realtimeConnected}
            </div>
          </div>
        </header>

        {/* Tab Canvas Content renders here */}
        <main className="p-6 md:p-8 max-w-7xl w-full mx-auto flex-1 overflow-y-auto" id="spp-main-canvas">
          {activeTab === "dashboard" && (
            <Dashboard
              db={db}
              onSelectActivity={setSelectedActivity}
              onAddActivity={handleOpenAddActivity}
              showPublicHolidays={showPublicHolidays}
            />
          )}

          {activeTab === "calendar" && (
            <SharedCalendar
              db={db}
              onSelectActivity={setSelectedActivity}
              selectedDate={selectedCalendarDate}
              setSelectedDate={setSelectedCalendarDate}
              filters={filters}
              onAddActivity={handleOpenAddActivity}
              showPublicHolidays={showPublicHolidays}
            />
          )}

          {activeTab === "directory" && <OfficerDirectory db={db} />}

          {activeTab === "settings" && <SettingsView db={db} onRefresh={loadData} />}

          {activeTab === "audit" && <AuditLogView db={db} onRefresh={loadData} />}
        </main>

      </div>

      {/* ----------------- GLOBAL FLOATING OVERLAYS ----------------- */}

      {/* 1. Activity details overlay popup */}
      {selectedActivity && (
        <ActivityDetailsPopup
          db={db}
          activity={selectedActivity}
          onClose={() => setSelectedActivity(null)}
          onEdit={handleOpenEditActivity}
          onDelete={handleDeleteActivity}
        />
      )}

      {/* 2. Create/Edit Activity Form modal overlay */}
      {isActivityModalOpen && (
        <ActivityModal
          db={db}
          activityToEdit={activityToEdit}
          initialDateYmd={initialDateYmd}
          onClose={() => {
            setIsActivityModalOpen(false);
            setActivityToEdit(undefined);
            setInitialDateYmd(undefined);
          }}
          onSave={handleSaveActivity}
        />
      )}

    </div>
  );
}
