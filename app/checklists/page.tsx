"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../contexts/AuthContext";
import {
  getChecklists,
  createChecklist,
  deleteChecklist,
  type ChecklistSummary,
} from "../../lib/checklists";

export default function ChecklistsPage() {
  const { user, loading: authLoading, signOut } = useAuth();
  const router = useRouter();

  const [checklists, setChecklists] = useState<ChecklistSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.push("/auth");
      return;
    }

    const fetchChecklists = async () => {
      try {
        const data = await getChecklists(user.id);
        setChecklists(data);
      } catch (err) {
        setError("チェックリストの取得に失敗しました");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchChecklists();
  }, [user, authLoading, router]);

  const handleCreate = async () => {
    if (!user) return;

    try {
      const newChecklist = await createChecklist(user.id);
      router.push(`/checklists/${newChecklist.id}`);
    } catch (err) {
      setError("チェックリストの作成に失敗しました");
      console.error(err);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!user) return;

    if (!confirm(`「${title}」を削除しますか？`)) {
      return;
    }

    try {
      await deleteChecklist(id, user.id);
      setChecklists((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError("チェックリストの削除に失敗しました");
      console.error(err);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/auth");
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">読み込み中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* ヘッダー */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold">チェックリスト一覧</h1>
          <div className="flex gap-4">
            <button
              onClick={handleCreate}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              新規作成
            </button>
            <button
              onClick={handleSignOut}
              className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600"
            >
              ログアウト
            </button>
          </div>
        </div>

        {/* エラー表示 */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 text-red-600 rounded-md">
            {error}
          </div>
        )}

        {/* チェックリスト一覧 */}
        {checklists.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
            チェックリストがありません。「新規作成」ボタンで作成してください。
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow divide-y">
            {checklists.map((checklist) => (
              <div
                key={checklist.id}
                className="p-4 flex justify-between items-center hover:bg-gray-50"
              >
                <div
                  className="flex-1 cursor-pointer"
                  onClick={() => router.push(`/checklists/${checklist.id}`)}
                >
                  <h2 className="font-medium">{checklist.title}</h2>
                  <p className="text-sm text-gray-500">
                    更新日時:{" "}
                    {new Date(checklist.updated_at).toLocaleString("ja-JP")}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(checklist.id, checklist.title)}
                  className="ml-4 px-3 py-1 text-red-600 hover:bg-red-50 rounded"
                >
                  削除
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
