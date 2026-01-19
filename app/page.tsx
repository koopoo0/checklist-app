import Link from "next/link";

export default function Home() {
  return (
    <div className="p-10">
      <h1 className="text-2xl font-bold mb-4">チェックリスト</h1>
      <Link href="/checklist" className="text-blue-600 underline">
        チェックリストを開く
      </Link>
    </div>
  );
}
