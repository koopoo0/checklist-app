"use client";

import ChecklistTable from "./components/ChecklistTable";
import ActionBar from "./components/ActionBar";
import TitleInput from "./components/TitleInput";
import { useChecklist } from "./useChecklist";

export default function Page() {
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
  } = useChecklist();

  return (
    <div className="p-15 h-screen overflow-auto">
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
      {/* 操作バー */}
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
