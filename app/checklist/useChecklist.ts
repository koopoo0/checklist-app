"use client";

import { useState, useEffect, startTransition } from "react";
import type { Snapshot } from "./types";

const STORAGE_KEY = "checklist-data";

const DEFAULT_TITLE = "ポケモンカード購入チェック";
const DEFAULT_HEADERS = [
  "比較項目",
  "レギュ",
  "レアリティ",
  "枚数",
  "店名",
  "店名",
  "相場",
  "購入済",
];
const DEFAULT_ROWS = [
  ["リザードン", "SV", "SR", "1", "秋葉原店", "", "15000円", ""],
  ["ピカチュウ", "SV", "AR", "2", "池袋店", "新宿店", "3000円", ""],
  ["ピカチュウ", "SV", "AR", "2", "池袋店", "新宿店", "3000円", ""],
  ["ピカチュウ", "SV", "AR", "2", "池袋店", "新宿店", "3000円", ""],
];

type SavedData = {
  title: string;
  headers: string[];
  rows: string[][];
};

function loadFromStorage(): SavedData | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    return JSON.parse(stored) as SavedData;
  } catch {
    return null;
  }
}

function saveToStorage(data: SavedData) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // localStorageへの保存に失敗した場合は無視
  }
}

export function useChecklist() {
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

  /* ---------- データの読み込み（クライアント側のみ、初回マウント時） ---------- */
  useEffect(() => {
    const savedData = loadFromStorage();
    // startTransitionでラップして、優先度の低い更新として扱う（警告を回避）
    startTransition(() => {
      if (savedData) {
        setTitle(savedData.title);
        setHeaders(savedData.headers);
        setRows(savedData.rows);
      }
      setIsHydrated(true);
    });
  }, []);

  /* ---------- データの永続化（Hydration完了後のみ） ---------- */
  useEffect(() => {
    if (isHydrated) {
      saveToStorage({ title, headers, rows });
    }
  }, [title, headers, rows, isHydrated]);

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
  };
}
