import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { SppDatabase, Activity, ActivityParticipant, AuditLog, Employee, Division, ActivityCategory, PublicHoliday } from "./src/types.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "spp_db.json");

// Helper to generate IDs
const generateId = () => Math.random().toString(36).substring(2, 11);

// Default Seed Data
const defaultDb: SppDatabase = {
  sectors: [
    { id: "s1", sector_name: "Sektor Perancangan Pembangunan" }
  ],
  divisions: [
    { id: "d0", sector_id: "s1", division_name: "Pejabat Ketua Sektor" },
    { id: "d1", sector_id: "s1", division_name: "Bahagian Perancangan Strategik" },
    { id: "d2", sector_id: "s1", division_name: "Bahagian Maklumat Gunatanah & ICT" },
    { id: "d3", sector_id: "s1", division_name: "Bahagian Pembangunan Penyelidikan" },
    { id: "d4", sector_id: "s1", division_name: "Bahagian Korporat dan Latihan" }
  ],
  employees: [
    { id: "e1", full_name: "Carolyn Tay", position: "Ketua Sektor", division_id: "d0", sector_id: "s1", display_order: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: "e2", full_name: "Nur Farhana Saimadan", position: "Timbalan Ketua Sektor", division_id: "d0", sector_id: "s1", display_order: 2, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    
    { id: "e3", full_name: "Leon Luiz Lakim", position: "Pegawai Perancang Bandar dan Wilayah", division_id: "d1", sector_id: "s1", display_order: 3, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: "e4", full_name: "Puteri Nur Ezlyn Asyiqin binti Datu Radin Panji", position: "Pegawai Perancang Bandar dan Wilayah", division_id: "d1", sector_id: "s1", display_order: 4, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: "e5", full_name: "Zaharah Audery Celestial", position: "Penolong Pegawai Perancang", division_id: "d1", sector_id: "s1", display_order: 5, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: "e6", full_name: "Nursyamimi binti Sansu", position: "Penolong Pegawai Perancang", division_id: "d1", sector_id: "s1", display_order: 6, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: "e7", full_name: "Rohaimey Asmari", position: "Penolong Pegawai Perancang", division_id: "d1", sector_id: "s1", display_order: 7, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },

    { id: "e8", full_name: "Hor Sin Hong", position: "Pegawai Perancang Bandar dan Wilayah", division_id: "d2", sector_id: "s1", display_order: 8, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: "e9", full_name: "Tan Sue Ching @ Colleen Tan", position: "Pegawai Perancang Bandar dan Wilayah", division_id: "d2", sector_id: "s1", display_order: 9, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: "e10", full_name: "Siti Hajar binti Ahmad", position: "Penolong Pegawai Perancang", division_id: "d2", sector_id: "s1", display_order: 10, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: "e11", full_name: "Mirrah Atika binti Othman", position: "Penolong Pegawai Perancang", division_id: "d2", sector_id: "s1", display_order: 11, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: "e12", full_name: "Remy Mairon", position: "Penolong Pegawai Perancang", division_id: "d2", sector_id: "s1", display_order: 12, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },

    { id: "e13", full_name: "Melfeond Joe Micheal", position: "Pegawai Perancang Bandar dan Wilayah", division_id: "d3", sector_id: "s1", display_order: 13, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: "e14", full_name: "Natasah binti Sudin", position: "Pegawai Perancang Bandar dan Wilayah", division_id: "d3", sector_id: "s1", display_order: 14, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: "e15", full_name: "Nur Monatika binti Jarnis @ Ibrahim", position: "Penolong Pegawai Perancang", division_id: "d3", sector_id: "s1", display_order: 15, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },

    { id: "e16", full_name: "Noraffinie binti Norwen", position: "Pegawai Perancang Bandar dan Wilayah", division_id: "d4", sector_id: "s1", display_order: 16, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: "e17", full_name: "Mohd Al Zaied Abd Lait", position: "Pegawai Perancang Bandar dan Wilayah", division_id: "d4", sector_id: "s1", display_order: 17, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: "e18", full_name: "Prsy Asun", position: "Penolong Pegawai Perancang", division_id: "d4", sector_id: "s1", display_order: 18, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
  ],
  activity_categories: [
    { id: "c1", category_name: "Mesyuarat", color_code: "#2563EB" },
    { id: "c2", category_name: "Bengkel", color_code: "#16A34A" },
    { id: "c3", category_name: "Kursus / Seminar", color_code: "#7C3AED" },
    { id: "c4", category_name: "Lawatan Tapak", color_code: "#EA580C" },
    { id: "c5", category_name: "Sesi Libat Urus", color_code: "#0891B2" },
    { id: "c6", category_name: "Pembentangan", color_code: "#CA8A04" },
    { id: "c7", category_name: "Program Rasmi", color_code: "#DC2626" },
    { id: "c8", category_name: "Tugas Rasmi Lain", color_code: "#64748B" }
  ],
  activities: [],
  activity_participants: [],
  audit_logs: []
};

// Seed initial activities relative to today's date so calendar is dynamic
const seedInitialActivities = (db: SppDatabase) => {
  const today = new Date();
  const formatYmd = (date: Date) => date.toISOString().split("T")[0];
  
  const todayStr = formatYmd(today);
  
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayStr = formatYmd(yesterday);
  
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const tomorrowStr = formatYmd(tomorrow);

  const plusTwoDays = new Date(today);
  plusTwoDays.setDate(today.getDate() + 2);
  const plusTwoDaysStr = formatYmd(plusTwoDays);

  const initialActivities: Activity[] = [
    {
      id: "act1",
      title: "Mesyuarat Penyelarasan Rancangan Tempatan Sabah 2035",
      category_id: "c1",
      organizer: "Bahagian Perancangan Strategik",
      location: "Bilik Mesyuarat Utama, Aras 4",
      start_datetime: `${todayStr}T09:00:00`,
      end_datetime: `${todayStr}T12:00:00`,
      created_by_employee_id: "e3", // Leon Luiz Lakim
      updated_by_employee_id: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      deleted_at: null,
      deleted_by_employee_id: null
    },
    {
      id: "act2",
      title: "Bengkel Pemantapan GIS dan Data Gunatanah SPP",
      category_id: "c2",
      organizer: "Bahagian Maklumat Gunatanah & ICT",
      location: "Bilik Latihan ICT, Aras 2",
      start_datetime: `${todayStr}T14:00:00`,
      end_datetime: `${todayStr}T17:00:00`,
      created_by_employee_id: "e8", // Hor Sin Hong
      updated_by_employee_id: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      deleted_at: null,
      deleted_by_employee_id: null
    },
    {
      id: "act3",
      title: "Kursus Pemikiran Strategik & Pembangunan Lestari",
      category_id: "c3",
      organizer: "Bahagian Korporat dan Latihan",
      location: "Auditorium Jabatan, Aras Bawah",
      start_datetime: `${tomorrowStr}T08:30:00`,
      end_datetime: `${tomorrowStr}T16:30:00`,
      created_by_employee_id: "e16", // Noraffinie binti Norwen
      updated_by_employee_id: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      deleted_at: null,
      deleted_by_employee_id: null
    },
    {
      id: "act4",
      title: "Lawatan Tapak Projek Pembangunan Kota Kinabalu Smart City",
      category_id: "c4",
      organizer: "Bahagian Pembangunan Penyelidikan",
      location: "Tapak Projek KK Smart City, Sabah",
      start_datetime: `${plusTwoDaysStr}T09:00:00`,
      end_datetime: `${plusTwoDaysStr}T15:00:00`,
      created_by_employee_id: "e13", // Melfeond Joe Micheal
      updated_by_employee_id: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      deleted_at: null,
      deleted_by_employee_id: null
    },
    {
      id: "act5",
      title: "Sesi Libat Urus Bersama Pihak Berkuasa Tempatan (PBT)",
      category_id: "c5",
      organizer: "Sektor Perancangan Pembangunan",
      location: "Grand Ballroom, Hotel Promenade KK",
      start_datetime: `${yesterdayStr}T10:00:00`,
      end_datetime: `${yesterdayStr}T14:00:00`,
      created_by_employee_id: "e1", // Carolyn Tay
      updated_by_employee_id: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      deleted_at: null,
      deleted_by_employee_id: null
    }
  ];

  const initialParticipants: ActivityParticipant[] = [
    // Act 1
    { id: "p1", activity_id: "act1", employee_id: "e1" },
    { id: "p2", activity_id: "act1", employee_id: "e3" },
    { id: "p3", activity_id: "act1", employee_id: "e4" },
    { id: "p4", activity_id: "act1", employee_id: "e8" },
    // Act 2
    { id: "p5", activity_id: "act2", employee_id: "e8" },
    { id: "p6", activity_id: "act2", employee_id: "e9" },
    { id: "p7", activity_id: "act2", employee_id: "e10" },
    { id: "p8", activity_id: "act2", employee_id: "e11" },
    { id: "p9", activity_id: "act2", employee_id: "e12" },
    // Act 3
    { id: "p10", activity_id: "act3", employee_id: "e1" },
    { id: "p11", activity_id: "act3", employee_id: "e2" },
    { id: "p12", activity_id: "act3", employee_id: "e16" },
    { id: "p13", activity_id: "act3", employee_id: "e17" },
    { id: "p14", activity_id: "act3", employee_id: "e18" },
    // Act 4
    { id: "p15", activity_id: "act4", employee_id: "e13" },
    { id: "p16", activity_id: "act4", employee_id: "e14" },
    { id: "p17", activity_id: "act4", employee_id: "e15" },
    { id: "p18", activity_id: "act4", employee_id: "e3" },
    { id: "p19", activity_id: "act4", employee_id: "e4" },
    // Act 5
    { id: "p20", activity_id: "act5", employee_id: "e1" },
    { id: "p21", activity_id: "act5", employee_id: "e2" },
    { id: "p22", activity_id: "act5", employee_id: "e3" },
    { id: "p23", activity_id: "act5", employee_id: "e8" },
    { id: "p24", activity_id: "act5", employee_id: "e13" }
  ];

  const initialLogs: AuditLog[] = [
    { id: "l1", module_name: "Activity", action: "Create Activity", description: "Created Activity: Mesyuarat Penyelarasan Rancangan Tempatan Sabah 2035", employee_id: "e3", created_at: new Date(today.getTime() - 400000).toISOString() },
    { id: "l2", module_name: "Activity", action: "Create Activity", description: "Created Activity: Bengkel Pemantapan GIS dan Data Gunatanah SPP", employee_id: "e8", created_at: new Date(today.getTime() - 300000).toISOString() },
    { id: "l3", module_name: "Activity", action: "Create Activity", description: "Created Activity: Kursus Pemikiran Strategik & Pembangunan Lestari", employee_id: "e16", created_at: new Date(today.getTime() - 200000).toISOString() },
    { id: "l4", module_name: "Activity", action: "Create Activity", description: "Created Activity: Lawatan Tapak Projek Pembangunan Kota Kinabalu Smart City", employee_id: "e13", created_at: new Date(today.getTime() - 100000).toISOString() },
    { id: "l5", module_name: "Activity", action: "Create Activity", description: "Created Activity: Sesi Libat Urus Bersama Pihak Berkuasa Tempatan (PBT)", employee_id: "e1", created_at: new Date(today.getTime() - 50000).toISOString() }
  ];

  db.activities = initialActivities;
  db.activity_participants = initialParticipants;
  db.audit_logs = initialLogs;
};

// Database Initialization
let database: SppDatabase = defaultDb;

const loadDatabase = (): SppDatabase => {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      database = JSON.parse(data);
    } else {
      seedInitialActivities(database);
      saveDatabase(database);
    }
  } catch (error) {
    console.error("Failed to load database, using seeded default.", error);
    seedInitialActivities(database);
  }
  return database;
};

