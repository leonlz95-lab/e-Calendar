import {
  SppDatabase,
  Activity,
  Employee,
  Division,
  ActivityCategory,
  Sector,
  ActivityParticipant,
  AuditLog,
  PublicHoliday,
} from "../types";
import { supabase } from "./supabase";

type SupabaseErrorLike = {
  message?: string;
  details?: string;
  hint?: string;
  code?: string;
};

function getErrorMessage(
  error: SupabaseErrorLike | null | undefined,
  fallback: string
): string {
  if (!error) {
    return fallback;
  }

  const parts = [
    error.message,
    error.details,
    error.hint,
    error.code ? `Code: ${error.code}` : undefined,
  ].filter(Boolean);

  return parts.length > 0 ? parts.join(" — ") : fallback;
}

async function writeAuditLog(
  moduleName: string,
  action: string,
  description: string,
  employeeId: string | null
): Promise<void> {
  const { error } = await supabase.from("audit_logs").insert({
    module_name: moduleName,
    action,
    description,
    employee_id: employeeId || null,
  });

  if (error) {
    console.warn(
      "Audit log could not be recorded:",
      getErrorMessage(error, "Failed to record audit log")
    );
  }
}

/* -------------------------------------------------------------------------- */
/*                              DATABASE LOADING                              */
/* -------------------------------------------------------------------------- */

export async function fetchDatabase(): Promise<SppDatabase> {
  const [
    sectorsResult,
    divisionsResult,
    employeesResult,
    categoriesResult,
    activitiesResult,
    participantsResult,
    auditLogsResult,
    publicHolidaysResult,
  ] = await Promise.all([
    supabase.from("sectors").select("*").order("sector_name"),
    supabase.from("divisions").select("*").order("division_name"),
    supabase
      .from("employees")
      .select("*")
      .order("display_order", { ascending: true }),
    supabase
      .from("activity_categories")
      .select("*")
      .order("category_name", { ascending: true }),
    supabase
      .from("activities")
      .select("*")
      .is("deleted_at", null)
      .order("start_datetime", { ascending: true }),
    supabase.from("activity_participants").select("*"),
    supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500),
    supabase
      .from("public_holidays")
      .select("*")
      .order("holiday_date", { ascending: true }),
  ]);

  const results = [
    sectorsResult,
    divisionsResult,
    employeesResult,
    categoriesResult,
    activitiesResult,
    participantsResult,
    auditLogsResult,
    publicHolidaysResult,
  ];

  const firstError = results.find((result) => result.error)?.error;

  if (firstError) {
    throw new Error(
      getErrorMessage(
        firstError,
        "Failed to fetch SPP e-Calendar database"
      )
    );
  }

  return {
    sectors: (sectorsResult.data || []) as Sector[],
    divisions: (divisionsResult.data || []) as Division[],
    employees: (employeesResult.data || []) as Employee[],
    activity_categories: (categoriesResult.data ||
      []) as ActivityCategory[],
    activities: (activitiesResult.data || []) as Activity[],
    activity_participants: (participantsResult.data ||
      []) as ActivityParticipant[],
    audit_logs: (auditLogsResult.data || []) as AuditLog[],
    public_holidays: (publicHolidaysResult.data ||
      []) as PublicHoliday[],
  };
}

