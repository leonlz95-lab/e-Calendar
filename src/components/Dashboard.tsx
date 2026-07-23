import React from "react";
import { SppDatabase, Activity, ActivityCategory } from "../types";
import { Calendar, Users, TrendingUp, MapPin, Clock } from "lucide-react";
import { useLanguage } from "../i18n";

interface DashboardProps {
  db: SppDatabase;
  onSelectActivity: (activity: Activity) => void;
  onAddActivity: () => void;
  showPublicHolidays?: boolean;
}

export default function Dashboard({ db, onSelectActivity, onAddActivity }: DashboardProps) {
  const { t } = useLanguage();
  const { activities, activity_participants, activity_categories, employees } = db;

  // Helpers for dates
  const todayStr = new Date().toISOString().split("T")[0];
  
  const parseYmd = (isoStr: string) => isoStr.split("T")[0];

  // Activities today
  const activitiesToday = activities
    .filter((act) => parseYmd(act.start_datetime) === todayStr)
    .sort((a, b) => new Date(a.start_datetime).getTime() - new Date(b.start_datetime).getTime());

  // Officers involved today
  const involvedOfficerIdsToday = new Set<string>();
  activitiesToday.forEach((act) => {
    activity_participants
      .filter((p) => p.activity_id === act.id)
      .forEach((p) => involvedOfficerIdsToday.add(p.employee_id));
  });
  const totalOfficersToday = involvedOfficerIdsToday.size;

  // This month's activities
  const todayStart = new Date();
  const currentYear = todayStart.getFullYear();
  const currentMonth = todayStart.getMonth();

  const activitiesThisMonth = activities.filter((act) => {
    const actDate = new Date(act.start_datetime);
    return actDate.getFullYear() === currentYear && actDate.getMonth() === currentMonth;
  });

  // Format Helper for Time & Date
  const formatTime = (isoString: string) => {
    const parts = isoString.split("T");
    if (parts.length < 2) return "";
    const timeParts = parts[1].split(":");
    const hour = parseInt(timeParts[0]);
    const min = timeParts[1];
    const ampm = hour >= 12 ? "PM" : "AM";
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${min} ${ampm}`;
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const getCategory = (catId: string): ActivityCategory | undefined => {
    return activity_categories.find((c) => c.id === catId);
  };

  const getParticipantsCount = (actId: string) => {
    return activity_participants.filter((p) => p.activity_id === actId).length;
  };

  return (
    <div className="space-y-6" id="spp-dashboard">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-200 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 font-sans" id="db-header-title">
            {t.dashboardTitle}
          </h1>
          <p className="text-sm text-slate-500 font-sans" id="db-header-subtitle">
            {t.dashboardSubtitle}
          </p>
        </div>
        <button
          onClick={onAddActivity}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-colors cursor-pointer"
          id="db-btn-add-activity"
        >
          <Calendar className="h-4 w-4" />
          {t.registerNewActivity}
        </button>
      </div>

      {/* Overview Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5" id="db-overview-cards">
        {/* Card 1: Today's Activities */}
        <div className="bg-white p-5 rounded-xl border border-gray-200/80 shadow-xs flex items-center justify-between transition-transform hover:translate-y-[-2px]" id="db-card-today-activities">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">
              {t.activitiesToday}
            </p>
            <h3 className="text-3xl font-bold tracking-tight text-slate-900 font-sans">
              {activitiesToday.length}
            </h3>
            <p className="text-xs text-slate-500">
              {t.activitiesToday} ({formatDate(todayStr)})
            </p>
          </div>
          <div className="h-12 w-12 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100">
            <Calendar className="h-6 w-6" />
          </div>
        </div>

        {/* Card 2: Today's Officers */}
        <div className="bg-white p-5 rounded-xl border border-gray-200/80 shadow-xs flex items-center justify-between transition-transform hover:translate-y-[-2px]" id="db-card-today-officers">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">
              {t.officersInvolvedToday}
            </p>
            <h3 className="text-3xl font-bold tracking-tight text-slate-900 font-sans">
              {totalOfficersToday}
            </h3>
            <p className="text-xs text-slate-500">
              {totalOfficersToday} / {employees.length} {t.officersCount.toLowerCase()}
            </p>
          </div>
          <div className="h-12 w-12 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-100">
            <Users className="h-6 w-6" />
          </div>
        </div>

        {/* Card 3: Monthly Activities */}
        <div className="bg-white p-5 rounded-xl border border-gray-200/80 shadow-xs flex items-center justify-between transition-transform hover:translate-y-[-2px]" id="db-card-month-activities">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">
              {t.activitiesThisMonth}
            </p>
            <h3 className="text-3xl font-bold tracking-tight text-slate-900 font-sans">
              {activitiesThisMonth.length}
            </h3>
            <p className="text-xs text-slate-500">
              {t.months[currentMonth]} {currentYear}
            </p>
          </div>
          <div className="h-12 w-12 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 border border-purple-100">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Main Content Section: Today's Activities List */}
      <div className="bg-white rounded-xl border border-gray-200/80 shadow-xs overflow-hidden" id="db-today-section">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-orange-600" />
            <h2 className="text-base font-semibold text-slate-900 font-sans">
              {t.listActivitiesToday} ({formatDate(todayStr)})
            </h2>
          </div>
          <span className="inline-flex items-center rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700 border border-orange-100">
            {activitiesToday.length}
          </span>
        </div>

        <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto custom-scrollbar">
          {activitiesToday.length === 0 ? (
            <div className="p-10 text-center text-slate-400 font-sans space-y-2">
              <Calendar className="h-10 w-10 mx-auto stroke-1 text-slate-300" />
              <p className="text-sm font-medium text-slate-500">{t.noActivitiesToday}</p>
              <p className="text-xs text-slate-400">{t.clickToAddActivity}</p>
            </div>
          ) : (
            activitiesToday.map((act) => {
              const cat = getCategory(act.category_id);
              const pCount = getParticipantsCount(act.id);

              return (
                <div
                  key={act.id}
                  onClick={() => onSelectActivity(act)}
                  className="p-5 hover:bg-slate-50/70 transition-colors cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 group"
                  id={`db-act-item-${act.id}`}
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-flex items-center rounded-sm px-2 py-0.5 text-[11px] font-medium text-white shadow-xs"
                        style={{ backgroundColor: cat?.color_code || "#64748B" }}
                      >
                        {cat?.category_name || t.noCategory}
                      </span>
                      <span className="inline-flex items-center rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700 border border-rose-200 animate-pulse">
                        {t.todayBadge}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-slate-900 leading-snug group-hover:text-orange-600 transition-colors">
                      {act.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        <span>
                          {formatTime(act.start_datetime)} - {formatTime(act.end_datetime)}
                        </span>
                      </div>
                      {act.location && (
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          <span className="max-w-[200px] truncate">{act.location}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                      <div className="flex items-center gap-1 text-xs font-medium text-slate-600 bg-slate-100/80 px-2.5 py-1 rounded-md border border-slate-200/50">
                        <Users className="h-3.5 w-3.5 text-slate-500" />
                        <span>{pCount} {t.officersCount}</span>
                      </div>
                    </div>
                    <div className="h-8 w-8 rounded-full border border-gray-200 flex items-center justify-center text-slate-400 group-hover:border-orange-500 group-hover:bg-orange-50 group-hover:text-orange-600 transition-all">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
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


