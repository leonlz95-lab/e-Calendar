export interface Sector {
  id: string;
  sector_name: string;
}

export interface Division {
  id: string;
  sector_id: string;
  division_name: string;
}

export interface Employee {
  id: string;
  full_name: string;
  position: string;
  division_id: string;
  sector_id: string;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ActivityCategory {
  id: string;
  category_name: string;
  color_code: string;
}

export interface Activity {
  id: string;
  title: string;
  category_id: string;
  organizer: string;
  location: string;
  start_datetime: string;
  end_datetime: string;
  created_by_employee_id: string;
  updated_by_employee_id: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  deleted_by_employee_id: string | null;
}

export interface ActivityParticipant {
  id: string;
  activity_id: string;
  employee_id: string;
}

export interface AuditLog {
  id: string;
  module_name: string;
  action: string;
  description: string;
  employee_id: string | null; // NULL if system
  created_at: string;
}

export interface PublicHoliday {
  id: string;
  holiday_name: string;
  holiday_date: string; // YYYY-MM-DD
  state: string; // 'Malaysia' or 'Sabah'
  color_code: string; // '#B91C1C'
  created_at: string;
  updated_at: string;
}

export interface SppDatabase {
  sectors: Sector[];
  divisions: Division[];
  employees: Employee[];
  activity_categories: ActivityCategory[];
  activities: Activity[];
  activity_participants: ActivityParticipant[];
  audit_logs: AuditLog[];
  public_holidays?: PublicHoliday[];
}
