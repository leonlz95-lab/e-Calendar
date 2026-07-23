import React, { createContext, useContext, useState, useEffect } from "react";

export type Language = "bm" | "en";

export const translations = {
  bm: {
    // Header & Brand
    appTitle: "e-Calendar",
    department: "Jabatan Perancang Bandar dan Wilayah Sabah",
    sector: "Sektor Perancangan Pembangunan",
    systemSub: "Sistem Penjadualan & Kalendar Kongsi",
    realtimeConnected: "Realtime Terhubung",
    
    // Sidebar Nav
    navDashboard: "Dashboard Utama",
    navCalendar: "Kalendar Kongsi",
    navDirectory: "Direktori Pegawai",
    navSettings: "Pengurusan Tetapan",
    navAudit: "Log Audit Sistem",

    // Sidebar Filters
    activityFilters: "Tapisan Aktiviti",
    reset: "reset",
    showPublicHolidays: "Papar Cuti Umum",
    globalSearch: "Carian Global",
    searchPlaceholder: "Kata kunci, tajuk...",
    officersInvolved: "Pegawai Terlibat",
    allOfficers: "Semua Pegawai",
    divisionUnit: "Bahagian / Unit",
    allDivisions: "Semua Bahagian",
    category: "Kategori",
    allCategories: "Semua Kategori",
    specificDate: "Tarikh Spesifik",
    locationVenue: "Lokasi / Tempat",
    locationPlaceholder: "cth. Bilik Mesyuarat",
    searchOfficerInFilter: "Cari nama / jawatan pegawai...",
    searchOfficerInDivision: "Cari nama dalam bahagian...",
    officersCountInDivision: "pegawai dalam bahagian ini",
    selectedOfficerLabel: "Pegawai Terpilih",
    noOfficersFoundFilter: "Tiada pegawai dijumpai",

    // Language selector
    languageLabel: "Bahasa",
    bmName: "Bahasa Melayu",
    enName: "English",

    // Dashboard
    dashboardTitle: "Dashboard Utama",
    dashboardSubtitle: "Ringkasan aktiviti semasa Sektor Perancangan Pembangunan",
    registerNewActivity: "Daftar Aktiviti Baru",
    activitiesToday: "Aktiviti Hari Ini",
    officersInvolvedToday: "Pegawai Terlibat Hari Ini",
    activitiesThisMonth: "Aktiviti Bulan Ini",
    listActivitiesToday: "Senarai Aktiviti Hari Ini",
    noActivitiesToday: "Tiada aktiviti dijadualkan untuk hari ini.",
    clickToAddActivity: "Tekan 'Daftar Aktiviti Baru' di atas untuk menambah aktiviti.",
    officersCount: "Pegawai",
    todayBadge: "HARI INI",
    noCategory: "Tiada Kategori",

    // Shared Calendar
    sharedCalendarTitle: "Kalendar Kongsi Aktiviti",
    sharedCalendarSub: "Paparan jadual program & aktiviti Sektor Perancangan Pembangunan",
    viewMonth: "Bulanan",
    viewWeek: "Mingguan",
    viewDay: "Harian",
    viewYear: "Tahunan",
    yearly: "Tahunan",
    monthly: "Bulanan",
    weekly: "Mingguan",
    daily: "Harian",
    today: "Hari Ini",
    printSchedule: "Cetak Jadual",
    publicHoliday: "Hari Kelepasan Am",
    allDayHoliday: "Cuti Umum Sepanjang Hari",
    noActivitiesOnDate: "Tiada aktiviti pada tarikh ini.",
    addActivityForDate: "Tambah Aktiviti",

    // Activity Modal (Add/Edit)
    addActivityTitle: "Daftar Aktiviti Baru",
    editActivityTitle: "Kemaskini Aktiviti",
    modalSub: "Isi maklumat aktiviti di bawah untuk dimasukkan ke dalam e-Kalendar.",
    basicInfo: "Maklumat Asas",
    titleLabel: "Tajuk Aktiviti",
    titlePlaceholder: "cth: Mesyuarat Kajian Semula Pelan Struktur Sabah",
    categoryLabel: "Kategori Aktiviti",
    selectCategory: "-- Pilih Kategori --",
    organizerLabel: "Anjuran / Urusetia",
    organizerPlaceholder: "cth: Sektor Perancangan Pembangunan / BPS",
    locationLabel: "Lokasi / Tempat",
    locationInputPlaceholder: "cth: Bilik Mesyuarat Utama, Aras 4",
    
    dateTimeSection: "Masa & Tarikh Jadual",
    manualChangeNote: "* Boleh ditukar secara manual",
    startDateTimeLabel: "Masa & Tarikh Mula",
    endDateTimeLabel: "Masa & Tarikh Tamat",

    officerSelectSection: "Pilih Pegawai Terlibat",
    selectAll: "Pilih Semua",
    clear: "Kosongkan",
    searchOfficerPlaceholder: "Cari & tambah pegawai...",
    noOfficerFound: "Tiada pegawai dijumpai bagi carian",
    addedOfficers: "Pegawai Ditambah",
    showFullList: "Lihat Semua Dalam Senarai",
    hideFullList: "Tutup Senarai Penuh",
    searchOfficerInstruction: "Sila taip nama pegawai di ruang carian di atas untuk memilih pegawai.",
    fullDirectoryList: "Senarai Penuh Direktori Pegawai",
    selected: "Terpilih",
    add: "Tambah",

    cancel: "Batal",
    saveActivity: "Simpan Aktiviti",
    saving: "Menyimpan...",

    // Officer Directory
    directoryTitle: "Direktori Pegawai & Kakitangan",
    directorySub: "Senarai nama pegawai Sektor Perancangan Pembangunan",
    directorySubtitle: "Senarai nama pegawai Sektor Perancangan Pembangunan",
    divisionUnitLabel: "Bahagian / Unit",
    officerCountLabel: "Pegawai",
    addOfficer: "Tambah Pegawai Baru",
    searchOfficer: "Cari nama atau jawatan...",
    totalOfficers: "Jumlah Pegawai",
    position: "Jawatan",
    division: "Bahagian",
    activityCount: "Aktiviti Terlibat",
    
    // Audit Log
    auditTitle: "Log Audit Sistem",
    auditSub: "Rekod sejarah tindakan dan transaksi pendaftaran aktiviti",
    auditLogTitle: "Log Audit Sistem",
    auditLogSubtitle: "Rekod sejarah tindakan dan transaksi pendaftaran aktiviti",
    refreshData: "Muat Semula",
    searchLogPlaceholder: "Cari kata kunci log audit...",
    allModules: "Semua Modul",
    moduleActivity: "Modul Aktiviti",
    moduleOfficer: "Modul Pegawai",
    moduleDivision: "Modul Bahagian",
    moduleCategory: "Modul Kategori",
    showingLogsCount: "Menunjukkan {filtered} daripada {total} rekod log audit",
    noAuditLogsFound: "Tiada log audit dijumpai",
    dateTime: "Tarikh & Masa",
    module: "Modul",
    action: "Tindakan",
    description: "Deskripsi",
    userOfficer: "Pengurus / Sistem",

    // Settings
    settingsTitle: "Pengurusan Tetapan Sistem",
    settingsSub: "Urus kategori aktiviti, bahagian dan tetapan data kalendar",
    settingsSubtitle: "Urus kategori aktiviti, bahagian/unit dan tetapan direktori pegawai kalendar",
    adminRestricted: "Kebenaran Akses Pentadbir",
    enterAdminPasswordPrompt: "Sila masukkan kata laluan pentadbir sistem untuk mengakses tetapan pengurusan.",
    adminPasswordLabel: "Kata Laluan Pentadbir",
    passwordPlaceholder: "Masukkan kata laluan pentadbir...",
    invalidPassword: "Kata laluan tidak sah! Sila cuba lagi.",
    verifyAccess: "Sahkan Akses Pentadbir",
    adminHint: "* Hubungi Pentadbir Sistem jika anda memerlukan bantuan akses.",
    lockAccess: "Kunci Akses",
    officerManagement: "Pengurusan Pegawai",
    divisionManagement: "Pengurusan Bahagian",
    categoryManagement: "Pengurusan Kategori",
    categoriesTab: "Kategori Aktiviti",
    divisionsTab: "Bahagian / Unit",
    holidaysTab: "Cuti Umum",
    categoryName: "Nama Kategori",
    colorCode: "Kod Warna",
    actionHeader: "Tindakan",
    officerDirectorySub: "Daftar, kemas kini atau padam pegawai daripada direktori rasmi",
    addOfficerBtn: "Tambah Pegawai",
    officerNameHeader: "Nama Pegawai",
    positionHeader: "Jawatan",
    divisionHeader: "Bahagian / Unit",
    addDivisionBtn: "Tambah Bahagian",
    divisionListSub: "Kemaskini struktur organisasi Sektor Perancangan Pembangunan",
    divisionNameHeader: "Nama Bahagian / Unit",
    staffCountHeader: "Bilangan Kakitangan",
    addCategoryBtn: "Tambah Kategori",
    categoryListSub: "Konfigurasi label dan warna pengekodan bagi aktiviti-aktiviti sektor",
    colorLabelHeader: "Warna Label",
    addNewRecordTitle: "Tambah Rekod Baharu",
    editRecordTitle: "Kemas Kini Maklumat",
    fullNameLabel: "Nama Penuh Pegawai",
    officialPositionLabel: "Jawatan Rasmi",
    assignedDivisionLabel: "Bahagian / Unit Bertugas",
    colorLabel: "Warna Label Kalendar",
    saveSettings: "Simpan Tetapan",
    deleteConfirmRecordTitle: "Padam Rekod Ini?",
    deleteConfirmRecordSub: "Sahkan tindakan pemadaman",
    deleteConfirmRecordMsg: "Tindakan ini adalah kekal dan tidak boleh dibatalkan. Sistem akan meneliti integriti data bagi memastikan tiada rujukan aktif yang rosak sebelum memadam rekod ini.",
    confirmDeleteBtn: "Sahkan Padam",
    adminActingOfficer: "Pegawai Pengemaskini",
    adminActingOfficerSub: "Pegawai yang direkodkan bagi transaksi pentadbiran ini",
    personCountSuffix: "Orang",
    moduleLabel: "Modul",
    performedBy: "Dilakukan Oleh",

    // Activity Details Popup
    activityDetails: "Maklumat Terperinci Aktiviti",
    edit: "Kemaskini",
    delete: "Padam",
    close: "Tutup",
    confirmDelete: "Adakah anda pasti untuk memadam aktiviti ini?",
    organizer: "Anjuran",
    officersList: "Pegawai Terlibat",
    deleteConfirmTitle: "Padam Aktiviti Kalendar?",
    confirmOfficerIdentity: "Sila sahkan identiti pegawai",
    deleteConfirmMsg: "Tindakan ini akan memadam rekod aktiviti \"{title}\" daripada paparan kalendar utama dan merekod pemadaman di log audit.",
    deletedByOfficerLabel: "Dipadamkan Oleh Pegawai",
    deleting: "Memadam...",
    deleteRecord: "Padam Rekod",

    // Month & Day Names
    months: [
      "Januari", "Februari", "Mac", "April", "Mei", "Jun", 
      "Julai", "Ogos", "September", "Oktober", "November", "Disember"
    ],
    daysShort: ["Ahad", "Isn", "Sel", "Rab", "Kha", "Jum", "Sab"],
    daysFull: ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"]
  },
  en: {
    // Header & Brand
    appTitle: "e-Calendar",
    department: "Town and Regional Planning Department Sabah",
    sector: "Development Planning Sector",
    systemSub: "Scheduling System & Shared Calendar",
    realtimeConnected: "Realtime Connected",

    // Sidebar Nav
    navDashboard: "Main Dashboard",
    navCalendar: "Shared Calendar",
    navDirectory: "Officer Directory",
    navSettings: "Settings Management",
    navAudit: "System Audit Log",

    // Sidebar Filters
    activityFilters: "Activity Filters",
    reset: "reset",
    showPublicHolidays: "Show Public Holidays",
    globalSearch: "Global Search",
    searchPlaceholder: "Keyword, title...",
    officersInvolved: "Officers Involved",
    allOfficers: "All Officers",
    divisionUnit: "Division / Unit",
    allDivisions: "All Divisions",
    category: "Category",
    allCategories: "All Categories",
    specificDate: "Specific Date",
    locationVenue: "Location / Venue",
    locationPlaceholder: "e.g. Meeting Room",
    searchOfficerInFilter: "Search officer name / position...",
    searchOfficerInDivision: "Search name in division...",
    officersCountInDivision: "officers in this division",
    selectedOfficerLabel: "Selected Officer",
    noOfficersFoundFilter: "No officers found",

    // Language selector
    languageLabel: "Language",
    bmName: "Bahasa Melayu",
    enName: "English",

    // Dashboard
    dashboardTitle: "Main Dashboard",
    dashboardSubtitle: "Summary of current activities for Development Planning Sector",
    registerNewActivity: "Register New Activity",
    activitiesToday: "Today's Activities",
    officersInvolvedToday: "Officers Involved Today",
    activitiesThisMonth: "This Month's Activities",
    listActivitiesToday: "Today's Activities List",
    noActivitiesToday: "No activities scheduled for today.",
    clickToAddActivity: "Click 'Register New Activity' above to add an activity.",
    officersCount: "Officers",
    todayBadge: "TODAY",
    noCategory: "No Category",

    // Shared Calendar
    sharedCalendarTitle: "Shared Activity Calendar",
    sharedCalendarSub: "Program & activity schedule view for Development Planning Sector",
    viewMonth: "Monthly",
    viewWeek: "Weekly",
    viewDay: "Daily",
    viewYear: "Yearly",
    yearly: "Yearly",
    monthly: "Monthly",
    weekly: "Weekly",
    daily: "Daily",
    today: "Today",
    printSchedule: "Print Schedule",
    publicHoliday: "Public Holiday",
    allDayHoliday: "All-Day Public Holiday",
    noActivitiesOnDate: "No activities on this date.",
    addActivityForDate: "Add Activity",

    // Activity Modal (Add/Edit)
    addActivityTitle: "Register New Activity",
    editActivityTitle: "Update Activity",
    modalSub: "Fill in the activity details below to add to the e-Calendar.",
    basicInfo: "Basic Information",
    titleLabel: "Activity Title",
    titlePlaceholder: "e.g., Sabah Structure Plan Review Meeting",
    categoryLabel: "Activity Category",
    selectCategory: "-- Select Category --",
    organizerLabel: "Organizer / Secretariat",
    organizerPlaceholder: "e.g., Development Planning Sector / BPS",
    locationLabel: "Location / Venue",
    locationInputPlaceholder: "e.g., Main Meeting Room, Level 4",

    dateTimeSection: "Schedule Date & Time",
    manualChangeNote: "* Can be changed manually",
    startDateTimeLabel: "Start Time & Date",
    endDateTimeLabel: "End Time & Date",

    officerSelectSection: "Select Officers Involved",
    selectAll: "Select All",
    clear: "Clear",
    searchOfficerPlaceholder: "Search & add officer...",
    noOfficerFound: "No officer found for search",
    addedOfficers: "Added Officers",
    showFullList: "View All In List",
    hideFullList: "Hide Full List",
    searchOfficerInstruction: "Type officer's name in the search box above to select an officer.",
    fullDirectoryList: "Full Officer Directory List",
    selected: "Selected",
    add: "Add",

    cancel: "Cancel",
    saveActivity: "Save Activity",
    saving: "Saving...",

    // Officer Directory
    directoryTitle: "Officer & Staff Directory",
    directorySub: "List of officers in Development Planning Sector",
    directorySubtitle: "List of officers in Development Planning Sector",
    divisionUnitLabel: "Division / Unit",
    officerCountLabel: "Officers",
    addOfficer: "Add New Officer",
    searchOfficer: "Search name or position...",
    totalOfficers: "Total Officers",
    position: "Position",
    division: "Division",
    activityCount: "Activities Involved",

    // Audit Log
    auditTitle: "System Audit Log",
    auditSub: "History record of activity creation and updates",
    auditLogTitle: "System Audit Log",
    auditLogSubtitle: "History record of activity creation and updates",
    refreshData: "Refresh Data",
    searchLogPlaceholder: "Search audit log keywords...",
    allModules: "All Modules",
    moduleActivity: "Activity Module",
    moduleOfficer: "Officer Module",
    moduleDivision: "Division Module",
    moduleCategory: "Category Module",
    showingLogsCount: "Showing {filtered} of {total} audit log records",
    noAuditLogsFound: "No audit logs found",
    dateTime: "Date & Time",
    module: "Module",
    action: "Action",
    description: "Description",
    userOfficer: "Manager / System",

    // Settings
    settingsTitle: "System Settings",
    settingsSub: "Manage activity categories, divisions and calendar data settings",
    settingsSubtitle: "Manage activity categories, divisions/units and calendar officer directory settings",
    adminRestricted: "Administrator Access Control",
    enterAdminPasswordPrompt: "Please enter system administrator password to access management settings.",
    adminPasswordLabel: "Admin Password",
    passwordPlaceholder: "Enter admin password...",
    invalidPassword: "Invalid password! Please try again.",
    verifyAccess: "Verify Admin Access",
    adminHint: "* Contact System Administrator if you need access assistance.",
    lockAccess: "Lock Access",
    officerManagement: "Officer Management",
    divisionManagement: "Division Management",
    categoryManagement: "Category Management",
    categoriesTab: "Activity Categories",
    divisionsTab: "Divisions / Units",
    holidaysTab: "Public Holidays",
    categoryName: "Category Name",
    colorCode: "Color Code",
    actionHeader: "Actions",
    officerDirectorySub: "Register, update or delete officers from the official directory",
    addOfficerBtn: "Add Officer",
    officerNameHeader: "Officer Name",
    positionHeader: "Position",
    divisionHeader: "Division / Unit",
    addDivisionBtn: "Add Division",
    divisionListSub: "Update organizational structure of Development Planning Sector",
    divisionNameHeader: "Division / Unit Name",
    staffCountHeader: "Staff Count",
    addCategoryBtn: "Add Category",
    categoryListSub: "Configure labels and color coding for sector activities",
    colorLabelHeader: "Label Color",
    addNewRecordTitle: "Add New Record",
    editRecordTitle: "Update Information",
    fullNameLabel: "Full Name of Officer",
    officialPositionLabel: "Official Position",
    assignedDivisionLabel: "Assigned Division / Unit",
    colorLabel: "Calendar Label Color",
    saveSettings: "Save Settings",
    deleteConfirmRecordTitle: "Delete This Record?",
    deleteConfirmRecordSub: "Confirm deletion action",
    deleteConfirmRecordMsg: "This action is permanent and cannot be undone. The system will verify data integrity to ensure no active references are broken before deleting this record.",
    confirmDeleteBtn: "Confirm Delete",
    adminActingOfficer: "Modifier Officer",
    adminActingOfficerSub: "Officer recorded for this administrative transaction",
    personCountSuffix: "Staff",
    moduleLabel: "Module",
    performedBy: "Performed By",

    // Activity Details Popup
    activityDetails: "Activity Details",
    edit: "Edit",
    delete: "Delete",
    close: "Close",
    confirmDelete: "Are you sure you want to delete this activity?",
    organizer: "Organizer",
    officersList: "Officers Involved",
    deleteConfirmTitle: "Delete Calendar Activity?",
    confirmOfficerIdentity: "Please verify officer identity",
    deleteConfirmMsg: "This action will delete the activity record \"{title}\" from the main calendar view and record the deletion in the audit log.",
    deletedByOfficerLabel: "Deleted By Officer",
    deleting: "Deleting...",
    deleteRecord: "Delete Record",

    // Month & Day Names
    months: [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ],
    daysShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    daysFull: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
  }
};

export type Translations = typeof translations.bm;

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextType>({
  language: "bm",
  setLanguage: () => {},
  t: translations.bm
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem("spp_app_language");
    return (saved === "en" || saved === "bm") ? saved : "bm";
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("spp_app_language", lang);
  };

  const value = {
    language,
    setLanguage,
    t: translations[language] || translations.bm
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