/* -------------------------------------------------------------------------- */
/*                              ACTIVITY ACTIONS                              */
/* -------------------------------------------------------------------------- */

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
  if (
    !activity.title.trim() ||
    !activity.category_id ||
    !activity.start_datetime ||
    !activity.end_datetime ||
    !activity.created_by_employee_id
  ) {
    throw new Error("Missing required activity fields.");
  }

  const activityPayload = {
    title: activity.title.trim(),
    category_id: activity.category_id,
    organizer: activity.organizer?.trim() || "",
    location: activity.location?.trim() || "",
    start_datetime: activity.start_datetime,
    end_datetime: activity.end_datetime,
    created_by_employee_id: activity.created_by_employee_id,
    updated_by_employee_id: null,
    deleted_at: null,
    deleted_by_employee_id: null,
  };

  const { data: newActivity, error: activityError } = await supabase
    .from("activities")
    .insert(activityPayload)
    .select("*")
    .single();

  if (activityError || !newActivity) {
    throw new Error(
      getErrorMessage(activityError, "Failed to create activity")
    );
  }

  const uniqueParticipantIds = [
    ...new Set(activity.participant_ids || []),
  ].filter(Boolean);

  if (uniqueParticipantIds.length > 0) {
    const participantRows = uniqueParticipantIds.map((employeeId) => ({
      activity_id: newActivity.id,
      employee_id: employeeId,
    }));

    const { error: participantError } = await supabase
      .from("activity_participants")
      .insert(participantRows);

    if (participantError) {
      await supabase.from("activities").delete().eq("id", newActivity.id);

      throw new Error(
        getErrorMessage(
          participantError,
          "Activity was not saved because its participants could not be added"
        )
      );
    }
  }

  await writeAuditLog(
    "Activity",
    "Create Activity",
    `Created Activity: ${newActivity.title}`,
    activity.created_by_employee_id
  );

  return newActivity as Activity;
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
  const { data: existingActivity, error: existingError } = await supabase
    .from("activities")
    .select("*")
    .eq("id", id)
    .is("deleted_at", null)
    .single();

  if (existingError || !existingActivity) {
    throw new Error(
      getErrorMessage(existingError, "Activity not found")
    );
  }

  const updatePayload: Record<string, unknown> = {
    updated_by_employee_id: activity.updated_by_employee_id || null,
    updated_at: new Date().toISOString(),
  };

  if (activity.title !== undefined) {
    updatePayload.title =
      activity.title.trim() || existingActivity.title;
  }

  if (activity.category_id !== undefined) {
    updatePayload.category_id =
      activity.category_id || existingActivity.category_id;
  }

  if (activity.organizer !== undefined) {
    updatePayload.organizer = activity.organizer.trim();
  }

  if (activity.location !== undefined) {
    updatePayload.location = activity.location.trim();
  }

  if (activity.start_datetime !== undefined) {
    updatePayload.start_datetime =
      activity.start_datetime || existingActivity.start_datetime;
  }

  if (activity.end_datetime !== undefined) {
    updatePayload.end_datetime =
      activity.end_datetime || existingActivity.end_datetime;
  }

  const { data: updatedActivity, error: updateError } = await supabase
    .from("activities")
    .update(updatePayload)
    .eq("id", id)
    .is("deleted_at", null)
    .select("*")
    .single();

  if (updateError || !updatedActivity) {
    throw new Error(
      getErrorMessage(updateError, "Failed to update activity")
    );
  }

  if (Array.isArray(activity.participant_ids)) {
    const uniqueParticipantIds = [
      ...new Set(activity.participant_ids),
    ].filter(Boolean);

    const { error: deleteParticipantsError } = await supabase
      .from("activity_participants")
      .delete()
      .eq("activity_id", id);

    if (deleteParticipantsError) {
      throw new Error(
        getErrorMessage(
          deleteParticipantsError,
          "Activity was updated, but existing participants could not be refreshed"
        )
      );
    }

    if (uniqueParticipantIds.length > 0) {
      const participantRows = uniqueParticipantIds.map((employeeId) => ({
        activity_id: id,
        employee_id: employeeId,
      }));

      const { error: insertParticipantsError } = await supabase
        .from("activity_participants")
        .insert(participantRows);

      if (insertParticipantsError) {
        throw new Error(
          getErrorMessage(
            insertParticipantsError,
            "Activity was updated, but its participants could not be saved"
          )
        );
      }
    }
  }

  await writeAuditLog(
    "Activity",
    "Update Activity",
    `Updated Activity: ${updatedActivity.title}`,
    activity.updated_by_employee_id || null
  );

  return updatedActivity as Activity;
}

