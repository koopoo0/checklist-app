import { supabase } from "./supabaseClient";
export type Checklist = {
  id: string;
  user_id: string;
  title: string;
  headers: string[];
  rows: string[][];
  created_at: string;
  updated_at: string;
};

export type ChecklistSummary = {
  id: string;
  title: string;
  updated_at: string;
};

// チェックリスト一覧を取得
export async function getChecklists(
  userId: string,
): Promise<ChecklistSummary[]> {
  const { data, error } = await supabase
    .from("checklists")
    .select("id, title, updated_at")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("Error fetching checklists:", error);
    throw error;
  }

  return data || [];
}

// チェックリストを取得
export async function getChecklist(
  id: string,
  userId: string,
): Promise<Checklist | null> {
  const { data, error } = await supabase
    .from("checklists")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      return null;
    }
    console.error("Error fetching checklist:", error);
    throw error;
  }

  return data;
}

// チェックリストを作成
export async function createChecklist(userId: string): Promise<Checklist> {
  const { data, error } = await supabase
    .from("checklists")
    .insert([
      {
        user_id: userId,
        title: "新しいチェックリスト",
        headers: ["名前", "項目1", "項目2", "項目3", "チェック"],
        rows: [
          ["", "", "", "", ""],
          ["", "", "", "", ""],
          ["", "", "", "", ""],
          ["", "", "", "", ""],
          ["", "", "", "", ""],
          ["", "", "", "", ""],
        ],
      },
    ])
    .select()
    .single();

  if (error) {
    console.error("Error creating checklist:", error);
    throw error;
  }

  return data;
}

// チェックリストを更新
export async function updateChecklist(
  id: string,
  userId: string,
  data: {
    title?: string;
    headers?: string[];
    rows?: string[][];
  },
): Promise<void> {
  const { error } = await supabase
    .from("checklists")
    .update({
      ...data,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", userId);

  if (error) {
    console.error("Error updating checklist:", error);
    throw error;
  }
}

// チェックリストを削除
export async function deleteChecklist(
  id: string,
  userId: string,
): Promise<void> {
  const { error } = await supabase
    .from("checklists")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) {
    console.error("Error deleting checklist:", error);
    throw error;
  }
}
