import React, { useState, useEffect, useRef } from "react";
import { SppDatabase, Activity, Employee, ActivityCategory } from "../types";
import { Calendar, X, Clock, MapPin, Users, HelpCircle, AlertTriangle, Shield, Search, UserPlus, Check, ChevronDown, ChevronUp } from "lucide-react";
import { useLanguage } from "../i18n";

interface ActivityModalProps {
  db: SppDatabase;
  activityToEdit?: Activity; // Passed when editing
  initialDateYmd?: string;   // Preselected date from calendar click
  onClose: () => void;
  onSave: (activityData: {
    title: string;
    category_id: string;
    organizer: string;
    location: string;
    start_datetime: string;
    end_datetime: string;
    participant_ids: string[];
    created_by_employee_id?: string;
    updated_by_employee_id?: string;
  }) => Promise<void>;
}

export default function ActivityModal({ db, activityToEdit, initialDateYmd, onClose, onSave }: ActivityModalProps) {
  const { t } = useLanguage();
  const { activity_categories, employees, activity_participants } = db;


  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [organizer, setOrganizer] = useState("");
  const [location, setLocation] = useState("");

  // Dates & Times split
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("");

  // Officers Attending
  const [selectedOfficerIds, setSelectedOfficerIds] = useState<string[]>([]);
  const [officerSearch, setOfficerSearch] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [showFullDirectory, setShowFullDirectory] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Click outside listener for autocomplete dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Creator / Modifier select
  const [actingOfficerId, setActingOfficerId] = useState("");

  // Error State
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Initialize fields on mount or change
  useEffect(() => {
    if (activityToEdit) {
      setTitle(activityToEdit.title);
      setCategoryId(activityToEdit.category_id);
      setOrganizer(activityToEdit.organizer);
      setLocation(activityToEdit.location);

      // Split Start Date/Time
      const startParts = activityToEdit.start_datetime.split("T");
      setStartDate(startParts[0]);
      setStartTime(startParts[1] ? startParts[1].slice(0, 5) : "08:00");

      // Split End Date/Time
      const endParts = activityToEdit.end_datetime.split("T");
      setEndDate(endParts[0]);
      setEndTime(endParts[1] ? endParts[1].slice(0, 5) : "17:00");

      // Set Attending Officers
      const currentParticipants = activity_participants
        .filter((p) => p.activity_id === activityToEdit.id)
        .map((p) => p.employee_id);
      setSelectedOfficerIds(currentParticipants);

      // Acting officer for update: default to Leon (e3)
      setActingOfficerId(activityToEdit.updated_by_employee_id || employees[0]?.id || "");
    } else {
      // Default creation state
      const now = new Date();
      const formatYmd = (d: Date) => {
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
      };
      const defaultYmd = initialDateYmd || formatYmd(now);
      
      setTitle("");
      setCategoryId(activity_categories[0]?.id || "");
      setOrganizer("");
      setLocation("");
      setStartDate(defaultYmd);
      setStartTime("08:00");
      setEndDate(defaultYmd);
      setEndTime("17:00");
      setSelectedOfficerIds([]);
      setActingOfficerId(employees[0]?.id || "");
    }
    setValidationError(null);
  }, [activityToEdit, initialDateYmd, activity_categories, employees, activity_participants]);

  // Multiselect officer toggle
  const toggleOfficer = (id: string) => {
    setSelectedOfficerIds((prev) =>
      prev.includes(id) ? prev.filter((oid) => oid !== id) : [...prev, id]
    );
  };

  const selectAllOfficers = () => {
    setSelectedOfficerIds(employees.map((e) => e.id));
  };

  const clearAllOfficers = () => {
    setSelectedOfficerIds([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    // Basic Validation
    if (!title.trim()) {
      setValidationError("Sila masukkan tajuk aktiviti.");
      return;
    }
    if (!categoryId) {
      setValidationError("Sila pilih kategori aktiviti.");
      return;
    }
    if (!startDate || !startTime || !endDate || !endTime) {
      setValidationError("Sila tentukan tarikh dan masa yang lengkap.");
      return;
    }

    // Date logical validation
    const startObj = new Date(`${startDate}T${startTime}`);
    const endObj = new Date(`${endDate}T${endTime}`);
    if (endObj <= startObj) {
      setValidationError("Masa tamat aktiviti mestilah selepas masa mula aktiviti.");
      return;
    }

    const defaultOfficerId = actingOfficerId || employees[0]?.id || "e3";

    setIsSaving(true);
    try {
      const startIso = `${startDate}T${startTime}`;
      const endIso = `${endDate}T${endTime}`;

      const payload: any = {
        title: title.trim(),
        category_id: categoryId,
        organizer: organizer.trim(),
        location: location.trim(),
        start_datetime: startIso,
        end_datetime: endIso,
        participant_ids: selectedOfficerIds,
      };

      if (activityToEdit) {
        payload.updated_by_employee_id = defaultOfficerId;
      } else {
        payload.created_by_employee_id = defaultOfficerId;
      }

      await onSave(payload);
      onClose();
    } catch (err: any) {
      setValidationError(err.message || "Gagal menyimpan rekod aktiviti.");
    } finally {
      setIsSaving(false);
    }
  };

  // Filter officers based on search query
  const filteredEmployees = employees.filter((e) =>
    e.full_name.toLowerCase().includes(officerSearch.toLowerCase()) ||
    e.position.toLowerCase().includes(officerSearch.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="activity-modal-root">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xl max-w-xl w-full overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-200 bg-slate-50/80 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-700">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 font-sans leading-none">
                {activityToEdit ? t.editActivityTitle : t.addActivityTitle}
              </h3>
              <p className="text-[10px] text-slate-400 font-mono mt-1 uppercase tracking-wider">
                {t.sector}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-lg hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto custom-scrollbar flex-1 p-6 space-y-4 font-sans text-xs text-slate-700">
          
          {/* Validation Alert */}
          {validationError && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg flex items-start gap-2.5 animate-fade-in">
              <AlertTriangle className="h-4.5 w-4.5 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1 font-medium">{validationError}</div>
            </div>
          )}

          {/* Section 1: Main info */}
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="block font-bold text-slate-600 font-mono uppercase tracking-wide">
                {t.titleLabel} *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t.titlePlaceholder}
                className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 font-semibold"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block font-bold text-slate-600 font-mono uppercase tracking-wide">
                  {t.categoryLabel} *
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                  required
                >
                  <option value="" disabled>{t.selectCategory}</option>
                  {activity_categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.category_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-slate-600 font-mono uppercase tracking-wide">
                  {t.organizerLabel} *
                </label>
                <input
                  type="text"
                  value={organizer}
                  onChange={(e) => setOrganizer(e.target.value)}
                  placeholder={t.organizerPlaceholder}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block font-bold text-slate-600 font-mono uppercase tracking-wide flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> {t.locationLabel}
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={t.locationInputPlaceholder}
                className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
              />
            </div>
          </div>

          {/* Section 2: Datetimes */}
          <div className="border-t border-gray-100 pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" /> {t.dateTimeSection}
              </h4>
              <span className="text-[10px] text-slate-400 italic font-sans">
                {t.manualChangeNote}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Start Schedule */}
              <div className="p-3 bg-slate-50 border border-slate-200/50 rounded-lg space-y-2">
                <span className="block text-[10px] font-bold text-slate-500 font-mono uppercase">{t.startDateTimeLabel}</span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => {
                      const newStart = e.target.value;
                      if (!endDate || endDate === startDate || endDate < newStart) {
                        setEndDate(newStart);
                      }
                      setStartDate(newStart);
                    }}
                    className="rounded border border-gray-300 px-2 py-1 focus:border-orange-500 text-slate-800 font-medium"
                    required
                  />
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="rounded border border-gray-300 px-2 py-1 focus:border-orange-500 text-slate-800 font-medium"
                    required
                  />
                </div>
              </div>

              {/* End Schedule */}
              <div className="p-3 bg-slate-50 border border-slate-200/50 rounded-lg space-y-2">
                <span className="block text-[10px] font-bold text-slate-500 font-mono uppercase">{t.endDateTimeLabel}</span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={endDate}
                    min={startDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="rounded border border-gray-300 px-2 py-1 focus:border-orange-500 text-slate-800 font-medium"
                    required
                  />
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="rounded border border-gray-300 px-2 py-1 focus:border-orange-500 text-slate-800 font-medium"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Officer Selection with Alphabet Autocomplete */}
          <div className="border-t border-gray-100 pt-4 space-y-3">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-1">
              <h4 className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" /> {t.officerSelectSection} *
              </h4>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={selectAllOfficers}
                  className="text-[10px] font-semibold text-orange-600 hover:text-orange-700 bg-orange-50 px-2 py-0.5 rounded transition-colors"
                >
                  {t.selectAll}
                </button>
                <button
                  type="button"
                  onClick={clearAllOfficers}
                  className="text-[10px] font-semibold text-slate-500 hover:text-slate-700 bg-slate-100 px-2 py-0.5 rounded transition-colors"
                >
                  {t.clear}
                </button>
              </div>
            </div>

            {/* Autocomplete Input Search Container */}
            <div className="relative" ref={searchRef}>
              <div className="relative flex items-center">
                <Search className="absolute left-3 h-4 w-4 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={officerSearch}
                  onFocus={() => setIsSearchFocused(true)}
                  onChange={(e) => {
                    setOfficerSearch(e.target.value);
                    setIsSearchFocused(true);
                  }}
                  placeholder={t.searchOfficerPlaceholder}
                  className="w-full pl-9 pr-8 py-2 text-xs bg-white rounded-xl border border-gray-300 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 shadow-2xs text-slate-800 placeholder:text-slate-400 font-medium"
                />
                {officerSearch && (
                  <button
                    type="button"
                    onClick={() => setOfficerSearch("")}
                    className="absolute right-2.5 text-slate-400 hover:text-slate-600 p-0.5"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Suggestions Dropdown Popover */}
              {isSearchFocused && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-gray-200 rounded-xl shadow-xl z-30 max-h-56 overflow-y-auto custom-scrollbar divide-y divide-gray-100 animate-in fade-in slide-in-from-top-1">
                  {employees
                    .filter((emp) =>
                      officerSearch.trim() === "" ||
                      emp.full_name.toLowerCase().includes(officerSearch.toLowerCase()) ||
                      emp.position.toLowerCase().includes(officerSearch.toLowerCase())
                    )
                    .map((emp) => {
                      const isSelected = selectedOfficerIds.includes(emp.id);
                      return (
                        <button
                          key={emp.id}
                          type="button"
                          onClick={() => {
                            toggleOfficer(emp.id);
                            setOfficerSearch("");
                            setIsSearchFocused(true);
                          }}
                          className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between hover:bg-orange-50/70 transition-colors group ${
                            isSelected ? "bg-orange-50/40" : ""
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className={`h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                              isSelected ? "bg-orange-600 text-white" : "bg-slate-100 text-slate-600 group-hover:bg-orange-200 group-hover:text-orange-900"
                            }`}>
                              {emp.full_name.charAt(0)}
                            </div>
                            <div className="truncate">
                              <p className={`font-semibold text-xs truncate ${isSelected ? "text-orange-950 font-bold" : "text-slate-800"}`}>
                                {emp.full_name}
                              </p>
                              <p className="text-[10px] text-slate-400 truncate leading-none mt-0.5">
                                {emp.position}
                              </p>
                            </div>
                          </div>
                          {isSelected ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-orange-700 bg-orange-100/80 px-2 py-0.5 rounded-full shrink-0">
                              <Check className="h-3 w-3" /> {t.selected}
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-400 group-hover:text-orange-600 font-medium shrink-0 flex items-center gap-1">
                              <UserPlus className="h-3 w-3" /> {t.add}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  {employees.filter((emp) =>
                    officerSearch.trim() === "" ||
                    emp.full_name.toLowerCase().includes(officerSearch.toLowerCase()) ||
                    emp.position.toLowerCase().includes(officerSearch.toLowerCase())
                  ).length === 0 && (
                    <div className="p-4 text-center text-slate-400 text-xs italic">
                      {t.noOfficerFound} "{officerSearch}"
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Selected Officers Badges Display */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                <span>{t.addedOfficers} ({selectedOfficerIds.length}):</span>
                {selectedOfficerIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowFullDirectory(!showFullDirectory)}
                    className="text-orange-600 hover:underline text-[10px] flex items-center gap-1 font-semibold"
                  >
                    {showFullDirectory ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                    {showFullDirectory ? t.hideFullList : t.showFullList}
                  </button>
                )}
              </div>

              {selectedOfficerIds.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 p-2.5 bg-slate-50 border border-slate-200/80 rounded-xl max-h-32 overflow-y-auto custom-scrollbar">
                  {selectedOfficerIds.map((id) => {
                    const emp = employees.find((e) => e.id === id);
                    if (!emp) return null;
                    return (
                      <div
                        key={emp.id}
                        className="inline-flex items-center gap-1.5 bg-white border border-orange-200 text-slate-800 px-2.5 py-1 rounded-lg text-xs shadow-2xs group hover:border-orange-300 transition-colors"
                      >
                        <span className="w-4 h-4 rounded-full bg-orange-100 text-orange-800 text-[9px] font-bold flex items-center justify-center shrink-0">
                          {emp.full_name.charAt(0)}
                        </span>
                        <span className="font-semibold text-slate-800 leading-none">{emp.full_name}</span>
                        <button
                          type="button"
                          onClick={() => toggleOfficer(emp.id)}
                          className="ml-0.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded p-0.5 transition-colors"
                          title={`Keluarkan ${emp.full_name}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-3 bg-amber-50/60 border border-amber-200/60 rounded-xl text-slate-600 text-[11px] flex items-center gap-2">
                  <UserPlus className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>{t.searchOfficerInstruction}</span>
                </div>
              )}
            </div>

            {/* Optional Full Directory Checklist view */}
            {showFullDirectory && (
              <div className="border border-gray-200 rounded-xl overflow-hidden bg-white mt-2 animate-in fade-in">
                <div className="p-2 bg-slate-50 border-b border-gray-100 text-[10px] font-bold text-slate-500 uppercase font-mono">
                  {t.fullDirectoryList}
                </div>
                <div className="max-h-40 overflow-y-auto custom-scrollbar p-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {employees.map((emp) => {
                    const isChecked = selectedOfficerIds.includes(emp.id);
                    return (
                      <div
                        key={emp.id}
                        onClick={() => toggleOfficer(emp.id)}
                        className={`flex items-center gap-2 py-1 px-2 rounded-lg cursor-pointer transition-colors ${
                          isChecked ? "bg-orange-50 border border-orange-200/60" : "hover:bg-slate-50"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="rounded border-gray-300 text-orange-600 focus:ring-orange-500 h-3.5 w-3.5 cursor-pointer"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-slate-800 leading-tight truncate text-xs">{emp.full_name}</p>
                          <p className="text-[10px] text-slate-400 truncate leading-none mt-0.5">{emp.position}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Form Footer Actions */}
          <div className="pt-4 border-t border-gray-100 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold rounded-lg border border-gray-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
              disabled={isSaving}
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-semibold rounded-lg bg-orange-600 text-white hover:bg-orange-700 transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer"
              disabled={isSaving}
            >
              {isSaving ? t.saving : activityToEdit ? t.editActivityTitle : t.saveActivity}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
