import React, { useState } from "react";
import { SppDatabase, Employee, Division, ActivityCategory } from "../types";
import {
  addEmployee,
  updateEmployee,
  deleteEmployee,
  addDivision,
  updateDivision,
  deleteDivision,
  addCategory,
  updateCategory,
  deleteCategory,
} from "../lib/api";
import { Settings, Users, Landmark, Tag, Plus, Edit2, Trash2, X, AlertTriangle, Check, Lock, Eye, EyeOff } from "lucide-react";
import { useLanguage } from "../i18n";

interface SettingsViewProps {
  db: SppDatabase;
  onRefresh: () => void;
}

type SettingsTab = "officers" | "divisions" | "categories";

export default function SettingsView({ db, onRefresh }: SettingsViewProps) {
  const { t } = useLanguage();
  const { employees, divisions, activity_categories, activities } = db;
  const [activeTab, setActiveTab] = useState<SettingsTab>("officers");


  // Admin Access Control States (Password: 12345)
  // Keadaan kebenaran disimpan dalam komponen sahaja agar jika pengguna menukar tetapan/pindah tab atau menutup laman, mereka wajib memasukkan kata laluan semula.
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [passError, setPassError] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === "12345") {
      setIsAuthorized(true);
      setPassError(false);
      setPasswordInput("");
    } else {
      setPassError(true);
    }
  };

  const handleLock = () => {
    setIsAuthorized(false);
  };

  // Error/Success Notification State
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Modal / Form States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Delete Confirmation State
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleteType, setDeleteType] = useState<"officer" | "division" | "category" | null>(null);

  // Form Field States
  // Officer form
  const [fullName, setFullName] = useState("");
  const [position, setPosition] = useState("");
  const [divisionId, setDivisionId] = useState("");

  // Division form
  const [divisionName, setDivisionName] = useState("");

  // Category form
  const [categoryName, setCategoryName] = useState("");
  const [colorCode, setColorCode] = useState("#2563EB");

  // Current logged in officer acting as modifier for audit logs
  const [currentModifierId, setCurrentModifierId] = useState<string>(() => employees[0]?.id || "e3");

  const triggerSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const triggerError = (msg: string) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(null), 6000);
  };

  // Close form resets
  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setFullName("");
    setPosition("");
    setDivisionId("");
    setDivisionName("");
    setCategoryName("");
    setColorCode("#2563EB");
  };

  // --- ACTIONS: OFFICERS ---
  const handleOpenOfficerAdd = () => {
    closeForm();
    setDivisionId(divisions[0]?.id || "");
    setIsFormOpen(true);
  };

  const handleOpenOfficerEdit = (emp: Employee) => {
    closeForm();
    setEditingId(emp.id);
    setFullName(emp.full_name);
    setPosition(emp.position);
    setDivisionId(emp.division_id);
    setIsFormOpen(true);
  };

  const handleSaveOfficer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !position.trim() || !divisionId) {
      triggerError("Sila isi semua ruangan maklumat pegawai.");
      return;
    }

    try {
      if (editingId) {
        await updateEmployee(editingId, {
          full_name: fullName.trim(),
          position: position.trim(),
          division_id: divisionId,
          updated_by: currentModifierId,
        });
        triggerSuccess(`Maklumat pegawai "${fullName}" berjaya dikemas kini.`);
      } else {
        await addEmployee({
          full_name: fullName.trim(),
          position: position.trim(),
          division_id: divisionId,
          updated_by: currentModifierId,
        });
        triggerSuccess(`Pegawai "${fullName}" berjaya didaftarkan.`);
      }
      onRefresh();
      closeForm();
    } catch (err: any) {
      triggerError(err.message || "Gagal menyimpan maklumat pegawai.");
    }
  };

  // --- ACTIONS: DIVISIONS ---
  const handleOpenDivisionAdd = () => {
    closeForm();
    setIsFormOpen(true);
  };

  const handleOpenDivisionEdit = (div: Division) => {
    closeForm();
    setEditingId(div.id);
    setDivisionName(div.division_name);
    setIsFormOpen(true);
  };

  const handleSaveDivision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!divisionName.trim()) {
      triggerError("Sila isi nama bahagian.");
      return;
    }

    try {
      if (editingId) {
        await updateDivision(editingId, {
          division_name: divisionName.trim(),
          updated_by: currentModifierId,
        });
        triggerSuccess(`Bahagian "${divisionName}" berjaya dikemas kini.`);
      } else {
        await addDivision({
          division_name: divisionName.trim(),
          updated_by: currentModifierId,
        });
        triggerSuccess(`Bahagian "${divisionName}" berjaya didaftarkan.`);
      }
      onRefresh();
      closeForm();
    } catch (err: any) {
      triggerError(err.message || "Gagal menyimpan maklumat bahagian.");
    }
  };

  // --- ACTIONS: CATEGORIES ---
  const handleOpenCategoryAdd = () => {
    closeForm();
    setIsFormOpen(true);
  };

  const handleOpenCategoryEdit = (cat: ActivityCategory) => {
    closeForm();
    setEditingId(cat.id);
    setCategoryName(cat.category_name);
    setColorCode(cat.color_code);
    setIsFormOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryName.trim() || !colorCode) {
      triggerError("Sila isi semua ruangan maklumat kategori.");
      return;
    }

    try {
      if (editingId) {
        await updateCategory(editingId, {
          category_name: categoryName.trim(),
          color_code: colorCode,
          updated_by: currentModifierId,
        });
        triggerSuccess(`Kategori "${categoryName}" berjaya dikemas kini.`);
      } else {
        await addCategory({
          category_name: categoryName.trim(),
          color_code: colorCode,
          updated_by: currentModifierId,
        });
        triggerSuccess(`Kategori "${categoryName}" berjaya ditambah.`);
      }
      onRefresh();
      closeForm();
    } catch (err: any) {
      triggerError(err.message || "Gagal menyimpan maklumat kategori.");
    }
  };

  // --- DELETE CONFIRMATION HANDLERS ---
  const triggerDeleteConfirm = (id: string, type: "officer" | "division" | "category") => {
    setDeleteConfirmId(id);
    setDeleteType(type);
  };

  const cancelDelete = () => {
    setDeleteConfirmId(null);
    setDeleteType(null);
  };

  const executeDelete = async () => {
    if (!deleteConfirmId || !deleteType) return;

    try {
      if (deleteType === "officer") {
        await deleteEmployee(deleteConfirmId, currentModifierId);
        triggerSuccess("Pegawai berjaya dipadam daripada direktori.");
      } else if (deleteType === "division") {
        await deleteDivision(deleteConfirmId, currentModifierId);
        triggerSuccess("Bahagian berjaya dipadam daripada senarai.");
      } else if (deleteType === "category") {
        await deleteCategory(deleteConfirmId, currentModifierId);
        triggerSuccess("Kategori aktiviti berjaya dipadam.");
      }
      onRefresh();
      cancelDelete();
    } catch (err: any) {
      triggerError(err.message || "Pencegahan Padam: Rekod ini masih digunakan oleh data sistem yang lain.");
      cancelDelete();
    }
  };

  // Helpers to get visual division names
  const getDivisionName = (divId: string) => {
    return divisions.find((d) => d.id === divId)?.division_name || "Tiada Bahagian";
  };

  if (!isAuthorized) {
    return (
      <div className="space-y-6" id="spp-settings-root">
        {/* Title Header */}
        <div className="border-b border-gray-200 pb-5">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 font-sans flex items-center gap-2" id="settings-title">
            <Settings className="h-6 w-6 text-orange-600" />
            {t.settingsTitle}
          </h1>
          <p className="text-sm text-slate-500 font-sans mt-1" id="settings-subtitle">
            {t.settingsSubtitle}
          </p>
        </div>

        {/* Lock Screen */}
        <div className="max-w-md mx-auto my-12 bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden p-8 space-y-6 animate-fade-in" id="settings-lock-screen">
          <div className="text-center space-y-3">
            <div className="mx-auto h-12 w-12 rounded-full bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600 shadow-2xs">
              <Lock className="h-6 w-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 font-sans">
                {t.adminRestricted || "Kebenaran Akses Pentadbir"}
              </h3>
              <p className="text-xs text-slate-500 font-sans mt-1">
                {t.enterAdminPasswordPrompt || "Sila masukkan kata laluan pentadbir sistem untuk mengakses tetapan pengurusan."}
              </p>
            </div>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wider">
                {t.adminPasswordLabel || "Kata Laluan Pentadbir"}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (passError) setPassError(false);
                  }}
                  placeholder={t.passwordPlaceholder || "Masukkan kata laluan pentadbir..."}
                  className={`w-full rounded-lg border px-3.5 py-2.5 text-xs focus:ring-1 transition-all pr-10 font-sans ${
                    passError
                      ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500 bg-rose-50/10 text-rose-900"
                      : "border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                  }`}
                  autoFocus
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {passError && (
                <p className="text-[10px] font-bold text-rose-600 font-sans mt-1 flex items-center gap-1 animate-fade-in">
                  <AlertTriangle className="h-3 w-3 text-rose-600" /> {t.invalidPassword || "Kata laluan tidak sah! Sila cuba lagi."}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full inline-flex justify-center items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors shadow-2xs cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
              {t.verifyAccess || "Sahkan Akses Pentadbir"}
            </button>
          </form>

          <div className="text-center pt-3 border-t border-gray-100">
            <p className="text-[10px] text-slate-400 font-mono">
              {t.adminHint || "* Hubungi Pentadbir Sistem jika anda memerlukan bantuan akses."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" id="spp-settings-root">
      {/* Title Header */}
      <div className="border-b border-gray-200 pb-5 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 font-sans flex items-center gap-2" id="settings-title">
            <Settings className="h-6 w-6 text-orange-600" />
            {t.settingsTitle || "Pengurusan Tetapan Sistem"}
          </h1>
          <p className="text-sm text-slate-500 font-sans mt-1" id="settings-subtitle">
            {t.settingsSubtitle || t.settingsSub || "Urus kategori aktiviti, bahagian dan tetapan data kalendar"}
          </p>
        </div>
        <button
          onClick={handleLock}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 border border-gray-200 hover:border-rose-200 rounded-lg transition-all shadow-3xs cursor-pointer"
        >
          <Lock className="h-3.5 w-3.5" />
          {t.lockAccess || "Kunci Akses"}
        </button>
      </div>

      {/* Notifications Displays */}
      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-start gap-3 shadow-2xs font-sans text-sm animate-fade-in" id="settings-err-notif">
          <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-bold">Amaran Sistem:</span> {errorMsg}
          </div>
          <button onClick={() => setErrorMsg(null)} className="text-rose-400 hover:text-rose-600">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-start gap-3 shadow-2xs font-sans text-sm animate-fade-in" id="settings-success-notif">
          <Check className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-bold">Berjaya:</span> {successMsg}
          </div>
          <button onClick={() => setSuccessMsg(null)} className="text-emerald-400 hover:text-emerald-600">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Settings Navigation Tabs & Acting Modifier Officer Selector */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-2.5 rounded-xl border border-gray-200 shadow-2xs" id="settings-tabs-container">
        <div className="flex flex-wrap gap-1 w-full md:w-auto">
          <button
            onClick={() => {
              setActiveTab("officers");
              closeForm();
            }}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeTab === "officers"
                ? "bg-orange-50 text-orange-700 border border-orange-200 shadow-3xs"
                : "text-slate-500 hover:text-slate-900"
            }`}
            id="tab-btn-officers"
          >
            <Users className="h-4 w-4" />
            {t.officerManagement || "Pengurusan Pegawai"}
          </button>
          <button
            onClick={() => {
              setActiveTab("divisions");
              closeForm();
            }}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeTab === "divisions"
                ? "bg-orange-50 text-orange-700 border border-orange-200 shadow-3xs"
                : "text-slate-500 hover:text-slate-900"
            }`}
            id="tab-btn-divisions"
          >
            <Landmark className="h-4 w-4" />
            {t.divisionManagement || "Pengurusan Bahagian"}
          </button>
          <button
            onClick={() => {
              setActiveTab("categories");
              closeForm();
            }}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeTab === "categories"
                ? "bg-orange-50 text-orange-700 border border-orange-200 shadow-3xs"
                : "text-slate-500 hover:text-slate-900"
            }`}
            id="tab-btn-categories"
          >
            <Tag className="h-4 w-4" />
            {t.categoryManagement || "Pengurusan Kategori"}
          </button>
        </div>

        {/* Acting Admin Officer Selector for Audit Compliance */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-200 text-xs w-full md:w-auto">
          <Users className="h-3.5 w-3.5 text-orange-600 shrink-0" />
          <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">{t.adminActingOfficer || "Pegawai Pengemaskini"}:</span>
          <select
            value={currentModifierId}
            onChange={(e) => setCurrentModifierId(e.target.value)}
            className="bg-white border border-gray-300 rounded px-2 py-1 text-xs font-medium text-slate-800 focus:outline-none focus:border-orange-500 cursor-pointer font-sans"
          >
            {employees
              .sort((a, b) => a.full_name.localeCompare(b.full_name))
              .map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.full_name} ({emp.position})
                </option>
              ))}
          </select>
        </div>
      </div>

      {/* Tab Workspaces */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-2xs overflow-hidden" id="settings-workspace">
        
        {/* --- OFFICERS WORKSPACE --- */}
        {activeTab === "officers" && (
          <div className="p-6 space-y-6" id="ws-officers">
            <div className="flex justify-between items-center gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 font-sans">{t.directoryTitle || "Direktori Pegawai Sektor"}</h3>
                <p className="text-xs text-slate-500 font-sans">{t.officerDirectorySub || "Daftar, kemas kini atau padam pegawai daripada direktori rasmi"}</p>
              </div>
              <button
                onClick={handleOpenOfficerAdd}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-orange-600 rounded-lg hover:bg-orange-700 transition-colors shadow-2xs cursor-pointer"
                id="btn-add-officer"
              >
                <Plus className="h-4 w-4" />
                {t.addOfficerBtn || "Tambah Pegawai"}
              </button>
            </div>

            {/* Officer list Table */}
            <div className="border border-gray-200 rounded-lg overflow-hidden" id="table-officers-container">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-mono tracking-wider text-left">
                  <tr>
                    <th className="px-6 py-3 font-semibold">{t.officerNameHeader || "Nama Pegawai"}</th>
                    <th className="px-6 py-3 font-semibold">{t.positionHeader || "Jawatan"}</th>
                    <th className="px-6 py-3 font-semibold">{t.divisionHeader || "Bahagian / Unit"}</th>
                    <th className="px-6 py-3 font-semibold text-right">{t.actionHeader || "Tindakan"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-slate-700 text-xs">
                  {employees
                    .sort((a, b) => a.full_name.localeCompare(b.full_name))
                    .map((emp) => (
                      <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 font-bold text-slate-900">{emp.full_name}</td>
                        <td className="px-6 py-4 font-medium">{emp.position}</td>
                        <td className="px-6 py-4 text-slate-500 font-medium">{getDivisionName(emp.division_id)}</td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <button
                            onClick={() => handleOpenOfficerEdit(emp)}
                            className="p-1 text-slate-400 hover:text-orange-600 transition-colors cursor-pointer"
                            title={t.edit || "Edit"}
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => triggerDeleteConfirm(emp.id, "officer")}
                            className="p-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                            title={t.delete || "Padam"}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- DIVISIONS WORKSPACE --- */}
        {activeTab === "divisions" && (
          <div className="p-6 space-y-6" id="ws-divisions">
            <div className="flex justify-between items-center gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 font-sans">{t.divisionsTab || "Senarai Bahagian & Unit"}</h3>
                <p className="text-xs text-slate-500 font-sans">{t.divisionListSub || "Kemaskini struktur organisasi Sektor Perancangan Pembangunan"}</p>
              </div>
              <button
                onClick={handleOpenDivisionAdd}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-orange-600 rounded-lg hover:bg-orange-700 transition-colors shadow-2xs cursor-pointer"
                id="btn-add-division"
              >
                <Plus className="h-4 w-4" />
                {t.addDivisionBtn || "Tambah Bahagian"}
              </button>
            </div>

            {/* Division list Table */}
            <div className="border border-gray-200 rounded-lg overflow-hidden" id="table-divisions-container">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-mono tracking-wider text-left">
                  <tr>
                    <th className="px-6 py-3 font-semibold">{t.divisionNameHeader || "Nama Bahagian / Unit"}</th>
                    <th className="px-6 py-3 font-semibold">{t.staffCountHeader || "Bilangan Kakitangan"}</th>
                    <th className="px-6 py-3 font-semibold text-right">{t.actionHeader || "Tindakan"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-slate-700 text-xs">
                  {divisions.map((div) => {
                    const empCount = employees.filter((e) => e.division_id === div.id).length;
                    return (
                      <tr key={div.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 font-bold text-slate-900">{div.division_name}</td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 border">
                            {empCount} {t.personCountSuffix || "Orang"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <button
                            onClick={() => handleOpenDivisionEdit(div)}
                            className="p-1 text-slate-400 hover:text-orange-600 transition-colors cursor-pointer"
                            title={t.edit || "Edit"}
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => triggerDeleteConfirm(div.id, "division")}
                            className="p-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                            title={t.delete || "Padam"}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- CATEGORIES WORKSPACE --- */}
        {activeTab === "categories" && (
          <div className="p-6 space-y-6" id="ws-categories">
            <div className="flex justify-between items-center gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 font-sans">{t.categoriesTab || "Kategori Aktiviti Kalendar"}</h3>
                <p className="text-xs text-slate-500 font-sans">{t.categoryListSub || "Konfigurasi label dan warna pengekodan bagi aktiviti-aktiviti sektor"}</p>
              </div>
              <button
                onClick={handleOpenCategoryAdd}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-orange-600 rounded-lg hover:bg-orange-700 transition-colors shadow-2xs cursor-pointer"
                id="btn-add-category"
              >
                <Plus className="h-4 w-4" />
                {t.addCategoryBtn || "Tambah Kategori"}
              </button>
            </div>

            {/* Category list Table */}
            <div className="border border-gray-200 rounded-lg overflow-hidden" id="table-categories-container">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-mono tracking-wider text-left">
                  <tr>
                    <th className="px-6 py-3 font-semibold">{t.categoryName || "Nama Kategori"}</th>
                    <th className="px-6 py-3 font-semibold">{t.colorLabelHeader || "Warna Label"}</th>
                    <th className="px-6 py-3 font-semibold text-right">{t.actionHeader || "Tindakan"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-slate-700 text-xs">
                  {activity_categories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-900">
                        <span
                          className="inline-flex items-center rounded-sm px-2.5 py-0.5 text-xs font-semibold text-white"
                          style={{ backgroundColor: cat.color_code }}
                        >
                          {cat.category_name}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="h-5 w-5 rounded border border-gray-200" style={{ backgroundColor: cat.color_code }} />
                          <span className="font-mono text-slate-500">{cat.color_code.toUpperCase()}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button
                          onClick={() => handleOpenCategoryEdit(cat)}
                          className="p-1 text-slate-400 hover:text-orange-600 transition-colors cursor-pointer"
                          title={t.edit || "Edit"}
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => triggerDeleteConfirm(cat.id, "category")}
                          className="p-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                          title={t.delete || "Padam"}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* --- ADD / EDIT FLOATING OVERLAY MODAL --- */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="settings-form-modal">
          <div className="bg-white rounded-xl border border-gray-200 shadow-xl max-w-md w-full overflow-hidden">
            
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-50 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-900 font-sans">
                {editingId ? (t.editRecordTitle || "Kemas Kini Maklumat") : (t.addNewRecordTitle || "Tambah Rekod Baharu")}
              </h3>
              <button onClick={closeForm} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form
              onSubmit={
                activeTab === "officers"
                  ? handleSaveOfficer
                  : activeTab === "divisions"
                  ? handleSaveDivision
                  : handleSaveCategory
              }
              className="p-6 space-y-4"
            >
              {/* OFFICER FIELDS */}
              {activeTab === "officers" && (
                <>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-600 font-mono uppercase tracking-wide">
                      {t.fullNameLabel || "Nama Penuh Pegawai"}
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Carolyn Tay"
                      className="w-full rounded-lg border border-gray-300 px-3.5 py-2 text-xs focus:border-orange-500 focus:ring-1 focus:ring-orange-500 font-sans"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-600 font-mono uppercase tracking-wide">
                      {t.officialPositionLabel || "Jawatan Rasmi"}
                    </label>
                    <input
                      type="text"
                      value={position}
                      onChange={(e) => setPosition(e.target.value)}
                      placeholder="e.g. Penolong Pegawai Perancang"
                      className="w-full rounded-lg border border-gray-300 px-3.5 py-2 text-xs focus:border-orange-500 focus:ring-1 focus:ring-orange-500 font-sans"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-600 font-mono uppercase tracking-wide">
                      {t.assignedDivisionLabel || "Bahagian / Unit Bertugas"}
                    </label>
                    <select
                      value={divisionId}
                      onChange={(e) => setDivisionId(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 px-3.5 py-2 text-xs focus:border-orange-500 focus:ring-1 focus:ring-orange-500 font-sans cursor-pointer"
                      required
                    >
                      {divisions.map((div) => (
                        <option key={div.id} value={div.id}>
                          {div.division_name}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {/* DIVISION FIELDS */}
              {activeTab === "divisions" && (
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-600 font-mono uppercase tracking-wide">
                    {t.divisionNameHeader || "Nama Bahagian / Unit"}
                  </label>
                  <input
                    type="text"
                    value={divisionName}
                    onChange={(e) => setDivisionName(e.target.value)}
                    placeholder="e.g. Bahagian Perancangan Strategik"
                    className="w-full rounded-lg border border-gray-300 px-3.5 py-2 text-xs focus:border-orange-500 focus:ring-1 focus:ring-orange-500 font-sans"
                    required
                  />
                </div>
              )}

              {/* CATEGORY FIELDS */}
              {activeTab === "categories" && (
                <>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-600 font-mono uppercase tracking-wide">
                      {t.categoryName || "Nama Kategori"}
                    </label>
                    <input
                      type="text"
                      value={categoryName}
                      onChange={(e) => setCategoryName(e.target.value)}
                      placeholder="e.g. Mesyuarat / Kursus"
                      className="w-full rounded-lg border border-gray-300 px-3.5 py-2 text-xs focus:border-orange-500 focus:ring-1 focus:ring-orange-500 font-sans"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-600 font-mono uppercase tracking-wide">
                      {t.colorLabel || "Warna Label Kalendar"}
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={colorCode}
                        onChange={(e) => setColorCode(e.target.value)}
                        className="h-9 w-9 p-0 border border-gray-300 rounded cursor-pointer"
                        required
                      />
                      <input
                        type="text"
                        value={colorCode.toUpperCase()}
                        onChange={(e) => setColorCode(e.target.value)}
                        placeholder="#HEX"
                        className="w-full rounded-lg border border-gray-300 px-3.5 py-2 text-xs font-mono focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                        required
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Form Footer Buttons */}
              <div className="pt-4 border-t border-gray-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={closeForm}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-gray-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  {t.cancel || "Batal"}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-orange-600 text-white hover:bg-orange-700 transition-colors shadow-2xs cursor-pointer"
                >
                  {t.saveSettings || "Simpan Tetapan"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* --- CONFIRM DELETE POPUP --- */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="settings-delete-confirm-popup">
          <div className="bg-white rounded-xl border border-gray-200 shadow-xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="h-10 w-10 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 shrink-0">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 font-sans leading-none">{t.deleteConfirmRecordTitle || "Padam Rekod Ini?"}</h4>
                <p className="text-xs text-slate-500 font-sans mt-1">{t.deleteConfirmRecordSub || "Sahkan tindakan pemadaman"}</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed font-sans">
              {t.deleteConfirmRecordMsg || "Tindakan ini adalah kekal dan tidak boleh dibatalkan. Sistem akan meneliti integriti data bagi memastikan tiada rujukan aktif yang rosak sebelum memadam rekod ini."}
            </p>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                onClick={cancelDelete}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-gray-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                {t.cancel || "Batal"}
              </button>
              <button
                onClick={executeDelete}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition-colors shadow-2xs cursor-pointer"
              >
                {t.confirmDeleteBtn || "Sahkan Padam"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
