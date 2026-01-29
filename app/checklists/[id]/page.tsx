"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "../../../contexts/AuthContext";
import { useChecklist } from "./useChecklist";
import ChecklistTable from "../../checklist/components/ChecklistTable";
import ActionBar from "../../checklist/components/ActionBar";
import TitleInput from "../../checklist/components/TitleInput";

export default function ChecklistPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const checklistId = params.id as string;

  const {
    title,
    setTitle,
    headers,
    setHeaders,
    rows,
    focusedRow,
    focusedCol,
    checkMode,
    setCheckMode,

    cellWidth,

    updateCell,
    toggleCheck,
    addRow,
    addColumn,
    deleteFocusedRow,
    deleteFocusedColumn,
    undo,
    clearFocus,
    setFocusedRow,
    setFocusedCol,

    loading,
    error,
  } = useChecklist(checklistId, user?.id || null);

  // 認証チェック
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth");
    }
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">読み込み中...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="p-8 h-screen overflow-auto">
      {/* 戻るボタン */}
      <div className="mt-10 mb-10">
        <button
          onClick={() => router.push("/checklists")}
          className="text-blue-600 hover:text-blue-800"
        >
          ← チェックリスト一覧に戻る
        </button>
      </div>

      <TitleInput title={title} setTitle={setTitle} />

      <ChecklistTable
        headers={headers}
        rows={rows}
        cellWidth={cellWidth}
        checkMode={checkMode}
        setHeaders={setHeaders}
        updateCell={updateCell}
        toggleCheck={toggleCheck}
        setFocusedRow={setFocusedRow}
        setFocusedCol={setFocusedCol}
      />

      <ActionBar
        focusedRow={focusedRow}
        focusedCol={focusedCol}
        checkMode={checkMode}
        addRow={addRow}
        addColumn={addColumn}
        deleteFocusedRow={deleteFocusedRow}
        deleteFocusedColumn={deleteFocusedColumn}
        undo={undo}
        clearFocus={clearFocus}
        setCheckMode={setCheckMode}
      />
    </div>
  );
}
