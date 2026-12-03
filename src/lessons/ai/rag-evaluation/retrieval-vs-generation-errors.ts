import type { Lesson } from "../../../lib/types";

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
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Xác định lỗi Retrieval", en: "Identify a retrieval failure" }, kind: "concept",
      body: { vi: "Return window cần R1 nhưng Top-k chỉ có S1. Sửa Retrieval hoặc Chunking trước.", en: "Return window needs R1 but top-k contains only S1. Inspect retrieval or chunking first." },
      lines: [2, 6], watch: { focus: "R1 missing" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Xác định lỗi Generation", en: "Identify a generation failure" }, kind: "step",
      body: { vi: "Refund timing đã nhận R2 nhưng trả 5 thay cho 3. Đọc output cùng bằng chứng để tìm lỗi.", en: "Refund timing gets R2 but answers five instead of three. Inspect the output alongside its evidence." },
      lines: [3, 7], watch: { focus: "R2 present" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Chạy lại với nguồn đúng", en: "Replay with gold evidence" }, kind: "answer",
      body: { vi: "Fixture cho thấy câu 1 đúng khi đưa R1 trực tiếp, còn câu 2 vẫn sai. Đây là cách cô lập hai khâu.", en: "The fixture has query one succeeding with R1 supplied directly, while query two still fails. This isolates the two stages." },
      lines: [2, 3, 9], watch: { focus: "Gold replay" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1 },
        e13: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Chọn phần thay đổi trước", en: "Pick the first component to change" }, kind: "recap",
      body: { vi: "Trong pipeline thật, chạy Generator với Gold Evidence và cùng Prompt. Lưu cả lỗi hỗn hợp khi cả hai khâu đều gặp vấn đề.", en: "In a live pipeline, run the same generator prompt with gold evidence. Record mixed failures when both stages are problematic." },
      lines: [6, 7, 9], watch: { focus: "Next change" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        e01: { p: 1 },
        e02: { p: 1 },
        e13: { p: 1 },
        e24: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "Two failures", w: 122, h: 40 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "R1 missing", w: 104, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "R2 present", w: 104, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Gold replay", w: 113, h: 40 }), x: -1.65, y: 5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Next change", w: 113, h: 40 }), x: 1.65, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
