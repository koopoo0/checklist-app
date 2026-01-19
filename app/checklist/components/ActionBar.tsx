"use client";

type Props = {
  focusedRow: number | null;
  focusedCol: number | null;
  checkMode: boolean;

  addRow: (index: number) => void;
  addColumn: (index: number) => void;
  deleteFocusedRow: () => void;
  deleteFocusedColumn: () => void;
  undo: () => void;
  clearFocus: () => void;
  setCheckMode: React.Dispatch<React.SetStateAction<boolean>>;
};

export default function ActionBar({
  focusedRow,
  focusedCol,
  checkMode,
  addRow,
  addColumn,
  deleteFocusedRow,
  deleteFocusedColumn,
  undo,
  clearFocus,
  setCheckMode,
}: Props) {
  return (
    <div
      className="
        mt-10 mb-3
        grid grid-cols-2 gap-5
        sm:flex sm:flex-wrap sm:gap-10
      "
    >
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
  );
}
