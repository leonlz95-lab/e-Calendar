import React from "react";
import { SppDatabase, Employee, Division } from "../types";
import { Users, Mail, Phone, Landmark, Award } from "lucide-react";
import { useLanguage } from "../i18n";

interface OfficerDirectoryProps {
  db: SppDatabase;
}

export default function OfficerDirectory({ db }: OfficerDirectoryProps) {
  const { t } = useLanguage();
  const { employees, divisions } = db;


  // Get employees by division sorted by custom hierarchical ranking
  const getEmployeesInDivision = (divId: string) => {
    const getPositionRank = (posName: string): number => {
      const pos = posName.toLowerCase().trim();
      if (pos.includes("ketua sektor") || pos.includes("timbalan pengarah")) {
        return 1;
      }
      if (pos.includes("penolong pegawai perancang bandar dan desa")) {
        return 3;
      }
      if (pos.includes("pegawai perancang bandar dan desa")) {
        return 2;
      }
      if (pos.includes("pelukis pelan")) {
        return 4;
      }
      if (pos.includes("setiausaha pejabat") || pos.includes("pembantu setiausaha pejabat")) {
        return 5;
      }
      return 6; // lain-lain
    };

    return employees
      .filter((e) => e.division_id === divId)
      .sort((a, b) => {
        const rankA = getPositionRank(a.position);
        const rankB = getPositionRank(b.position);
        if (rankA !== rankB) {
          return rankA - rankB;
        }
        return a.full_name.localeCompare(b.full_name);
      });
  };

  // Helper to get initials
  const getInitials = (name: string) => {
    const parts = name.split(" ");
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  return (
    <div className="space-y-6" id="spp-directory-root">
      {/* Title Header */}
      <div className="border-b border-gray-200 pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 font-sans" id="dir-title">
          {t.directoryTitle}
        </h1>
        <p className="text-sm text-slate-500 font-sans mt-1" id="dir-subtitle">
          {t.directorySubtitle}
        </p>
      </div>

      {/* Directory Grid */}
      <div className="space-y-8" id="dir-sections">
        {divisions.map((div) => {
          const divEmployees = getEmployeesInDivision(div.id);
          if (divEmployees.length === 0) return null;

          return (
            <div key={div.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-2xs" id={`dir-div-card-${div.id}`}>
              {/* Division Header Banner */}
              <div className="px-6 py-4.5 bg-slate-50 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-md bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-700">
                    <Landmark className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 font-sans leading-none">
                      {div.division_name}
                    </h3>
                    <p className="text-[11px] font-semibold text-slate-400 font-mono mt-1 tracking-wider uppercase">
                      {t.divisionUnitLabel}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 border border-slate-200/50">
                  {divEmployees.length} {t.officerCountLabel}
                </span>
              </div>

              {/* Officers Directory List */}
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id={`dir-div-grid-${div.id}`}>
                {divEmployees.map((emp) => (
                  <div
                    key={emp.id}
                    className="flex gap-4 p-4 border border-gray-100 rounded-xl bg-white hover:shadow-xs hover:border-gray-200 transition-all group"
                  >
                    {/* Visual Avatar */}
                    <div className="h-12 w-12 rounded-full bg-slate-100 border border-slate-200/40 flex items-center justify-center text-slate-700 font-bold text-sm tracking-tight shadow-2xs group-hover:bg-orange-50 group-hover:text-orange-700 group-hover:border-orange-100 transition-colors shrink-0">
                      {getInitials(emp.full_name)}
                    </div>

                    {/* Officer info */}
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-slate-900 group-hover:text-orange-600 transition-colors leading-snug truncate" title={emp.full_name}>
                        {emp.full_name}
                      </h4>
                      
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Award className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="truncate leading-none">{emp.position}</span>
                      </div>

                      {/* Mock credentials for government display directories */}
                      <div className="flex items-center gap-3 pt-2 text-[10px] text-slate-400 font-mono">
                        <span className="hover:text-slate-600">JPW Sabah</span>
                        <span>•</span>
                        <span className="hover:text-slate-600">Internal Office</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
