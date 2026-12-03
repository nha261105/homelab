import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "rag-evaluation", slug: "rag-eval-dataset",
  title: { vi: "Eval Dataset và Gold Evidence", en: "Evaluation datasets and gold evidence" },
  added: "2026-11-29",
  summary: { vi: "Bốn chủ đề, mỗi chủ đề có ba câu diễn đạt khác nhau. Label cần gắn với ý định và bằng chứng.", en: "Four topics each have three paraphrases. Labels identify the intent and evidence." },
  level: "medium", minutes: 8, time: "Python", memory: "Evidence Labels",
  goal: { vi: "Theo dõi 6 dev / 6 test.", en: "Follow 6 dev / 6 test." },
  codeLang: "Python",
  code: [
    "topics={",
    "    \"window\":([\"how long\",\"return window\",\"days to return\"],\"R1\"),",
    "    \"refund\":([\"refund timing\",\"refund wait\",\"when is refund\"],\"R2\"),",
    "    \"pickup\":([\"pickup offered\",\"collect return\",\"pickup option\"],None),",
    "    \"packaging\":([\"original box\",\"need packaging\",\"must keep box\"],\"R3\"),",
    "}",
    "rows=[(group,text,source) for group,(texts,source) in topics.items() for text in texts]",
    "dev=[row for row in rows if row[0] in {\"window\",\"refund\"}]",
    "test=[row for row in rows if row[0] not in {\"window\",\"refund\"}]",
    "assert {r[0] for r in dev}.isdisjoint({r[0] for r in test})",
    "print(len(rows),len(dev),len(test),sum(r[2] is None for r in test))",
  ],
  watch: [{ key: "focus", label: { vi: "Eval", en: "Eval" } }],
  practice: [
    { src: "Microsoft Learn", name: "RAG and Generative AI", lv: "★☆☆", url: "https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Lập bộ câu hỏi nhiều nhóm", en: "Build a set of query groups" }, kind: "problem",
      body: { vi: "Bốn chủ đề, mỗi chủ đề có ba câu diễn đạt khác nhau. Label cần gắn với ý định và bằng chứng.", en: "Four topics each have three paraphrases. Labels identify the intent and evidence." },
      lines: [1, 2, 3, 4, 5, 6, 7], watch: { focus: "12 queries" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Gắn Evidence ở mức passage", en: "Attach passage-level evidence" }, kind: "concept",
      body: { vi: "Window, refund và packaging trỏ tới R1, R2, R3. Dùng ID của nguồn trong phiên bản corpus đã chốt.", en: "Window, refund, and packaging refer to R1, R2, and R3. Use IDs from the frozen corpus version." },
      lines: [2, 3, 5], watch: { focus: "Gold R1–R3" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Thêm câu hỏi chưa có nguồn", en: "Include unanswerable questions" }, kind: "step",
      body: { vi: "Ba câu về pickup không có đoạn hỗ trợ. Gold Evidence là None để đánh giá Abstention.", en: "The three pickup questions have no supporting passage. Their gold evidence is None for abstention testing." },
      lines: [4, 11], watch: { focus: "Unanswerable" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Tách theo nhóm diễn đạt", en: "Keep paraphrase groups together" }, kind: "answer",
      body: { vi: "Dev có window và refund. Test có pickup và packaging, không trùng nhóm với Dev.", en: "Development includes window and refund. Test contains pickup and packaging with no group overlap." },
      lines: [8, 9, 10], watch: { focus: "6 dev / 6 test" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1 },
        e23: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Chọn nhóm đủ đại diện", en: "Check representative coverage" }, kind: "recap",
      body: { vi: "Chạy fixture rồi thêm nhiều chủ đề hơn. Chọn cách chia phản ánh câu hỏi mới và câu thường gặp mà bạn muốn đo.", en: "Run the fixture and add more topics. Split to represent both novel and common queries according to the behavior you want to measure." },
      lines: [7, 8, 9, 11], watch: { focus: "Coverage" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        e01: { p: 1 },
        e12: { p: 1 },
        e23: { p: 1 },
        e34: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "12 queries", w: 104, h: 40 }), x: -1.65, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Gold R1–R3", w: 104, h: 40 }), x: 1.65, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Unanswerable", w: 122, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "6 dev / 6 test", w: 140, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Coverage", w: 86, h: 40 }), x: 0, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
