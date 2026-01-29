"use client";

import { useState, useEffect, startTransition, useRef } from "react";
import type { Snapshot } from "../../checklist/types";
import { getChecklist, updateChecklist } from "../../../lib/checklists";

const DEFAULT_TITLE = "新しいチェックリスト";
const DEFAULT_HEADERS = ["名前", "項目1", "項目2", "項目3", "チェック"];
const DEFAULT_ROWS = [
  ["", "", "", "", ""],
  ["", "", "", "", ""],
  ["", "", "", "", ""],
  ["", "", "", "", ""],
  ["", "", "", "", ""],
  ["", "", "", "", ""],
];

export function useChecklist(checklistId: string, userId: string | null) {
  const cellWidth = "w-30";

  // サーバー/クライアントで同じ初期値を使う（Hydrationエラーを防ぐ）
  const [title, setTitle] = useState(DEFAULT_TITLE);
  const [headers, setHeaders] = useState<string[]>(DEFAULT_HEADERS);
  const [rows, setRows] = useState<string[][]>(DEFAULT_ROWS);

  const [focusedRow, setFocusedRow] = useState<number | null>(null);
  const [focusedCol, setFocusedCol] = useState<number | null>(null);
  const [checkMode, setCheckMode] = useState(false);
  const [history, setHistory] = useState<Snapshot[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // デバウンス用
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  /* ---------- データの読み込み ---------- */
  useEffect(() => {
    if (!userId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        const data = await getChecklist(checklistId, userId);
        startTransition(() => {
          if (data) {
            setTitle(data.title);
            setHeaders(data.headers);
            setRows(data.rows);
          }
          setIsHydrated(true);
          setLoading(false);
        });
      } catch (err) {
        console.error("Error loading checklist:", err);
        setError("チェックリストの読み込みに失敗しました");
        setLoading(false);
      }
    };

    loadData();
  }, [checklistId, userId]);

  /* ---------- データの永続化（デバウンス付き） ---------- */
  useEffect(() => {
    if (!isHydrated || !userId) return;

    // 既存のタイマーをキャンセル
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // 500ms後に保存
    saveTimeoutRef.current = setTimeout(async () => {
      try {
        await updateChecklist(checklistId, userId, { title, headers, rows });
      } catch (err) {
        console.error("Error saving checklist:", err);
      }
    }, 500);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [title, headers, rows, isHydrated, checklistId, userId]);

  /* ---------- 履歴 ---------- */
  const saveHistory = () => {
    setHistory((h) => [
      ...h,
      { headers: [...headers], rows: rows.map((r) => [...r]) },
    ]);
  };

  /* ---------- 操作 ---------- */
  const updateCell = (r: number, c: number, v: string) => {
    setRows((rows) => {
      const copy = rows.map((row) => [...row]);
      copy[r][c] = v;
      return copy;
    });
  };

  const toggleCheck = (r: number, c: number) => {
    saveHistory();

    const next = rows[r][c] === "✓" ? "" : "✓";
    updateCell(r, c, next);

    if (next === "✓") {
      requestAnimationFrame(() => {
        (document.activeElement as HTMLElement)?.blur();
      });
    }
  };

  const addRow = (index: number) => {
    saveHistory();
    const newRow = Array(headers.length).fill("");
    setRows([...rows.slice(0, index + 1), newRow, ...rows.slice(index + 1)]);
  };

  const addColumn = (index: number) => {
    saveHistory();
    setHeaders([
      ...headers.slice(0, index + 1),
      "",
      ...headers.slice(index + 1),
    ]);

    setRows((rows) =>
      rows.map((r) => [...r.slice(0, index + 1), "", ...r.slice(index + 1)]),
    );
  };

  const deleteFocusedRow = () => {
    if (focusedRow === null) return;
    saveHistory();
    setRows(rows.filter((_, i) => i !== focusedRow));
    setFocusedRow(null);
  };

  const deleteFocusedColumn = () => {
    if (focusedCol === null || focusedCol === 0) return;
    saveHistory();
    setHeaders(headers.filter((_, i) => i !== focusedCol));
    setRows((rows) => rows.map((r) => r.filter((_, i) => i !== focusedCol)));
    setFocusedCol(null);
  };

  const undo = () => {
    const last = history.at(-1);
    if (!last) return;
    setHeaders(last.headers);
    setRows(last.rows);
    setHistory((h) => h.slice(0, -1));
  };

  const clearFocus = () => {
    setFocusedRow(null);
    setFocusedCol(null);
    (document.activeElement as HTMLElement)?.blur();
  };

  return {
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
  };
}
