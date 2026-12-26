"use client";

import { useState } from "react";

/** 물어볼 3가지를 복사만 한다. 아무것도 저장하거나 보내지 않는다. */
export default function CopyQuestionsButton({ questions }: { questions: string[] }) {
  const [state, setState] = useState<"idle" | "done" | "fail">("idle");
  async function copy() {
    setState("idle");
    try {
      await navigator.clipboard.writeText(questions.map((q, i) => `${i + 1}. ${q}`).join("\n"));
      setState("done");
    } catch {
      setState("fail");
    }
  }
  return (
    <div className="mt-1">
      <button
        type="button"
        onClick={copy}
        className="flex min-h-[48px] w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-base font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50"
      >
        물어볼 3가지 복사하기
      </button>
      <p role="status" className="m-0 text-sm text-slate-600">
        {state === "done" && "복사했어요. 메모장이나 문자에 붙여 넣으세요."}
        {state === "fail" && "복사하지 못했어요. 글을 길게 눌러 복사해 주세요."}
      </p>
    </div>
  );
}
