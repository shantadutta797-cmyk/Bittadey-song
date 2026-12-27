import Link from "next/link";

export default function NotFound() {
  return (
    <div className="panel rise-in mx-auto mt-10 max-w-xl rounded-3xl p-10 text-center">
      <p className="font-display text-6xl font-extrabold text-gradient">৪০৪</p>
      <h1 className="font-display mt-4 text-2xl font-bold">পাতাটি খুঁজে পাওয়া গেল না</h1>
      <p className="mt-3 text-sm leading-relaxed text-white/55">
        যে গান বা পাতা খুঁজছেন সেটি হয়তো সরানো হয়েছে, অথবা ঠিকানাটি ভুল। নিচের বাটন থেকে হোমে
        ফিরে গিয়ে আবার চেষ্টা করুন।
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-brand rounded-full px-5 py-2.5 text-sm font-semibold">
          হোমে ফিরুন
        </Link>
        <Link
          href="/trending"
          className="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white/80 transition hover:border-white/35"
        >
          ট্রেন্ডিং চার্ট
        </Link>
      </div>
    </div>
  );
}
