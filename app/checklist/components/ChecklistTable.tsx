"use client";

import { useRef, useState } from "react";

type Props = {
  headers: string[];
  rows: string[][];
  cellWidth: string;
  checkMode: boolean;

  setHeaders: React.Dispatch<React.SetStateAction<string[]>>;
  updateCell: (r: number, c: number, v: string) => void;
  toggleCheck: (r: number, c: number) => void;
  setFocusedRow: (v: number | null) => void;
  setFocusedCol: (v: number | null) => void;
};

export default function ChecklistTable({
  headers,
  rows,
  cellWidth,
  checkMode,
  setHeaders,
  updateCell,
  toggleCheck,
  setFocusedRow,
  setFocusedCol,
}: Props) {
  // UI内部状態
  const [isComposing, setIsComposing] = useState(false);

  // refs（完全に内包）
  const headerRefs = useRef<(HTMLInputElement | null)[]>([]);
  const inputRefs = useRef<(HTMLInputElement | null)[][]>([]);

  // キー操作
  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    r: number,
    c: number,
  ) => {
    if (isComposing) return;

    if (e.key === "Enter") {
      e.preventDefault();

      const isLastCol = c === rows[0].length - 1;

      if (!isLastCol) {
        // 同じ行の右へ
        inputRefs.current[r]?.[c + 1]?.focus();
      } else {
        // 次の行の先頭へ
        inputRefs.current[r + 1]?.[0]?.focus();
      }
      return;
    }

    switch (e.key) {
      case "ArrowRight":
        inputRefs.current[r]?.[c + 1]?.focus();
        break;
      case "ArrowLeft":
        inputRefs.current[r]?.[c - 1]?.focus();
        break;
      case "ArrowDown":
        inputRefs.current[r + 1]?.[c]?.focus();
        break;
      case "ArrowUp":
        inputRefs.current[r - 1]?.[c]?.focus();
        break;
    }
  };

  const handleHeaderKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    c: number,
  ) => {
    if (isComposing) return;

    if (e.key === "Enter") {
      e.preventDefault();

      const isLastCol = c === headers.length - 1;

      if (!isLastCol) {
        // ヘッダー内で右へ
        headerRefs.current[c + 1]?.focus();
      } else {
        // tbody の 1行目・1列目へ
        inputRefs.current[0]?.[0]?.focus();
      }
    }

    if (e.key === "ArrowDown") {
      inputRefs.current[0]?.[c]?.focus();
    }
  };

  return (
    <table className="border-separate border-spacing-0 min-w-max">
      <thead className="sticky top-0 bg-gray-200 z-10">
        <tr>
          {headers.map((h, i) => (
            <th key={i} className={`border ${cellWidth} px-5 py-1`}>
              <input
                ref={(el) => {
                  headerRefs.current[i] = el;
                }}
                value={h}
                onChange={(e) =>
                  setHeaders((prev) => {
                    const copy = [...prev];
                    copy[i] = e.target.value;
                    return copy;
                  })
                }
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
        {rows.map((row, r) => {
          const isCheckedRow = row.includes("✓");

          return (
            <tr
              key={r}
              className={isCheckedRow ? "bg-gray-200 text-gray-500" : ""}
            >
              {row.map((cell, c) => (
                <td
                  key={c}
                  className={`border px-1 py-1 ${cellWidth} ${
                    c === 0 ? "bg-blue-100" : ""
                  }`}
                  onClick={() => {
                    if (checkMode && c !== 0) toggleCheck(r, c);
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
                      isCheckedRow
                        ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                        : ""
                    }`}
                  />
                </td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
