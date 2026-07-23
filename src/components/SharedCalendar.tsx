import React, { useState } from "react";
import { SppDatabase, Activity, ActivityCategory } from "../types";
import { ChevronLeft, ChevronRight, Calendar, List, Clock, MapPin, Users } from "lucide-react";
import { useLanguage } from "../i18n";

interface SharedCalendarProps {
  db: SppDatabase;
  onSelectActivity: (activity: Activity) => void;
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
  filters: {
    officerId: string;
    divisionId: string;
    categoryId: string;
    date: string;
    location: string;
    searchQuery: string;
  };
  onAddActivity?: (dateYmd?: string) => void;
  showPublicHolidays?: boolean;
}

type CalendarView = "month" | "week" | "day" | "year";

export default function SharedCalendar({ db, onSelectActivity, selectedDate, setSelectedDate, filters, onAddActivity, showPublicHolidays = true }: SharedCalendarProps) {
  const { language, t } = useLanguage();
  const { activities, activity_categories, activity_participants, employees } = db;
  const [currentView, setCurrentView] = useState<CalendarView>("month");


  // Helper: Get public holidays for a given date
  const getHolidaysForDate = (dateYmd: string) => {
    if (!showPublicHolidays || !db.public_holidays) return [];
    return db.public_holidays.filter(h => h.holiday_date === dateYmd);
  };

  // Helper to format date cleanly as YYYY-MM-DD local
  const getLocalYmd = (year: number, monthZeroBased: number, dayNum: number) => {
    const mm = String(monthZeroBased + 1).padStart(2, "0");
    const dd = String(dayNum).padStart(2, "0");
    return `${year}-${mm}-${dd}`;
  };

  const getLocalYmdFromDate = (d: Date) => {
    return getLocalYmd(d.getFullYear(), d.getMonth(), d.getDate());
  };

  // Helper: check if a date string falls inside the range of an activity (start date to end date, inclusive)
  const isDateInActivityRange = (dateYmd: string, startIso: string, endIso: string) => {
    const actStart = startIso.split("T")[0];
    const actEnd = endIso.split("T")[0];
    return dateYmd >= actStart && dateYmd <= actEnd;
  };

  // Filter activities based on the active search & filter states
  const getFilteredActivities = () => {
    return activities.filter((act) => {
      // 1. Officer filter
      if (filters.officerId) {
        const isParticipant = activity_participants.some(
          (p) => p.activity_id === act.id && p.employee_id === filters.officerId
        );
        if (!isParticipant) return false;
      }

      // 2. Division filter
      if (filters.divisionId) {
        // Find which employees belong to this division
        const divEmployeeIds = employees
          .filter((e) => e.division_id === filters.divisionId)
          .map((e) => e.id);
        const hasParticipantInDiv = activity_participants.some(
          (p) => p.activity_id === act.id && divEmployeeIds.includes(p.employee_id)
        );
        if (!hasParticipantInDiv) return false;
      }

      // 3. Category filter
      if (filters.categoryId && act.category_id !== filters.categoryId) {
        return false;
      }

      // 4. Date filter (explicit)
      if (filters.date) {
        const isSameDate = isDateInActivityRange(filters.date, act.start_datetime, act.end_datetime);
        if (!isSameDate) return false;
      }

      // 5. Location filter
      if (filters.location && !act.location.toLowerCase().includes(filters.location.toLowerCase())) {
        return false;
      }

      // 6. Global Search Query
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        const matchesTitle = act.title.toLowerCase().includes(query);
        const matchesOrganizer = act.organizer.toLowerCase().includes(query);
        const matchesLocation = act.location.toLowerCase().includes(query);
        
        // Match participant name
        const participantIds = activity_participants
          .filter((p) => p.activity_id === act.id)
          .map((p) => p.employee_id);
        const matchesParticipant = employees
          .filter((e) => participantIds.includes(e.id))
          .some((e) => e.full_name.toLowerCase().includes(query));

        if (!matchesTitle && !matchesOrganizer && !matchesLocation && !matchesParticipant) {
          return false;
        }
      }

      return true;
    });
  };

  const activeActivities = getFilteredActivities();

  // Navigation logic
  const handlePrev = () => {
    const newDate = new Date(selectedDate);
    if (currentView === "month") {
      newDate.setMonth(selectedDate.getMonth() - 1);
    } else if (currentView === "week") {
      newDate.setDate(selectedDate.getDate() - 7);
    } else if (currentView === "year") {
      newDate.setFullYear(selectedDate.getFullYear() - 1);
    } else {
      newDate.setDate(selectedDate.getDate() - 1);
    }
    setSelectedDate(newDate);
  };

  const handleNext = () => {
    const newDate = new Date(selectedDate);
    if (currentView === "month") {
      newDate.setMonth(selectedDate.getMonth() + 1);
    } else if (currentView === "week") {
      newDate.setDate(selectedDate.getDate() + 7);
    } else if (currentView === "year") {
      newDate.setFullYear(selectedDate.getFullYear() + 1);
    } else {
      newDate.setDate(selectedDate.getDate() + 1);
    }
    setSelectedDate(newDate);
  };

  const handleToday = () => {
    setSelectedDate(newDateTodayReset());
  };

  const newDateTodayReset = () => {
    const d = new Date();
    return d;
  };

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

  const getCategory = (catId: string): ActivityCategory | undefined => {
    return activity_categories.find((c) => c.id === catId);
  };

  // --- MONTH VIEW LOGIC ---
  const renderMonthView = () => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();

    // First day of current month
    const firstDayOfMonth = new Date(year, month, 1);
    // Day of the week of first day (0=Sunday, 6=Saturday) -> Map to Monday=0, Sunday=6
    let startDayOfWeek = firstDayOfMonth.getDay() - 1;
    if (startDayOfWeek === -1) startDayOfWeek = 6; // Sunday is 6

    // Number of days in current month
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Number of days in previous month
    const prevMonthDays = new Date(year, month, 0).getDate();

    const totalSlots = 42; // 6 rows * 7 columns
    const gridDays: { dateYmd: string; dayNum: number; isCurrentMonth: boolean; dateObj: Date }[] = [];

    // Prev month padding
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const prevDay = prevMonthDays - i;
      const prevDate = new Date(year, month - 1, prevDay);
      const ymd = getLocalYmdFromDate(prevDate);
      gridDays.push({ dateYmd: ymd, dayNum: prevDay, isCurrentMonth: false, dateObj: prevDate });
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      const curDate = new Date(year, month, i);
      const ymd = getLocalYmdFromDate(curDate);
      gridDays.push({ dateYmd: ymd, dayNum: i, isCurrentMonth: true, dateObj: curDate });
    }

    // Next month padding
    const remainingSlots = totalSlots - gridDays.length;
    for (let i = 1; i <= remainingSlots; i++) {
      const nextDate = new Date(year, month + 1, i);
      const ymd = getLocalYmdFromDate(nextDate);
      gridDays.push({ dateYmd: ymd, dayNum: i, isCurrentMonth: false, dateObj: nextDate });
    }

    const dayNames = language === "en"
      ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
      : ["Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu", "Ahad"];

    return (
      <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-xs" id="cal-month-grid-container">
        {/* Days Header */}
        <div className="grid grid-cols-7 border-b border-gray-200 bg-slate-50 text-center py-3 font-mono text-[11px] font-bold tracking-wider text-slate-500 uppercase" id="cal-month-header">
          {dayNames.map((day, i) => (
            <div key={i}>{day}</div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 divide-x divide-y divide-gray-100 bg-gray-100" id="cal-month-grid">
          {gridDays.map((day, index) => {
            const isToday = day.dateYmd === getLocalYmdFromDate(new Date());
            const isSelected = day.dateYmd === getLocalYmdFromDate(selectedDate);

            // Get events starting or running on this day
            const dayEvents = activeActivities.filter((act) =>
              isDateInActivityRange(day.dateYmd, act.start_datetime, act.end_datetime)
            );
            const dayHolidays = getHolidaysForDate(day.dateYmd);

            return (
              <div
                key={index}
                onClick={() => onAddActivity && onAddActivity(day.dateYmd)}
                className={`min-h-[120px] bg-white p-2 transition-all flex flex-col justify-between group/cell cursor-pointer hover:bg-slate-50/70 border-b border-r border-gray-100 ${
                  day.isCurrentMonth ? "text-slate-900" : "text-slate-300"
                } ${isSelected ? "bg-slate-50" : ""} ${dayHolidays.length > 0 ? "bg-red-50/10" : ""}`}
                id={`cal-cell-${day.dateYmd}`}
                title="Klik untuk daftar aktiviti baru pada tarikh ini"
              >
                {/* Cell Header */}
                <div className="flex justify-between items-center mb-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`h-6 w-6 flex items-center justify-center text-xs font-semibold rounded-full ${
                        isToday
                          ? "bg-orange-600 text-white font-bold shadow-xs"
                          : "text-slate-700 group-hover/cell:bg-slate-100"
                      }`}
                    >
                      {day.dayNum}
                    </span>
                    <span className="opacity-0 group-hover/cell:opacity-100 transition-opacity text-orange-600 text-[10px] font-bold font-sans">
                      + Daftar
                    </span>
                  </div>
                  {(dayEvents.length > 0 || dayHolidays.length > 0) && (
                    <span className="text-[10px] text-slate-400 font-mono font-medium flex items-center gap-1">
                      {dayHolidays.length > 0 && <span className="text-red-600 font-bold">🎉 Cuti</span>}
                      {dayEvents.length > 0 && <span>{dayEvents.length} Akt</span>}
                    </span>
                  )}
                </div>

                {/* Cell Content: Events List */}
                <div className="flex-1 space-y-1 overflow-y-auto max-h-[85px] custom-scrollbar text-[11px]">
                  {dayHolidays.map((h) => (
                    <div
                      key={h.id}
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                      style={{ borderLeftColor: "#B91C1C", backgroundColor: "#FEF2F2" }}
                      className="truncate py-0.5 px-1.5 border-l-3 rounded-sm text-red-800 font-bold border-red-200 select-none shadow-3xs text-[10px]"
                      title={`🎉 Cuti Umum: ${h.holiday_name}`}
                    >
                      🎉 {h.holiday_name}
                    </div>
                  ))}
                  {dayEvents.map((act) => {
                    const cat = getCategory(act.category_id);
                    return (
                      <div
                        key={act.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectActivity(act);
                        }}
                        style={{ borderLeftColor: cat?.color_code || "#64748B" }}
                        className="truncate py-1 px-1.5 border-l-3 rounded-sm bg-slate-50 text-slate-700 font-medium hover:bg-slate-100 cursor-pointer shadow-2xs leading-tight select-none transition-colors"
                        title={act.title}
                      >
                        {formatTime(act.start_datetime)} - {act.title}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // --- WEEK VIEW LOGIC ---
  const renderWeekView = () => {
    const startOfWeek = new Date(selectedDate);
    // Find the Monday of current week
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
    startOfWeek.setDate(diff);
    startOfWeek.setHours(0, 0, 0, 0);

    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const nextDay = new Date(startOfWeek);
      nextDay.setDate(startOfWeek.getDate() + i);
      days.push(nextDay);
    }

    const dayLabels = ["Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu", "Ahad"];

    return (
      <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-xs" id="cal-week-grid-container">
        <div className="grid grid-cols-7 divide-x divide-gray-200 bg-slate-50 border-b border-gray-200 py-3" id="cal-week-header">
          {days.map((date, idx) => {
            const isToday = getLocalYmdFromDate(date) === getLocalYmdFromDate(new Date());
            return (
              <div key={idx} className="text-center space-y-1">
                <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {dayLabels[idx]}
                </span>
                <span
                  className={`inline-flex items-center justify-center h-8 w-8 text-sm font-semibold rounded-full ${
                    isToday ? "bg-orange-600 text-white shadow-xs" : "text-slate-800"
                  }`}
                >
                  {date.getDate()}
                </span>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-7 divide-x divide-gray-100 min-h-[400px]" id="cal-week-body">
          {days.map((date, colIdx) => {
            const dateYmd = getLocalYmdFromDate(date);
            const dayEvents = activeActivities.filter((act) =>
              isDateInActivityRange(dateYmd, act.start_datetime, act.end_datetime)
            );
            const dayHolidays = getHolidaysForDate(dateYmd);

            return (
              <div
                key={colIdx}
                onClick={() => onAddActivity && onAddActivity(dateYmd)}
                className="bg-white p-2.5 space-y-2 max-h-[450px] overflow-y-auto custom-scrollbar cursor-pointer hover:bg-slate-50/60 transition-colors group/col"
                title="Klik untuk daftar aktiviti baru pada tarikh ini"
              >
                {dayHolidays.map((h) => (
                  <div
                    key={h.id}
                    className="p-2 border border-red-200 border-l-4 rounded-lg bg-red-50 text-left flex flex-col gap-0.5 shadow-3xs group cursor-default"
                    style={{ borderLeftColor: "#B91C1C" }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="text-[9px] font-mono font-bold tracking-wide text-red-600 uppercase">
                      Cuti Umum ({h.state})
                    </span>
                    <h5 className="text-[11.5px] font-bold leading-snug text-red-800">
                      🎉 {h.holiday_name}
                    </h5>
                  </div>
                ))}
                {dayEvents.length === 0 && dayHolidays.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-slate-300 group-hover/col:text-orange-500 transition-all">
                    <p className="text-[11px] italic">Tiada</p>
                    <span className="text-[10px] font-bold mt-1 opacity-0 group-hover/col:opacity-100 transition-opacity">+ Tambah</span>
                  </div>
                ) : (
                  dayEvents.map((act) => {
                    const cat = getCategory(act.category_id);
                    return (
                      <div
                        key={act.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectActivity(act);
                        }}
                        className="p-2 border border-l-4 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer text-left flex flex-col gap-1 shadow-2xs group"
                        style={{ borderLeftColor: cat?.color_code || "#64748B" }}
                      >
                        <span className="text-[9px] font-mono font-semibold tracking-wide text-slate-400 group-hover:text-slate-500">
                          {formatTime(act.start_datetime)}
                        </span>
                        <h5 className="text-[11px] font-bold leading-snug text-slate-900 group-hover:text-orange-600 line-clamp-2">
                          {act.title}
                        </h5>
                        {act.location && (
                          <div className="flex items-center gap-0.5 text-[9px] text-slate-400 mt-1">
                            <MapPin className="h-2.5 w-2.5" />
                            <span className="truncate">{act.location}</span>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // --- DAY VIEW LOGIC ---
  const renderDayView = () => {
    const dateYmd = getLocalYmdFromDate(selectedDate);
    const dayEvents = activeActivities
      .filter((act) => isDateInActivityRange(dateYmd, act.start_datetime, act.end_datetime))
      .sort((a, b) => new Date(a.start_datetime).getTime() - new Date(b.start_datetime).getTime());
    const dayHolidays = getHolidaysForDate(dateYmd);

    return (
      <div className="border border-gray-200 rounded-xl bg-white shadow-xs p-6" id="cal-day-container">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 font-mono mb-4 border-b border-gray-100 pb-2 flex items-center justify-between">
          <span>Aktiviti Pada {selectedDate.toLocaleDateString("ms-MY", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onAddActivity && onAddActivity(dateYmd)}
              className="text-xs bg-orange-50 hover:bg-orange-100 text-orange-600 border border-orange-200 px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
            >
              + Daftar Baru
            </button>
            <span className="text-xs bg-slate-100 px-2.5 py-1.5 rounded-md text-slate-600 font-medium">
              {dayEvents.length + dayHolidays.length} Acara
            </span>
          </div>
        </h3>

        {dayEvents.length === 0 && dayHolidays.length === 0 ? (
          <div
            onClick={() => onAddActivity && onAddActivity(dateYmd)}
            className="text-center py-16 text-slate-400 font-sans space-y-3 cursor-pointer hover:bg-slate-50 border border-dashed border-gray-200 rounded-xl transition-all group/empty"
            title="Klik untuk daftar aktiviti baru pada tarikh ini"
          >
            <Calendar className="h-10 w-10 mx-auto stroke-1 text-slate-300 group-hover/empty:text-orange-500 group-hover/empty:scale-110 transition-all" />
            <p className="text-sm font-medium">Tiada sebarang aktiviti dijadualkan pada tarikh ini.</p>
            <p className="text-xs text-orange-600 font-bold opacity-0 group-hover/empty:opacity-100 transition-opacity mt-1">+ Daftar Aktiviti Baru</p>
          </div>
        ) : (
          <div className="relative border-l border-gray-200 pl-6 space-y-6" id="cal-day-timeline">
            {/* Render Holidays first */}
            {dayHolidays.map((h) => (
              <div
                key={h.id}
                className="relative group p-4 rounded-xl border border-red-200 bg-red-50/40"
              >
                {/* Timeline Dot */}
                <span
                  className="absolute -left-[31px] top-5 h-4 w-4 rounded-full border-3 border-white shadow-sm bg-red-600"
                />

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center rounded-sm px-2 py-0.5 text-[10px] font-bold text-white shadow-2xs"
                      style={{ backgroundColor: "#B91C1C" }}
                    >
                      Hari Kelepasan Am ({h.state})
                    </span>
                    <span className="text-xs text-red-600 font-mono font-bold uppercase tracking-wider">
                      Cuti Umum Sepanjang Hari
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-red-900 leading-snug">
                    🎉 {h.holiday_name}
                  </h4>
                  <p className="text-[11px] text-red-600 font-medium font-sans">
                    * Cuti ini adalah read-only dan tidak menghalang anda daripada mendaftarkan aktiviti lain pada tarikh ini.
                  </p>
                </div>
              </div>
            ))}

            {dayEvents.map((act) => {
              const cat = getCategory(act.category_id);
              const participantsCount = activity_participants.filter((p) => p.activity_id === act.id).length;
              return (
                <div
                  key={act.id}
                  onClick={() => onSelectActivity(act)}
                  className="relative group cursor-pointer hover:bg-slate-50/50 p-4 rounded-xl border border-transparent hover:border-gray-100 transition-all"
                >
                  {/* Timeline Dot */}
                  <span
                    className="absolute -left-[31px] top-5 h-4 w-4 rounded-full border-3 border-white shadow-sm transition-transform group-hover:scale-120"
                    style={{ backgroundColor: cat?.color_code || "#64748B" }}
                  />

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-flex items-center rounded-sm px-2 py-0.5 text-[10px] font-semibold text-white shadow-2xs"
                        style={{ backgroundColor: cat?.color_code || "#64748B" }}
                      >
                        {cat?.category_name || "Tiada Kategori"}
                      </span>
                      <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatTime(act.start_datetime)} - {formatTime(act.end_datetime)}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-slate-900 group-hover:text-orange-600 leading-snug transition-colors">
                      {act.title}
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-500 pt-1">
                      <div className="flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-slate-400" />
                        <span>Dianjurkan oleh: <strong className="text-slate-700">{act.organizer || "Sektor Perancangan"}</strong></span>
                      </div>
                      {act.location && (
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-slate-400" />
                          <span>Lokasi: <strong className="text-slate-700">{act.location}</strong></span>
                        </div>
                      )}
                      <div className="flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-slate-400" />
                        <span>Pegawai Terlibat: <strong className="text-slate-700">{participantsCount} orang</strong></span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  // --- YEAR VIEW LOGIC ---
  const renderYearView = () => {
    const currentYear = selectedDate.getFullYear();
    const months = [
      "Januari", "Februari", "Mac", "April", "Mei", "Jun",
      "Julai", "Ogos", "September", "Oktober", "November", "Disember"
    ];

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 bg-slate-50/50 p-6 border border-gray-200 rounded-2xl animate-fade-in" id="cal-year-grid">
        {months.map((monthName, monthIndex) => {
          const firstDay = new Date(currentYear, monthIndex, 1);
          // Map Sunday=0, Monday=1 to Monday=0, Sunday=6
          let startDayOfWeek = firstDay.getDay() - 1;
          if (startDayOfWeek === -1) startDayOfWeek = 6;

          const daysInMonth = new Date(currentYear, monthIndex + 1, 0).getDate();
          const daysArr = Array.from({ length: daysInMonth }, (_, i) => i + 1);
          const emptySlots = Array.from({ length: startDayOfWeek }, (_, i) => i);

          return (
            <div key={monthIndex} className="bg-white p-4 border border-gray-150 rounded-xl shadow-2xs flex flex-col justify-between">
              {/* Mini Header */}
              <button
                onClick={() => {
                  const d = new Date(selectedDate);
                  d.setMonth(monthIndex);
                  setSelectedDate(d);
                  setCurrentView("month");
                }}
                className="text-xs font-bold text-slate-800 hover:text-orange-600 hover:underline transition-all text-left mb-3 pb-1.5 border-b border-slate-100 flex justify-between items-center w-full cursor-pointer"
              >
                <span>{monthName}</span>
                <span className="text-[10px] text-slate-400 font-mono font-normal">Lihat →</span>
              </button>

              {/* Days of Week label */}
              <div className="grid grid-cols-7 gap-1 text-center text-[9px] font-mono font-bold text-slate-400 mb-1.5 uppercase">
                <span>Is</span>
                <span>Se</span>
                <span>Ra</span>
                <span>Kh</span>
                <span>Ju</span>
                <span>Sa</span>
                <span>Ah</span>
              </div>

              {/* Days Grid */}
              <div className="grid grid-cols-7 gap-1 text-center justify-items-center">
                {emptySlots.map((_, i) => (
                  <div key={`empty-${i}`} className="h-7 w-7" />
                ))}
                {daysArr.map((dayNum) => {
                  const ymd = getLocalYmd(currentYear, monthIndex, dayNum);
                  const isToday = ymd === getLocalYmdFromDate(new Date());
                  const isSelected = ymd === getLocalYmdFromDate(selectedDate);
                  const dayEvents = activeActivities.filter((act) =>
                    isDateInActivityRange(ymd, act.start_datetime, act.end_datetime)
                  );
                  const dayHolidays = getHolidaysForDate(ymd);
                  const hasHolidays = dayHolidays.length > 0;
                  const hasEvents = dayEvents.length > 0;

                  return (
                    <div
                      key={dayNum}
                      onClick={() => {
                        const d = new Date(currentYear, monthIndex, dayNum);
                        setSelectedDate(d);
                        setCurrentView("day");
                      }}
                      className={`h-7 w-7 text-[10px] font-sans rounded-full flex flex-col items-center justify-center relative cursor-pointer transition-all hover:scale-115 ${
                        isToday
                          ? "bg-orange-600 text-white font-bold shadow-xs"
                          : isSelected
                          ? "bg-slate-800 text-white font-bold"
                          : hasHolidays
                          ? "bg-red-50 text-red-700 font-bold border border-red-200 hover:bg-red-100"
                          : hasEvents
                          ? "bg-orange-50 text-orange-700 font-bold border border-orange-150 hover:bg-orange-100"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                      title={`${dayNum} ${monthName}: ${hasHolidays ? `[HARI KELEPASAN AM] ${dayHolidays.map(h => h.holiday_name).join(', ')}. ` : ''}${dayEvents.length} Aktiviti. Klik untuk lihat perincian.`}
                    >
                      <span>{dayNum}</span>
                      {hasHolidays && !isToday && !isSelected && (
                        <span className="absolute top-0.5 right-0.5 h-1.5 w-1.5 rounded-full bg-red-600" />
                      )}
                      {hasEvents && !isToday && !isSelected && (
                        <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-orange-500" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // Range text for header
  const getHeaderRangeText = () => {
    const locale = language === "en" ? "en-US" : "ms-MY";
    if (currentView === "year") {
      return language === "en" ? `Year ${selectedDate.getFullYear()}` : `Tahun ${selectedDate.getFullYear()}`;
    }
    if (currentView === "month") {
      return selectedDate.toLocaleDateString(locale, { month: "long", year: "numeric" });
    } else if (currentView === "week") {
      const start = new Date(selectedDate);
      const day = start.getDay();
      const diff = start.getDate() - day + (day === 0 ? -6 : 1);
      start.setDate(diff);

      const end = new Date(start);
      end.setDate(start.getDate() + 6);

      const options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
      return `${start.toLocaleDateString(locale, options)} - ${end.toLocaleDateString(locale, { ...options, year: "numeric" })}`;
    } else {
      return selectedDate.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    }
  };

  return (
    <div className="space-y-6" id="spp-shared-calendar-root">
      {/* Calendar Controller Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 border border-gray-200 rounded-xl shadow-xs" id="cal-controls-container">
        {/* Navigations */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrev}
            className="h-9 w-9 flex items-center justify-center rounded-lg border border-gray-200 text-slate-600 hover:bg-slate-50 transition-colors"
            id="cal-btn-prev"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={handleToday}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-200 text-slate-700 hover:bg-slate-50 transition-colors"
            id="cal-btn-today"
          >
            {t.today}
          </button>
          <button
            onClick={handleNext}
            className="h-9 w-9 flex items-center justify-center rounded-lg border border-gray-200 text-slate-600 hover:bg-slate-50 transition-colors"
            id="cal-btn-next"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <h2 className="text-base font-bold text-slate-800 ml-2 font-sans" id="cal-current-range-text">
            {getHeaderRangeText()}
          </h2>
        </div>

        {/* View Toggle */}
        <div className="flex items-center rounded-lg bg-slate-100 p-0.5 border border-slate-200/50" id="cal-view-toggles">
          <button
            onClick={() => setCurrentView("year")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              currentView === "year"
                ? "bg-white text-slate-900 shadow-xs font-bold"
                : "text-slate-500 hover:text-slate-900"
            }`}
            id="cal-toggle-year"
          >
            {t.yearly || t.viewYear || "Tahunan"}
          </button>
          <button
            onClick={() => setCurrentView("month")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              currentView === "month"
                ? "bg-white text-slate-900 shadow-xs font-bold"
                : "text-slate-500 hover:text-slate-900"
            }`}
            id="cal-toggle-month"
          >
            {t.monthly || t.viewMonth || "Bulanan"}
          </button>
          <button
            onClick={() => setCurrentView("week")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              currentView === "week"
                ? "bg-white text-slate-900 shadow-xs font-bold"
                : "text-slate-500 hover:text-slate-900"
            }`}
            id="cal-toggle-week"
          >
            {t.weekly || t.viewWeek || "Mingguan"}
          </button>
          <button
            onClick={() => setCurrentView("day")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              currentView === "day"
                ? "bg-white text-slate-900 shadow-xs font-bold"
                : "text-slate-500 hover:text-slate-900"
            }`}
            id="cal-toggle-day"
          >
            {t.daily || t.viewDay || "Harian"}
          </button>
        </div>
      </div>

      {/* Calendar Canvas rendering */}
      <div id="cal-canvas">
        {currentView === "year" && renderYearView()}
        {currentView === "month" && renderMonthView()}
        {currentView === "week" && renderWeekView()}
        {currentView === "day" && renderDayView()}
      </div>

      {/* Category Legends Section */}
      <div className="bg-white p-5 border border-gray-200 rounded-xl shadow-xs" id="cal-legend-container">
        <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
          <List className="h-3.5 w-3.5" />
          {t.categoryLegend}
        </h4>
        <div className="flex flex-wrap gap-x-6 gap-y-2.5" id="cal-legend-list">
          {activity_categories.map((cat) => (
            <div key={cat.id} className="flex items-center gap-2 text-xs">
              <span className="h-3 w-3 rounded-xs shadow-2xs border border-white" style={{ backgroundColor: cat.color_code }} />
              <span className="text-slate-600 font-medium">{cat.category_name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