export async function deleteActivity(
  id: string,
  deleted_by_employee_id: string
): Promise<void> {
  const { data: existingActivity, error: existingError } = await supabase
    .from("activities")
    .select("id, title")
    .eq("id", id)
    .is("deleted_at", null)
    .single();

  if (existingError || !existingActivity) {
    throw new Error(
      getErrorMessage(existingError, "Activity not found")
    );
  }

  const { error } = await supabase
    .from("activities")
    .update({
      deleted_at: new Date().toISOString(),
      deleted_by_employee_id: deleted_by_employee_id || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .is("deleted_at", null);

  if (error) {
    throw new Error(
      getErrorMessage(error, "Failed to delete activity")
    );
  }

  await writeAuditLog(
    "Activity",
    "Delete Activity",
    `Deleted Activity: ${existingActivity.title}`,
    deleted_by_employee_id || null
  );
}

/* -------------------------------------------------------------------------- */
/*                            SETTINGS: OFFICERS                              */
/* -------------------------------------------------------------------------- */

export async function addEmployee(emp: {
  full_name: string;
  position: string;
  division_id: string;
  updated_by: string;
}): Promise<Employee> {
  if (
    !emp.full_name.trim() ||
    !emp.position.trim() ||
    !emp.division_id
  ) {
    throw new Error("Missing required employee fields.");
  }

  const { data: division, error: divisionError } = await supabase
    .from("divisions")
    .select("sector_id")
    .eq("id", emp.division_id)
    .single();

  if (divisionError || !division) {
    throw new Error(
      getErrorMessage(
        divisionError,
        "The selected division could not be found"
      )
    );
  }

  const { data: lastEmployee, error: orderError } = await supabase
    .from("employees")
    .select("display_order")
    .order("display_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (orderError) {
    throw new Error(
      getErrorMessage(orderError, "Failed to determine display order")
    );
  }

  const nextDisplayOrder = (lastEmployee?.display_order ?? 0) + 1;

  const { data: newEmployee, error } = await supabase
    .from("employees")
    .insert({
      full_name: emp.full_name.trim(),
      position: emp.position.trim(),
      division_id: emp.division_id,
      sector_id: division.sector_id,
      display_order: nextDisplayOrder,
    })
    .select("*")
    .single();

  if (error || !newEmployee) {
    throw new Error(
      getErrorMessage(error, "Failed to add officer")
    );
  }

  await writeAuditLog(
    "Officer",
    "Add Officer",
    `Added Officer: ${newEmployee.full_name} (${newEmployee.position})`,
    emp.updated_by || null
  );

  return newEmployee as Employee;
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
  const { data: existingEmployee, error: existingError } = await supabase
    .from("employees")
    .select("*")
    .eq("id", id)
    .single();

  if (existingError || !existingEmployee) {
    throw new Error(
      getErrorMessage(existingError, "Officer not found")
    );
  }

  const updatePayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (emp.full_name !== undefined) {
    updatePayload.full_name =
      emp.full_name.trim() || existingEmployee.full_name;
  }

  if (emp.position !== undefined) {
    updatePayload.position =
      emp.position.trim() || existingEmployee.position;
  }

  if (emp.division_id !== undefined) {
    const { data: division, error: divisionError } = await supabase
      .from("divisions")
      .select("id, sector_id")
      .eq("id", emp.division_id)
      .single();

    if (divisionError || !division) {
      throw new Error(
        getErrorMessage(
          divisionError,
          "The selected division could not be found"
        )
      );
    }

    updatePayload.division_id = division.id;
    updatePayload.sector_id = division.sector_id;
  }

  const { data: updatedEmployee, error } = await supabase
    .from("employees")
    .update(updatePayload)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !updatedEmployee) {
    throw new Error(
      getErrorMessage(error, "Failed to update officer")
    );
  }

  await writeAuditLog(
    "Officer",
    "Update Officer",
    `Updated Officer: ${updatedEmployee.full_name}`,
    emp.updated_by || null
  );

  return updatedEmployee as Employee;
}

export async function deleteEmployee(
  id: string,
  updated_by: string
): Promise<void> {
  const { data: employee, error: employeeError } = await supabase
    .from("employees")
    .select("*")
    .eq("id", id)
    .single();

  if (employeeError || !employee) {
    throw new Error(
      getErrorMessage(employeeError, "Officer not found")
    );
  }

  const { data: linkedParticipants, error: participantError } =
    await supabase
      .from("activity_participants")
      .select("activity_id")
      .eq("employee_id", id);

  if (participantError) {
    throw new Error(
      getErrorMessage(
        participantError,
        "Failed to check the officer's activities"
      )
    );
  }

  const activityIds = [
    ...new Set(
      (linkedParticipants || []).map(
        (participant) => participant.activity_id
      )
    ),
  ];

  if (activityIds.length > 0) {
    const { data: activeActivities, error: activityError } = await supabase
      .from("activities")
      .select("id, title")
      .in("id", activityIds)
      .is("deleted_at", null);

    if (activityError) {
      throw new Error(
        getErrorMessage(
          activityError,
          "Failed to check the officer's active activities"
        )
      );
    }

    if (activeActivities && activeActivities.length > 0) {
      const titles = activeActivities
        .slice(0, 3)
        .map((activity) => `"${activity.title}"`)
        .join(", ");

      throw new Error(
        `Cannot delete ${employee.full_name}. This officer is attending active activities: ${titles}${
          activeActivities.length > 3 ? " and others" : ""
        }.`
      );
    }
  }

  const { error: cleanParticipantsError } = await supabase
    .from("activity_participants")
    .delete()
    .eq("employee_id", id);

  if (cleanParticipantsError) {
    throw new Error(
      getErrorMessage(
        cleanParticipantsError,
        "Failed to remove the officer's previous participant records"
      )
    );
  }

  const { error: deleteError } = await supabase
    .from("employees")
    .delete()
    .eq("id", id);

  if (deleteError) {
    throw new Error(
      getErrorMessage(
        deleteError,
        "Failed to delete officer. The officer may still be referenced by an activity or audit record"
      )
    );
  }

  await writeAuditLog(
    "Officer",
    "Delete Officer",
    `Deleted Officer: ${employee.full_name}`,
    updated_by || null
  );
}

/* -------------------------------------------------------------------------- */
/*                            SETTINGS: DIVISIONS                             */
/* -------------------------------------------------------------------------- */

export async function addDivision(div: {
  division_name: string;
  updated_by: string;
}): Promise<Division> {
  if (!div.division_name.trim()) {
    throw new Error("Missing division name.");
  }

  const { data: sector, error: sectorError } = await supabase
    .from("sectors")
    .select("id")
    .limit(1)
    .single();

  if (sectorError || !sector) {
    throw new Error(
      getErrorMessage(
        sectorError,
        "No sector is available for this division"
      )
    );
  }

  const { data: newDivision, error } = await supabase
    .from("divisions")
    .insert({
      division_name: div.division_name.trim(),
      sector_id: sector.id,
    })
    .select("*")
    .single();

  if (error || !newDivision) {
    throw new Error(
      getErrorMessage(error, "Failed to add division")
    );
  }

  await writeAuditLog(
    "Division",
    "Add Division",
    `Added Division: ${newDivision.division_name}`,
    div.updated_by || null
  );

  return newDivision as Division;
}

export async function updateDivision(
  id: string,
  div: {
    division_name: string;
    updated_by: string;
  }
): Promise<Division> {
  if (!div.division_name.trim()) {
    throw new Error("Division name cannot be empty.");
  }

  const { data: updatedDivision, error } = await supabase
    .from("divisions")
    .update({
      division_name: div.division_name.trim(),
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !updatedDivision) {
    throw new Error(
      getErrorMessage(error, "Failed to update division")
    );
  }

  await writeAuditLog(
    "Division",
    "Update Division",
    `Updated Division: ${updatedDivision.division_name}`,
    div.updated_by || null
  );

  return updatedDivision as Division;
}

export async function deleteDivision(
  id: string,
  updated_by: string
): Promise<void> {
  const { data: division, error: divisionError } = await supabase
    .from("divisions")
    .select("*")
    .eq("id", id)
    .single();

  if (divisionError || !division) {
    throw new Error(
      getErrorMessage(divisionError, "Division not found")
    );
  }

  const { data: linkedEmployees, error: employeesError } = await supabase
    .from("employees")
    .select("id, full_name")
    .eq("division_id", id);

  if (employeesError) {
    throw new Error(
      getErrorMessage(
        employeesError,
        "Failed to check officers assigned to this division"
      )
    );
  }

  if (linkedEmployees && linkedEmployees.length > 0) {
    const names = linkedEmployees
      .slice(0, 3)
      .map((employee) => employee.full_name)
      .join(", ");

    throw new Error(
      `Cannot delete division "${division.division_name}". It is assigned to active officers: ${names}${
        linkedEmployees.length > 3 ? " and others" : ""
      }.`
    );
  }

  const { error: deleteError } = await supabase
    .from("divisions")
    .delete()
    .eq("id", id);

  if (deleteError) {
    throw new Error(
      getErrorMessage(deleteError, "Failed to delete division")
    );
  }

  await writeAuditLog(
    "Division",
    "Delete Division",
    `Deleted Division: ${division.division_name}`,
    updated_by || null
  );
}

/* -------------------------------------------------------------------------- */
/*                            SETTINGS: CATEGORIES                            */
/* -------------------------------------------------------------------------- */

export async function addCategory(cat: {
  category_name: string;
  color_code: string;
  updated_by: string;
}): Promise<ActivityCategory> {
  if (!cat.category_name.trim() || !cat.color_code.trim()) {
    throw new Error("Missing category name or color code.");
  }

  const { data: newCategory, error } = await supabase
    .from("activity_categories")
    .insert({
      category_name: cat.category_name.trim(),
      color_code: cat.color_code.trim(),
    })
    .select("*")
    .single();

  if (error || !newCategory) {
    throw new Error(
      getErrorMessage(error, "Failed to add category")
    );
  }

  await writeAuditLog(
    "Category",
    "Add Category",
    `Added Category: ${newCategory.category_name}`,
    cat.updated_by || null
  );

  return newCategory as ActivityCategory;
}

export async function updateCategory(
  id: string,
  cat: {
    category_name?: string;
    color_code?: string;
    updated_by: string;
  }
): Promise<ActivityCategory> {
  const { data: existingCategory, error: existingError } = await supabase
    .from("activity_categories")
    .select("*")
    .eq("id", id)
    .single();

  if (existingError || !existingCategory) {
    throw new Error(
      getErrorMessage(existingError, "Category not found")
    );
  }

  const updatePayload: Record<string, unknown> = {};

  if (cat.category_name !== undefined) {
    updatePayload.category_name =
      cat.category_name.trim() || existingCategory.category_name;
  }

  if (cat.color_code !== undefined) {
    updatePayload.color_code =
      cat.color_code.trim() || existingCategory.color_code;
  }

  const { data: updatedCategory, error } = await supabase
    .from("activity_categories")
    .update(updatePayload)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !updatedCategory) {
    throw new Error(
      getErrorMessage(error, "Failed to update category")
    );
  }

  await writeAuditLog(
    "Category",
    "Update Category",
    `Updated Category: ${updatedCategory.category_name}`,
    cat.updated_by || null
  );

  return updatedCategory as ActivityCategory;
}

export async function deleteCategory(
  id: string,
  updated_by: string
): Promise<void> {
  const { data: category, error: categoryError } = await supabase
    .from("activity_categories")
    .select("*")
    .eq("id", id)
    .single();

  if (categoryError || !category) {
    throw new Error(
      getErrorMessage(categoryError, "Category not found")
    );
  }

  const { data: activeActivities, error: activitiesError } =
    await supabase
      .from("activities")
      .select("id, title")
      .eq("category_id", id)
      .is("deleted_at", null);

  if (activitiesError) {
    throw new Error(
      getErrorMessage(
        activitiesError,
        "Failed to check activities using this category"
      )
    );
  }

  if (activeActivities && activeActivities.length > 0) {
    const titles = activeActivities
      .slice(0, 3)
      .map((activity) => `"${activity.title}"`)
      .join(", ");

    throw new Error(
      `Cannot delete category "${category.category_name}". It is currently assigned to active activities: ${titles}${
        activeActivities.length > 3 ? " and others" : ""
      }.`
    );
  }

  const { error: deleteError } = await supabase
    .from("activity_categories")
    .delete()
    .eq("id", id);

  if (deleteError) {
    throw new Error(
      getErrorMessage(deleteError, "Failed to delete category")
    );
  }

  await writeAuditLog(
    "Category",
    "Delete Category",
    `Deleted Category: ${category.category_name}`,
    updated_by || null
  );
}

/* -------------------------------------------------------------------------- */
/*                            SUPABASE REALTIME                               */
/* -------------------------------------------------------------------------- */

export function subscribeToRealtime(
  onReload: () => void
): () => void {
  let reloadTimer: ReturnType<typeof setTimeout> | null = null;

  const scheduleReload = () => {
    if (reloadTimer) {
      clearTimeout(reloadTimer);
    }

    reloadTimer = setTimeout(() => {
      onReload();
      reloadTimer = null;
    }, 250);
  };

  const channel = supabase
    .channel("spp-e-calendar-realtime")
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "activities",
      },
      scheduleReload
    )
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "activity_participants",
      },
      scheduleReload
    )
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "employees",
      },
      scheduleReload
    )
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "divisions",
      },
      scheduleReload
    )
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "activity_categories",
      },
      scheduleReload
    )
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "audit_logs",
      },
      scheduleReload
    )
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "public_holidays",
      },
      scheduleReload
    )
    .subscribe((status) => {
      if (status === "CHANNEL_ERROR") {
        console.warn(
          "Supabase Realtime channel encountered an error."
        );
      }

      if (status === "TIMED_OUT") {
        console.warn(
          "Supabase Realtime connection timed out."
        );
      }
    });

  return () => {
    if (reloadTimer) {
      clearTimeout(reloadTimer);
    }

    void supabase.removeChannel(channel);
  };
}
