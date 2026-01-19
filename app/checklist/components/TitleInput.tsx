type Props = {
  title: string;
  setTitle: (title: string) => void;
};

export default function TitleInput({ title, setTitle }: Props) {
  return (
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
  );
}