const saveDatabase = (db: SppDatabase) => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch (error) {
    console.error("Failed to save database", error);
  }
};

loadDatabase();

// Public Holidays Generator and Syncer
async function getPublicHolidaysForYear(year: number): Promise<PublicHoliday[]> {
  const fallbackList: { name: string; date: string; state: string }[] = [];

  const addFallback = (name: string, date: string, state: string) => {
    fallbackList.push({ name, date, state });
  };

  addFallback("Tahun Baru (New Year's Day)", `${year}-01-01`, "Malaysia");
  addFallback("Hari Pekerja (Labour Day)", `${year}-05-01`, "Malaysia");
  addFallback("Pesta Kaamatan (Kaamatan Festival) - Hari 1", `${year}-05-30`, "Sabah");
  addFallback("Pesta Kaamatan (Kaamatan Festival) - Hari 2", `${year}-05-31`, "Sabah");
  addFallback("Hari Malaysia (Malaysia Day)", `${year}-09-16`, "Malaysia");
  addFallback("Hari Krismas (Christmas Day)", `${year}-12-25`, "Malaysia");

  // Calculate Governor's Birthday (1st Saturday of October)
  let govDateStr = `${year}-10-03`;
  for (let d = 1; d <= 7; d++) {
    const testDate = new Date(year, 9, d); // October is month 9 (zero-indexed)
    if (testDate.getDay() === 6) {
      const dd = String(d).padStart(2, "0");
      govDateStr = `${year}-10-${dd}`;
      break;
    }
  }
  addFallback("Hari Jadi Yang di-Pertua Negeri Sabah (Sabah Governor's Birthday)", govDateStr, "Sabah");

  // Lunar / Hijri holidays based on year
  if (year === 2025) {
    addFallback("Tahun Baru Cina (Chinese New Year) - Hari 1", "2025-01-29", "Malaysia");
    addFallback("Tahun Baru Cina (Chinese New Year) - Hari 2", "2025-01-30", "Malaysia");
    addFallback("Hari Raya Aidilfitri - Hari 1", "2025-03-31", "Malaysia");
    addFallback("Hari Raya Aidilfitri - Hari 2", "2025-04-01", "Malaysia");
    addFallback("Hari Raya Aidiladha", "2025-06-07", "Malaysia");
    addFallback("Awal Muharram", "2025-06-27", "Malaysia");
    addFallback("Hari Keputeraan Nabi Muhammad S.A.W. (Maulidur Rasul)", "2025-09-05", "Malaysia");
    addFallback("Hari Deepavali (Deepavali)", "2025-10-20", "Malaysia");
  } else if (year === 2026) {
    addFallback("Tahun Baru Cina (Chinese New Year) - Hari 1", "2026-02-17", "Malaysia");
    addFallback("Tahun Baru Cina (Chinese New Year) - Hari 2", "2026-02-18", "Malaysia");
    addFallback("Hari Raya Aidilfitri - Hari 1", "2026-03-20", "Malaysia");
    addFallback("Hari Raya Aidilfitri - Hari 2", "2026-03-21", "Malaysia");
    addFallback("Hari Raya Aidiladha", "2026-05-27", "Malaysia");
    addFallback("Awal Muharram", "2026-06-16", "Malaysia");
    addFallback("Hari Keputeraan Nabi Muhammad S.A.W. (Maulidur Rasul)", "2026-08-25", "Malaysia");
    addFallback("Hari Deepavali (Deepavali)", "2026-11-08", "Malaysia");
  } else if (year === 2027) {
    addFallback("Tahun Baru Cina (Chinese New Year) - Hari 1", "2027-02-06", "Malaysia");
    addFallback("Tahun Baru Cina (Chinese New Year) - Hari 2", "2027-02-07", "Malaysia");
    addFallback("Hari Raya Aidilfitri - Hari 1", "2027-03-09", "Malaysia");
    addFallback("Hari Raya Aidilfitri - Hari 2", "2027-03-10", "Malaysia");
    addFallback("Hari Raya Aidiladha", "2027-05-17", "Malaysia");
    addFallback("Awal Muharram", "2027-06-06", "Malaysia");
    addFallback("Hari Keputeraan Nabi Muhammad S.A.W. (Maulidur Rasul)", "2027-08-15", "Malaysia");
    addFallback("Hari Deepavali (Deepavali)", "2027-10-29", "Malaysia");
  } else {
    // 2028 or other default
    addFallback("Tahun Baru Cina (Chinese New Year) - Hari 1", `${year}-01-26`, "Malaysia");
    addFallback("Tahun Baru Cina (Chinese New Year) - Hari 2", `${year}-01-27`, "Malaysia");
    addFallback("Hari Raya Aidilfitri - Hari 1", `${year}-02-26`, "Malaysia");
    addFallback("Hari Raya Aidilfitri - Hari 2", `${year}-02-27`, "Malaysia");
    addFallback("Hari Raya Aidiladha", `${year}-05-05`, "Malaysia");
    addFallback("Awal Muharram", `${year}-05-25`, "Malaysia");
    addFallback("Hari Keputeraan Nabi Muhammad S.A.W. (Maulidur Rasul)", `${year}-08-03`, "Malaysia");
    addFallback("Hari Deepavali (Deepavali)", `${year}-10-17`, "Malaysia");
  }

  // Attempt to fetch from public API
  try {
    const response = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/MY`);
    if (response.ok) {
      const data = await response.json() as any[];
      const holidaysMap = new Map<string, any>();
      
      // Load fallback first
      fallbackList.forEach(fb => {
        holidaysMap.set(fb.date, fb);
      });

      // Override with API details where possible
      data.forEach(apiHoliday => {
        const date = apiHoliday.date;
        const localName = apiHoliday.localName || apiHoliday.name;
        
        if (holidaysMap.has(date)) {
          const existing = holidaysMap.get(date);
          holidaysMap.set(date, {
            ...existing,
            name: `${localName} (${existing.name.split(" (")[0]})`
          });
        } else {
          holidaysMap.set(date, {
            name: localName,
            date: date,
            state: "Malaysia"
          });
        }
      });

      const finalHolidays: PublicHoliday[] = [];
      holidaysMap.forEach((val) => {
        finalHolidays.push({
          id: `h-${year}-${val.date}-${val.name.substring(0, 3).toLowerCase().replace(/[^a-z0-9]/g, '')}`,
          holiday_name: val.name,
          holiday_date: val.date,
          state: val.state,
          color_code: "#B91C1C",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
      });

      return finalHolidays;
    }
  } catch (error) {
    console.warn("Could not fetch holidays from API, using fallback generator.", error);
  }

  return fallbackList.map((val) => ({
    id: `h-${year}-${val.date}-${val.name.substring(0, 3).toLowerCase().replace(/[^a-z0-9]/g, '')}`,
    holiday_name: val.name,
    holiday_date: val.date,
    state: val.state,
    color_code: "#B91C1C",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }));
}

const ensurePublicHolidaysExist = async () => {
  if (!database.public_holidays) {
    database.public_holidays = [];
  }

  // Sync 2025, 2026, 2027, and 2028
  const yearsToSync = [2025, 2026, 2027, 2028];
  let updated = false;

  for (const year of yearsToSync) {
    const hasYearHolidays = database.public_holidays.some(h => h.holiday_date.startsWith(`${year}-`));
    if (!hasYearHolidays) {
      console.log(`[Holidays] Syncing public holidays for year ${year}...`);
      try {
        const yearHolidays = await getPublicHolidaysForYear(year);
        database.public_holidays.push(...yearHolidays);
        updated = true;
      } catch (e) {
        console.error(`Failed to sync holidays for year ${year}`, e);
      }
    }
  }

  if (updated) {
    saveDatabase(database);
    console.log("[Holidays] Public holidays database updated.");
    broadcastUpdate();
  }
};

// Start background sync
ensurePublicHolidaysExist().catch(err => {
  console.error("Error during public holidays background sync:", err);
});

// Connected clients for Realtime SSE
let sseClients: express.Response[] = [];

const broadcastUpdate = () => {
  sseClients.forEach((client) => {
    client.write("data: reload\n\n");
  });
};

const logAudit = (module: string, action: string, description: string, employeeId: string | null) => {
  const log: AuditLog = {
    id: generateId(),
    module_name: module,
    action: action,
    description: description,
    employee_id: employeeId,
    created_at: new Date().toISOString()
  };
  database.audit_logs.unshift(log); // newest first
  // Limit to 500 logs for memory safety
  if (database.audit_logs.length > 500) {
    database.audit_logs = database.audit_logs.slice(0, 500);
  }
  saveDatabase(database);
};

const app = express();
app.use(express.json());

// API Endpoints
app.get("/api/db", (req, res) => {
  // Return database copy, only non-deleted activities
  const activeActivities = database.activities.filter(a => a.deleted_at === null);
  res.json({
    ...database,
    activities: activeActivities
  });
});

// REALTIME ENDPOINT (SSE)
app.get("/api/realtime", (req, res) => {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    "Connection": "keep-alive"
  });
  res.write("\n");
  sseClients.push(res);

  req.on("close", () => {
    sseClients = sseClients.filter(c => c !== res);
  });
});

// ACTIVITY CRUD
app.post("/api/activities", (req, res) => {
  try {
    const { title, category_id, organizer, location, start_datetime, end_datetime, participant_ids, created_by_employee_id } = req.body;

    if (!title || !category_id || !start_datetime || !end_datetime || !created_by_employee_id) {
       res.status(400).json({ error: "Missing required activity fields." });
       return;
    }

    const activityId = generateId();
    const newActivity: Activity = {
      id: activityId,
      title,
      category_id,
      organizer: organizer || "",
      location: location || "",
      start_datetime,
      end_datetime,
      created_by_employee_id,
      updated_by_employee_id: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      deleted_at: null,
      deleted_by_employee_id: null
    };

    database.activities.push(newActivity);

    // Add participants
    if (Array.isArray(participant_ids)) {
      participant_ids.forEach((empId: string) => {
        database.activity_participants.push({
          id: generateId(),
          activity_id: activityId,
          employee_id: empId
        });
      });
    }

    logAudit("Activity", "Create Activity", `Created Activity: ${title}`, created_by_employee_id);
    saveDatabase(database);
    broadcastUpdate();

    res.status(201).json(newActivity);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/activities/:id", (req, res) => {
  try {
    const { id } = req.params;
    const { title, category_id, organizer, location, start_datetime, end_datetime, participant_ids, updated_by_employee_id } = req.body;

    const activityIndex = database.activities.findIndex(a => a.id === id && a.deleted_at === null);
    if (activityIndex === -1) {
       res.status(404).json({ error: "Activity not found." });
       return;
    }

    const oldActivity = database.activities[activityIndex];

    database.activities[activityIndex] = {
      ...oldActivity,
      title: title || oldActivity.title,
      category_id: category_id || oldActivity.category_id,
      organizer: organizer !== undefined ? organizer : oldActivity.organizer,
      location: location !== undefined ? location : oldActivity.location,
      start_datetime: start_datetime || oldActivity.start_datetime,
      end_datetime: end_datetime || oldActivity.end_datetime,
      updated_by_employee_id: updated_by_employee_id || null,
      updated_at: new Date().toISOString()
    };

    // Refresh participants
    if (Array.isArray(participant_ids)) {
      // Remove old participants
      database.activity_participants = database.activity_participants.filter(p => p.activity_id !== id);
      // Add new participants
      participant_ids.forEach((empId: string) => {
        database.activity_participants.push({
          id: generateId(),
          activity_id: id,
          employee_id: empId
        });
      });
    }

    logAudit("Activity", "Update Activity", `Updated Activity: ${title || oldActivity.title}`, updated_by_employee_id);
    saveDatabase(database);
    broadcastUpdate();

    res.json(database.activities[activityIndex]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/activities/:id", (req, res) => {
  try {
    const { id } = req.params;
    const { deleted_by_employee_id } = req.body; // Sent in payload

    const activityIndex = database.activities.findIndex(a => a.id === id && a.deleted_at === null);
    if (activityIndex === -1) {
       res.status(404).json({ error: "Activity not found." });
       return;
    }

    const title = database.activities[activityIndex].title;
    database.activities[activityIndex].deleted_at = new Date().toISOString();
    database.activities[activityIndex].deleted_by_employee_id = deleted_by_employee_id || "system";

    logAudit("Activity", "Delete Activity", `Deleted Activity: ${title}`, deleted_by_employee_id || null);
    saveDatabase(database);
    broadcastUpdate();

    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// OFFICER MANAGEMENT API (SETTINGS)
app.post("/api/settings/employees", (req, res) => {
  try {
    const { full_name, position, division_id, updated_by } = req.body;
    if (!full_name || !position || !division_id) {
       res.status(400).json({ error: "Missing required employee fields." });
       return;
    }

    const employeeId = generateId();
    const newEmp: Employee = {
      id: employeeId,
      full_name,
      position,
      division_id,
      sector_id: "s1",
      display_order: database.employees.length + 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    database.employees.push(newEmp);
    logAudit("Officer", "Add Officer", `Added Officer: ${full_name} (${position})`, updated_by || null);
    saveDatabase(database);
    broadcastUpdate();

    res.status(201).json(newEmp);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/settings/employees/:id", (req, res) => {
  try {
    const { id } = req.params;
    const { full_name, position, division_id, updated_by } = req.body;

    const empIndex = database.employees.findIndex(e => e.id === id);
    if (empIndex === -1) {
       res.status(404).json({ error: "Officer not found." });
       return;
    }

    const oldEmp = database.employees[empIndex];
    database.employees[empIndex] = {
      ...oldEmp,
      full_name: full_name || oldEmp.full_name,
      position: position || oldEmp.position,
      division_id: division_id || oldEmp.division_id,
      updated_at: new Date().toISOString()
    };

    logAudit("Officer", "Update Officer", `Updated Officer: ${full_name || oldEmp.full_name}`, updated_by || null);
    saveDatabase(database);
    broadcastUpdate();

    res.json(database.employees[empIndex]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/settings/employees/:id", (req, res) => {
  try {
    const { id } = req.params;
    const { updated_by } = req.query;

    const emp = database.employees.find(e => e.id === id);
    if (!emp) {
       res.status(404).json({ error: "Officer not found." });
       return;
    }

    // Check if employee is in use in any non-deleted activities
    const activeActivities = database.activities.filter(a => a.deleted_at === null);
    const activeActivityIds = activeActivities.map(a => a.id);
    const linkedParticipants = database.activity_participants.filter(
      p => p.employee_id === id && activeActivityIds.includes(p.activity_id)
    );

    if (linkedParticipants.length > 0) {
      // Find titles of these activities
      const linkedTitles = linkedParticipants.map(p => {
        const act = activeActivities.find(a => a.id === p.activity_id);
        return act ? `"${act.title}"` : "Activity";
      }).slice(0, 3).join(", ");
      
      res.status(400).json({
        error: `Cannot delete ${emp.full_name}. This officer is attending active activities: ${linkedTitles}${linkedParticipants.length > 3 ? " and others" : ""}.`
      });
      return;
    }

    database.employees = database.employees.filter(e => e.id !== id);
    // clean up stale participants
    database.activity_participants = database.activity_participants.filter(p => p.employee_id !== id);

    logAudit("Officer", "Delete Officer", `Deleted Officer: ${emp.full_name}`, (updated_by as string) || null);
    saveDatabase(database);
    broadcastUpdate();

    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// DIVISION MANAGEMENT API (SETTINGS)
app.post("/api/settings/divisions", (req, res) => {
  try {
    const { division_name, updated_by } = req.body;
    if (!division_name) {
       res.status(400).json({ error: "Missing division name." });
       return;
    }

    const divisionId = generateId();
    const newDiv: Division = {
      id: divisionId,
      sector_id: "s1",
      division_name
    };

    database.divisions.push(newDiv);
    logAudit("Division", "Add Division", `Added Division: ${division_name}`, updated_by || null);
    saveDatabase(database);
    broadcastUpdate();

    res.status(201).json(newDiv);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/settings/divisions/:id", (req, res) => {
  try {
    const { id } = req.params;
    const { division_name, updated_by } = req.body;

    const divIndex = database.divisions.findIndex(d => d.id === id);
    if (divIndex === -1) {
       res.status(404).json({ error: "Division not found." });
       return;
    }

    const oldDiv = database.divisions[divIndex];
    database.divisions[divIndex] = {
      ...oldDiv,
      division_name: division_name || oldDiv.division_name
    };

    logAudit("Division", "Update Division", `Updated Division: ${division_name || oldDiv.division_name}`, updated_by || null);
    saveDatabase(database);
    broadcastUpdate();

    res.json(database.divisions[divIndex]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/settings/divisions/:id", (req, res) => {
  try {
    const { id } = req.params;
    const { updated_by } = req.query;

    const div = database.divisions.find(d => d.id === id);
    if (!div) {
       res.status(404).json({ error: "Division not found." });
       return;
    }

    // Check if division has officers
    const linkedEmployees = database.employees.filter(e => e.division_id === id);
    if (linkedEmployees.length > 0) {
      const linkedNames = linkedEmployees.map(e => e.full_name).slice(0, 3).join(", ");
      res.status(400).json({
        error: `Cannot delete division "${div.division_name}". It is assigned to active officers: ${linkedNames}${linkedEmployees.length > 3 ? " and others" : ""}.`
      });
      return;
    }

    database.divisions = database.divisions.filter(d => d.id !== id);
    logAudit("Division", "Delete Division", `Deleted Division: ${div.division_name}`, (updated_by as string) || null);
    saveDatabase(database);
    broadcastUpdate();

    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// CATEGORY MANAGEMENT API (SETTINGS)
app.post("/api/settings/categories", (req, res) => {
  try {
    const { category_name, color_code, updated_by } = req.body;
    if (!category_name || !color_code) {
       res.status(400).json({ error: "Missing category name or color code." });
       return;
    }

    const catId = generateId();
    const newCat: ActivityCategory = {
      id: catId,
      category_name,
      color_code
    };

    database.activity_categories.push(newCat);
    logAudit("Category", "Add Category", `Added Category: ${category_name}`, updated_by || null);
    saveDatabase(database);
    broadcastUpdate();

    res.status(201).json(newCat);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/settings/categories/:id", (req, res) => {
  try {
    const { id } = req.params;
    const { category_name, color_code, updated_by } = req.body;

    const catIndex = database.activity_categories.findIndex(c => c.id === id);
    if (catIndex === -1) {
       res.status(404).json({ error: "Category not found." });
       return;
    }

    const oldCat = database.activity_categories[catIndex];
    database.activity_categories[catIndex] = {
      ...oldCat,
      category_name: category_name || oldCat.category_name,
      color_code: color_code || oldCat.color_code
    };

    logAudit("Category", "Update Category", `Updated Category: ${category_name || oldCat.category_name}`, updated_by || null);
    saveDatabase(database);
    broadcastUpdate();

    res.json(database.activity_categories[catIndex]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/settings/categories/:id", (req, res) => {
  try {
    const { id } = req.params;
    const { updated_by } = req.query;

    const cat = database.activity_categories.find(c => c.id === id);
    if (!cat) {
       res.status(404).json({ error: "Category not found." });
       return;
    }

    // Check if category is used in active activities
    const activeActivities = database.activities.filter(a => a.category_id === id && a.deleted_at === null);
    if (activeActivities.length > 0) {
      const activeTitles = activeActivities.map(a => `"${a.title}"`).slice(0, 3).join(", ");
      res.status(400).json({
        error: `Cannot delete category "${cat.category_name}". It is currently assigned to active activities: ${activeTitles}${activeActivities.length > 3 ? " and others" : ""}.`
      });
      return;
    }

    database.activity_categories = database.activity_categories.filter(c => c.id !== id);
    logAudit("Category", "Delete Category", `Deleted Category: ${cat.category_name}`, (updated_by as string) || null);
    saveDatabase(database);
    broadcastUpdate();

    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Serve frontend build static files in production
if (process.env.NODE_ENV === "production") {
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
} else {
  // Vite dev mode
  const startVite = async () => {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  };
  startVite();
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
