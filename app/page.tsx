"use client";
import { useRef, useState } from "react";

type Snapshot = {
  headers: string[];
  rows: string[][];
};

export default function Page() {
  const [title, setTitle] = useState("ポケモンカード購入チェック");
  const [headers, setHeaders] = useState([
    "比較項目",
    "レギュ",
    "レアリティ",
    "枚数",
    "店名",
    "店名",
    "相場",
    "購入済",
  ]);

  const [rows, setRows] = useState<string[][]>([
    ["リザードン", "SV", "SR", "1", "秋葉原店", "", "15000円", ""],
    ["ピカチュウ", "SV", "AR", "2", "池袋店", "新宿店", "3000円", ""],
    ["ミュウ", "SV", "UR", "1", "", "", "25000円", ""],
    ["ミュウ", "SV", "UR", "1", "", "", "25000円", ""],
    ["ミュウ", "SV", "UR", "1", "", "", "25000円", ""],
  ]);
  const cellWidth = "w-30";
  const [focusedRow, setFocusedRow] = useState<number | null>(null);
  const [focusedCol, setFocusedCol] = useState<number | null>(null);
  const headerRefs = useRef<(HTMLInputElement | null)[]>([]);
  const inputRefs = useRef<(HTMLInputElement | null)[][]>([]);
  const [history, setHistory] = useState<Snapshot[]>([]);

  const [checkMode, setCheckMode] = useState(false);
  const toggleCheck = (r: number, c: number) => {
    saveHistory();
    setRows((rows) => {
      const copy = rows.map((row) => [...row]);
      copy[r][c] = copy[r][c] === "✓" ? "" : "✓";
      return copy;
    });
  };

  /* ---------- 履歴保存 ---------- */
  const saveHistory = () => {
    setHistory((h) => [
      ...h,
      {
        headers: [...headers],
        rows: rows.map((r) => [...r]),
      },
    ]);
  };

  /* ---------- 更新 ---------- */
  const updateCell = (r: number, c: number, v: string) => {
    const copy = [...rows];
    copy[r][c] = v;
    setRows(copy);
  };

  /* ---------- 追加 ---------- */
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

  /* ---------- 削除 ---------- */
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

  /* ---------- Undo ---------- */
  const undo = () => {
    const last = history[history.length - 1];
    if (!last) return;
    setHeaders(last.headers);
    setRows(last.rows);
    setHistory(history.slice(0, -1));
  };

  const clearFocus = () => {
    setFocusedRow(null);
    setFocusedCol(null);
    (document.activeElement as HTMLElement)?.blur();
  };
  const [isComposing, setIsComposing] = useState(false);

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    r: number,
    c: number,
  ) => {
    if (e.key !== "Enter" || isComposing) return;

    e.preventDefault();

    const next =
      c + 1 < headers.length
        ? { r, c: c + 1 }
        : r + 1 < rows.length
          ? { r: r + 1, c: 0 }
          : null;

    if (next) {
      inputRefs.current[next.r]?.[next.c]?.focus();
    } else {
      (e.target as HTMLInputElement).blur();
      setFocusedRow(null);
      setFocusedCol(null);
    }
  };
  const handleHeaderKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    c: number,
  ) => {
    if (e.key !== "Enter" || isComposing) return;

    e.preventDefault();

    // 右のヘッダーへ
    if (c + 1 < headers.length) {
      headerRefs.current[c + 1]?.focus();
      return;
    }

    // 最後のヘッダー → tbody 1行目
    inputRefs.current[0]?.[0]?.focus();
  };
  return (
    <div className="p-15 h-screen overflow-auto">
      {/* タイトル */}
      <div className="mb-10 relative inline-block">
        {/* 表示用（文字幅を決める） */}
        <span
          className="text-2xl font-bold invisible whitespace-pre"
          aria-hidden
        >
          {title || "チェックリストのタイトル"}
        </span>

        {/* 下線 */}
        <div className="absolute left-0 right-0 bottom-0 border-b-2 border-gray-600" />

        {/* 入力欄 */}
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="チェックリストのタイトル"
          className="absolute left-0 top-0 text-2xl font-bold bg-transparent focus:outline-none w-full"
        />
      </div>

      <table className="border-collapse min-w-max">
        <thead className="sticky top-0 bg-gray-200 z-10">
          <tr>
            {headers.map((h, i) => (
              <th key={i} className={`border ${cellWidth} px-5 py-1`}>
                <input
                  ref={(el) => {
                    headerRefs.current[i] = el;
                  }}
                  value={h}
                  onChange={(e) => {
                    const copy = [...headers];
                    copy[i] = e.target.value;
                    setHeaders(copy);
                  }}
                  onKeyDown={(e) => handleHeaderKeyDown(e, i)}
                  onCompositionStart={() => setIsComposing(true)}
                  onCompositionEnd={() => setIsComposing(false)}
                  onFocus={() => {
                    setFocusedRow(null);
                    setFocusedCol(i);
                  }}
                  className="font-bold w-full text-center"
                />
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) => (
                <td
                  key={c}
                  className={`border px-1 py-1 ${cellWidth} ${c === 0 ? "bg-blue-100" : ""}`}
                  onClick={() => {
                    if (checkMode && c !== 0) {
                      toggleCheck(r, c);
                    }
                  }}
                >
                  <input
                    ref={(el) => {
                      if (!inputRefs.current[r]) inputRefs.current[r] = [];
                      inputRefs.current[r][c] = el;
                    }}
                    value={cell}
                    readOnly={checkMode}
                    onChange={(e) => updateCell(r, c, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, r, c)}
                    onCompositionStart={() => setIsComposing(true)}
                    onCompositionEnd={() => setIsComposing(false)}
                    onFocus={() => {
                      setFocusedRow(r);
                      setFocusedCol(c);
                    }}
                    className={`w-full text-center ${
                      focusedRow === r &&
                      focusedCol === c &&
                      !checkMode &&
                      c !== 0
                        ? "bg-yellow-200"
                        : c === 0
                          ? "bg-blue-100"
                          : ""
                    }`}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {/* 操作バー */}
      <div className="flex gap-2 mt-3 mb-3">
        <button
          onClick={() => {
            if (focusedRow !== null) addRow(focusedRow);
          }}
          className="px-3 py-1 bg-blue-500 text-white rounded"
        >
          行を追加
        </button>

        <button
          onClick={() => {
            if (focusedCol !== null) addColumn(focusedCol);
          }}
          className="px-3 py-1 bg-blue-500 text-white rounded"
        >
          列を追加
        </button>

        <button
          onClick={deleteFocusedRow}
          className="px-3 py-1 bg-red-500 text-white rounded"
        >
          行を削除
        </button>

        <button
          onClick={deleteFocusedColumn}
          className="px-3 py-1 bg-red-500 text-white rounded"
        >
          列を削除
        </button>

        <button
          onClick={undo}
          className="px-3 py-1 bg-gray-700 text-white rounded"
        >
          戻る
        </button>
        <button
          onClick={() => setCheckMode((v) => !v)}
          className={`px-3 py-1 rounded ${
            checkMode ? "bg-green-600 text-white" : "bg-gray-300"
          }`}
        >
          {checkMode ? "チェック入力ON" : "チェック入力OFF"}
        </button>
        <button
          onClick={clearFocus}
          className="px-3 py-1 bg-indigo-600 text-white rounded"
        >
          完了
        </button>
      </div>
    </div>
  );
}
