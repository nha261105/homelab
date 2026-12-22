import type { Lesson } from "../../../lib/types";

type Row = { ctx: string; sub: string; ans: string; exp: string; note: string; cc?: string; mc?: string; ac?: string; nc?: string; o?: number };
const row = (n: number, r: Row) => ({
  [`c${n}`]: { text: r.ctx, sub: r.sub, cls: r.cc ?? "", o: r.o ?? 1 },
  [`m${n}`]: { cls: r.mc ?? "", o: r.o ?? 1 },
  [`a${n}`]: { text: r.ans, sub: r.exp, cls: r.ac ?? "", o: r.o ?? 1, delay: 640 },
  [`v${n}`]: { text: r.note, cls: r.nc ?? "", o: r.note === "?" ? 0 : (r.o ?? 1), delay: 800 },
});
const wired = (n: number) => ({ [`in${n}`]: { p: 1 }, [`out${n}`]: { p: 1 } });
const run = (n: number, pkt: string, delay: number, cls = "", pcls = "is-active") => ({
  [`in${n}`]: { p: 1, from: { p: 0 }, delay, dur: 380, cls },
  [pkt]: { follow: `in${n}`, at: 0.5, from: { at: 0.15, o: 0 }, o: 1, delay: delay + 80, dur: 480, cls: pcls },
  [`out${n}`]: { p: 1, from: { p: 0 }, delay: delay + 440, dur: 340 },
});

