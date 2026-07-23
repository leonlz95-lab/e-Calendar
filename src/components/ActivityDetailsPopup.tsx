import React, { useState } from "react";
import { SppDatabase, Activity, ActivityCategory, Employee } from "../types";
import { Calendar, MapPin, Clock, Users, X, Edit, Trash2, Shield, AlertTriangle } from "lucide-react";
import { useLanguage } from "../i18n";

interface ActivityDetailsPopupProps {
  db: SppDatabase;
  activity: Activity;
  onClose: () => void;
  onEdit: (activity: Activity) => void;
  onDelete: (id: string, deleterId: string) => Promise<void>;
}

export default function ActivityDetailsPopup({ db, activity, onClose, onEdit, onDelete }: ActivityDetailsPopupProps) {
  const { t } = useLanguage();
  const { activity_categories, employees, activity_participants } = db;
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedDeleterId, setSelectedDeleterId] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);


  // Lookups
  const category = activity_categories.find((c) => c.id === activity.category_id);
  const creator = employees.find((e) => e.id === activity.created_by_employee_id);
  const updater = activity.updated_by_employee_id
    ? employees.find((e) => e.id === activity.updated_by_employee_id)
    : null;

  // Attending Officers details
  const participantIds = activity_participants
    .filter((p) => p.activity_id === activity.id)
    .map((p) => p.employee_id);
  
  const attendingOfficers = employees.filter((e) => participantIds.includes(e.id));

  // Helpers for Formatting
  const formatTime = (isoString: string) => {
    try {
      const parts = isoString.split("T");
      if (parts.length < 2) return "";
      const timeParts = parts[1].split(":");
      const hour = parseInt(timeParts[0]);
      const min = timeParts[1];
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

  const handleDelete = async () => {
    if (!selectedDeleterId) return;
    setIsDeleting(true);
    try {
      await onDelete(activity.id, selectedDeleterId);
      onClose();
    } catch (err) {
      console.error(err);
      alert("Gagal memadam aktiviti ini.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-40 animate-fade-in" id="activity-details-modal">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Banner with category color */}
        <div className="h-2.5 w-full shrink-0" style={{ backgroundColor: category?.color_code || "#64748b" }} />

        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-start gap-4 shrink-0">
          <div className="space-y-1.5 flex-1">
            <span
              className="inline-flex items-center rounded-sm px-2.5 py-0.5 text-[10px] font-semibold text-white tracking-wide shadow-2xs"
              style={{ backgroundColor: category?.color_code || "#64748b" }}
            >
              {category?.category_name || t.noCategory}
            </span>
            <h3 className="text-lg font-bold text-slate-900 leading-snug font-sans">
              {activity.title}
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-lg hover:bg-slate-50 cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body Contents */}
        <div className="p-6 overflow-y-auto custom-scrollbar space-y-5 flex-1 font-sans text-xs text-slate-700">
          
          {/* Section 1: When & Where */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50/50 border border-slate-200/40 p-4 rounded-xl">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {t.dateTimeLabel}
              </span>
              <p className="font-semibold text-slate-900">
                {formatDate(activity.start_datetime)} - {formatDate(activity.end_datetime)}
              </p>
              <p className="text-slate-500 text-[11px] font-medium">
                {formatTime(activity.start_datetime)} {t.toTime} {formatTime(activity.end_datetime)}
              </p>
            </div>
            
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> {t.locationVenueLabel}
              </span>
              <p className="font-semibold text-slate-900">
                {activity.location || t.noLocationSet}
              </p>
              <p className="text-slate-500 text-[11px] font-medium">
                {t.organizerLabel}: {activity.organizer || "Sektor Perancangan"}
              </p>
            </div>
          </div>

          {/* Section 2: Officers attending */}
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono flex items-center gap-1.5 border-b border-gray-100 pb-1.5">
              <Users className="h-3.5 w-3.5" /> {t.officersAttendingLabel} ({attendingOfficers.length})
            </span>
            <div className="flex flex-wrap gap-1.5 max-h-[140px] overflow-y-auto custom-scrollbar p-0.5">
              {attendingOfficers.length === 0 ? (
                <p className="text-slate-400 italic">{t.noOfficersRegistered}</p>
              ) : (
                attendingOfficers.map((emp) => (
                  <span
                    key={emp.id}
                    className="inline-flex items-center rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-1 text-slate-700 font-medium font-sans hover:bg-slate-200 transition-colors cursor-default"
                  >
                    {emp.full_name}
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Section 3: Trace metadata (Created / Updated) */}
          <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-4 text-[11px]">
            <div className="space-y-0.5 text-slate-500">
              <span className="block font-mono font-bold text-[9px] uppercase tracking-wider text-slate-400">{t.registeredByLabel}:</span>
              <strong className="text-slate-800 block truncate">{creator ? creator.full_name : "Sistem Utama"}</strong>
              <span className="text-[10px] block font-mono">{formatDate(activity.created_at)} {formatTime(activity.created_at)}</span>
            </div>

            {updater && (
              <div className="space-y-0.5 text-slate-500">
                <span className="block font-mono font-bold text-[9px] uppercase tracking-wider text-slate-400">{t.updatedByLabel}:</span>
                <strong className="text-slate-800 block truncate">{updater.full_name}</strong>
                <span className="text-[10px] block font-mono">{formatDate(activity.updated_at)} {formatTime(activity.updated_at)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer / Action controls */}
        <div className="px-6 py-4.5 bg-slate-50 border-t border-gray-100 flex justify-between items-center shrink-0" id="details-footer-actions">
          {/* Soft Delete Trigger */}
          <button
            onClick={() => {
              setSelectedDeleterId(employees[0]?.id || "");
              setShowDeleteConfirm(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 hover:text-rose-700 transition-all shadow-2xs cursor-pointer"
            id="details-btn-delete"
          >
            <Trash2 className="h-4 w-4" />
            {t.deleteActivity}
          </button>

          <div className="flex gap-2">
            <button
              onClick={() => {
                onClose();
                onEdit(activity);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-orange-700 bg-orange-50 border border-orange-200 rounded-lg hover:bg-orange-100 transition-all shadow-2xs cursor-pointer"
              id="details-btn-edit"
            >
              <Edit className="h-4 w-4" />
              {t.updateActivity}
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-gray-200 rounded-lg hover:bg-slate-50 transition-all cursor-pointer"
            >
              {t.close}
            </button>
          </div>
        </div>

      </div>

      {/* --- FLOATING SECURE DELETE CONFIRM OVERLAY --- */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="delete-security-overlay">
          <div className="bg-white rounded-xl border border-gray-200 shadow-2xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="h-10 w-10 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 shrink-0">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 font-sans leading-none">{t.deleteConfirmTitle}</h4>
                <p className="text-xs text-slate-500 font-sans mt-1">{t.confirmOfficerIdentity}</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed font-sans">
              {(t.deleteConfirmMsg || 'Tindakan ini akan memadam rekod aktiviti "{title}".').replace("{title}", activity.title)}
            </p>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wider flex items-center gap-1">
                <Shield className="h-3.5 w-3.5" /> {t.deletedByOfficerLabel}:
              </label>
              <select
                value={selectedDeleterId}
                onChange={(e) => setSelectedDeleterId(e.target.value)}
                className="w-full text-xs rounded-lg border border-gray-300 px-3 py-2.5 focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                required
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.full_name} ({emp.position})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-gray-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                disabled={isDeleting}
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition-colors shadow-2xs flex items-center gap-1 cursor-pointer"
                disabled={isDeleting}
              >
                {isDeleting ? t.deleting : t.deleteRecord}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
