import { SppDatabase, Activity, Employee, Division, ActivityCategory } from "../types";

const API_BASE = "/api";

export async function fetchDatabase(): Promise<SppDatabase> {
  const res = await fetch(`${API_BASE}/db`);
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to fetch database");
  }
  return res.json();
}

// Activity Actions
export async function createActivity(activity: {
  title: string;
  category_id: string;
  organizer: string;
  location: string;
  start_datetime: string;
  end_datetime: string;
  participant_ids: string[];
  created_by_employee_id: string;
}): Promise<Activity> {
  const res = await fetch(`${API_BASE}/activities`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(activity),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to create activity");
  }
  return res.json();
}

export async function updateActivity(
  id: string,
  activity: {
    title?: string;
    category_id?: string;
    organizer?: string;
    location?: string;
    start_datetime?: string;
    end_datetime?: string;
    participant_ids?: string[];
    updated_by_employee_id: string;
  }
): Promise<Activity> {
  const res = await fetch(`${API_BASE}/activities/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(activity),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to update activity");
  }
  return res.json();
}

export async function deleteActivity(id: string, deleted_by_employee_id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/activities/${id}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ deleted_by_employee_id }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to delete activity");
  }
}

// Settings: Officers
export async function addEmployee(emp: {
  full_name: string;
  position: string;
  division_id: string;
  updated_by: string;
}): Promise<Employee> {
  const res = await fetch(`${API_BASE}/settings/employees`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(emp),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to add officer");
  }
  return res.json();
}

export async function updateEmployee(
  id: string,
  emp: {
    full_name?: string;
    position?: string;
    division_id?: string;
    updated_by: string;
  }
): Promise<Employee> {
  const res = await fetch(`${API_BASE}/settings/employees/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(emp),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to update officer");
  }
  return res.json();
}

export async function deleteEmployee(id: string, updated_by: string): Promise<void> {
  const res = await fetch(`${API_BASE}/settings/employees/${id}?updated_by=${encodeURIComponent(updated_by)}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to delete officer");
  }
}

// Settings: Divisions
export async function addDivision(div: { division_name: string; updated_by: string }): Promise<Division> {
  const res = await fetch(`${API_BASE}/settings/divisions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(div),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to add division");
  }
  return res.json();
}

export async function updateDivision(
  id: string,
  div: { division_name: string; updated_by: string }
): Promise<Division> {
  const res = await fetch(`${API_BASE}/settings/divisions/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(div),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to update division");
  }
  return res.json();
}

export async function deleteDivision(id: string, updated_by: string): Promise<void> {
  const res = await fetch(`${API_BASE}/settings/divisions/${id}?updated_by=${encodeURIComponent(updated_by)}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to delete division");
  }
}

// Settings: Categories
export async function addCategory(cat: { category_name: string; color_code: string; updated_by: string }): Promise<ActivityCategory> {
  const res = await fetch(`${API_BASE}/settings/categories`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cat),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to add category");
  }
  return res.json();
}

export async function updateCategory(
  id: string,
  cat: { category_name?: string; color_code?: string; updated_by: string }
): Promise<ActivityCategory> {
  const res = await fetch(`${API_BASE}/settings/categories/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cat),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to update category");
  }
  return res.json();
}

export async function deleteCategory(id: string, updated_by: string): Promise<void> {
  const res = await fetch(`${API_BASE}/settings/categories/${id}?updated_by=${encodeURIComponent(updated_by)}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to delete category");
  }
}

// Subscribe to Realtime Updates
export function subscribeToRealtime(onReload: () => void): () => void {
  const eventSource = new EventSource(`${API_BASE}/realtime`);
  
  eventSource.onmessage = (event) => {
    if (event.data === "reload") {
      onReload();
    }
  };

  eventSource.onerror = (err) => {
    console.warn("SSE connection error, closing. Will attempt connection on next render.", err);
    eventSource.close();
  };

  return () => {
    eventSource.close();
  };
}