export const lesson: Lesson = {
  track: "ai", topic: "rag-evaluation", slug: "retrieval-vs-generation-errors",
  title: { vi: "Tách lỗi Retrieval và Generation", en: "Separating retrieval and generation failures" },
  added: "2026-11-29",
  summary: { vi: "Hai câu trượt test. Ghi Top-k, nguồn đúng và câu dự đoán cho từng câu trước khi sửa hệ thống.", en: "Two queries fail. Capture top-k, gold evidence, and predictions for both before changing the system." },
  level: "medium", minutes: 8, time: "Python", memory: "Gold Evidence Replay",
  goal: { vi: "Theo dõi Gold replay.", en: "Follow Gold replay." },
  codeLang: "Python",
  code: [
    "runs=[",
    "    {\"question\":\"return window\",\"gold\":\"R1\",\"top\":[\"S1\"],\"guess\":None,\"expected\":30,\"with_gold\":30},",
    "    {\"question\":\"refund timing\",\"gold\":\"R2\",\"top\":[\"R2\"],\"guess\":5,\"expected\":3,\"with_gold\":5},",
    "]",
    "for item in runs:",
    "    if item[\"gold\"] not in item[\"top\"]: cause=\"retrieval\"",
    "    elif item[\"guess\"] != item[\"expected\"]: cause=\"generation\"",
    "    else: cause=\"ok\"",
    "    print(item[\"question\"],cause,\"gold replay correct:\",item[\"with_gold\"]==item[\"expected\"])",
  ],
  watch: [{ key: "focus", label: { vi: "Eval", en: "Eval" } }],
  practice: [
    { src: "Microsoft Learn", name: "RAG and Generative AI", lv: "★☆☆", url: "https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Thu tín hiệu theo từng khâu", en: "Collect signals at each stage" }, kind: "problem",
      body: { vi: "Hai câu trượt test. Ghi Top-k, nguồn đúng và câu dự đoán cho từng câu trước khi sửa hệ thống.", en: "Two queries fail. Capture top-k, gold evidence, and predictions for both before changing the system." },
      lines: [1, 2, 3], watch: { focus: "Two failures" }, verdict: "run", fit: "all",
      scene: {
        ...row(1, { ctx: "S1", sub: "gold R1", ans: "None", exp: "expect 30", note: "?", ac: "is-warn" }),
        ...row(2, { ctx: "R2", sub: "gold R2", ans: "5", exp: "expect 3", note: "?", ac: "is-warn" }),
        ...run(1, "kS1", 0), ...run(2, "kR2", 200),
      },
    },
    {
      title: { vi: "Xác định lỗi Retrieval", en: "Identify a retrieval failure" }, kind: "concept",
      body: { vi: "Return window cần R1 nhưng Top-k chỉ có S1. Sửa Retrieval hoặc Chunking trước.", en: "Return window needs R1 but top-k contains only S1. Inspect retrieval or chunking first." },
      lines: [2, 6], watch: { focus: "R1 missing" }, verdict: "run", fit: "all",
      scene: {
        ...row(1, { ctx: "S1", sub: "gold R1", ans: "None", exp: "expect 30", note: "retrieval ✗", cc: "is-bad", ac: "is-warn", nc: "is-bad" }),
        ...row(2, { ctx: "R2", sub: "gold R2", ans: "5", exp: "expect 3", note: "?", o: 0.55 }),
        ...run(1, "kS1", 0, "v-gt", "is-bad"), ...wired(2),
      },
    },
    {
      title: { vi: "Xác định lỗi Generation", en: "Identify a generation failure" }, kind: "step",
      body: { vi: "Refund timing đã nhận R2 nhưng trả 5 thay cho 3. Đọc output cùng bằng chứng để tìm lỗi.", en: "Refund timing gets R2 but answers five instead of three. Inspect the output alongside its evidence." },
      lines: [3, 7], watch: { focus: "R2 present" }, verdict: "run", fit: "all",
      scene: {
        ...row(1, { ctx: "S1", sub: "gold R1", ans: "None", exp: "expect 30", note: "retrieval ✗", nc: "is-bad", o: 0.55 }),
        ...row(2, { ctx: "R2", sub: "gold R2", ans: "5", exp: "expect 3", note: "generation ✗", cc: "is-good", mc: "is-bad", ac: "is-bad", nc: "is-bad" }),
        ...wired(1), ...run(2, "kR2", 0, "v-eq", "is-good"),
      },
    },
    {
      title: { vi: "Chạy lại với nguồn đúng", en: "Replay with gold evidence" }, kind: "answer",
      body: { vi: "Fixture cho thấy câu 1 đúng khi đưa R1 trực tiếp, còn câu 2 vẫn sai. Đây là cách cô lập hai khâu.", en: "The fixture has query one succeeding with R1 supplied directly, while query two still fails. This isolates the two stages." },
      lines: [2, 3, 9], watch: { focus: "Gold replay" }, verdict: "ac", fit: "all",
      scene: {
        ...row(1, { ctx: "R1", sub: "gold replay", ans: "30", exp: "expect 30", note: "retrieval ✗", cc: "is-active", ac: "is-good", nc: "is-bad" }),
        ...row(2, { ctx: "R2", sub: "gold replay", ans: "5", exp: "expect 3", note: "generation ✗", cc: "is-active", mc: "is-bad", ac: "is-bad", nc: "is-bad" }),
        ...run(1, "kR1", 0), ...run(2, "kR2", 200),
      },
    },
    {
      title: { vi: "Chọn phần thay đổi trước", en: "Pick the first component to change" }, kind: "recap",
      body: { vi: "Trong pipeline thật, chạy Generator với Gold Evidence và cùng Prompt. Lưu cả lỗi hỗn hợp khi cả hai khâu đều gặp vấn đề.", en: "In a live pipeline, run the same generator prompt with gold evidence. Record mixed failures when both stages are problematic." },
      lines: [6, 7, 9], watch: { focus: "Next change" }, verdict: "ac", fit: "all",
      scene: {
        ...row(1, { ctx: "S1", sub: "gold R1", ans: "None", exp: "expect 30", note: "fix retriever", cc: "is-warn", nc: "is-active" }),
        ...row(2, { ctx: "R2", sub: "gold R2", ans: "5", exp: "expect 3", note: "fix generator", mc: "is-warn", ac: "is-bad", nc: "is-active" }),
        ...wired(1), ...wired(2),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  for (const [n, y, q] of [[1, 0, "return window"], [2, 6, "refund timing"]] as const) {
    scene.add(`c${n}`, { shape: shapes.doc({ title: "context", label: "S1", sub: "gold R1" }), x: -4.6, y, shadow: true });
    scene.add(`m${n}`, { shape: shapes.model({ title: "GENERATOR", label: q, w: 184 }), x: 0, y, shadow: true });
    scene.add(`a${n}`, { shape: shapes.doc({ title: "answer", label: "None", sub: "expect 30" }), x: 4.6, y, shadow: true });
    scene.add(`v${n}`, { shape: shapes.pill({ text: "retrieval ✗" }), x: 0, y: y - 3.2, o: 0 });
    scene.link(`in${n}`, { from: `c${n}`, to: `m${n}`, anchor: "center", arrow: true, bend: 0 });
    scene.link(`out${n}`, { from: `m${n}`, to: `a${n}`, anchor: "center", arrow: true, bend: 0 });
  }
  for (const id of ["S1", "R1", "R2"])
    scene.add(`k${id}`, { shape: shapes.packet({ text: id, icon: "chunk" }), o: 0, at: 0.5 });
}
