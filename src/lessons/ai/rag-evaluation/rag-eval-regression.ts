import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "rag-evaluation", slug: "rag-eval-regression",
  title: { vi: "RAG Regression Test", en: "RAG regression testing" },
  added: "2026-11-29",
  summary: { vi: "Hai câu có nguồn và một câu không có, dùng lại cho cả hai cấu hình. State của mỗi câu lưu ID tìm được và kết quả Grounding nếu trả lời.", en: "Two questions have evidence and one does not, reused for both configurations. Store the retrieved ID and grounding result when answered." },
  level: "medium", minutes: 8, time: "Python", memory: "Paired RAG Regression",
  goal: { vi: "Theo dõi Grounding .5.", en: "Follow Grounding .5." },
  codeLang: "Python",
  code: [
    "gold=[\"R1\",\"R2\",None]",
    "old=[(\"R1\",True), (None,None), (None,None)]",
    "new=[(\"R1\",True), (\"R2\",False), (None,None)]",
    "def score(rows):",
    "    retrieved=sum(g is not None and g==picked for g,(picked,_) in zip(gold,rows))",
    "    checks=[grounded for _,grounded in rows if grounded is not None]",
    "    missed=sum(g is not None and picked is None for g,(picked,_) in zip(gold,rows))",
    "    return retrieved/2, sum(checks)/len(checks), missed",
    "print(score(old),score(new))",
    "assert score(new)[0] &gt; score(old)[0] and score(new)[1] &lt; score(old)[1]",
  ],
  watch: [{ key: "focus", label: { vi: "Eval", en: "Eval" } }],
  practice: [
    { src: "Google", name: "Rules of Machine Learning", lv: "★☆☆", url: "https://developers.google.com/machine-learning/guides/rules-of-ml" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Giữ Test Set cố định", en: "Freeze the same evaluation set" }, kind: "problem",
      body: { vi: "Hai câu có nguồn và một câu không có, dùng lại cho cả hai cấu hình. State của mỗi câu lưu ID tìm được và kết quả Grounding nếu trả lời.", en: "Two questions have evidence and one does not, reused for both configurations. Store the retrieved ID and grounding result when answered." },
      lines: [1, 2, 3], watch: { focus: "Same 3 cases" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Đọc Baseline theo từng metric", en: "Read baseline metrics separately" }, kind: "concept",
      body: { vi: "Cấu hình cũ tìm được một trong hai nguồn. Câu duy nhất được trả lời có căn cứ, một câu có đáp án bị bỏ qua.", en: "The old configuration finds one of two sources. Its only answer is grounded, and one answerable query is skipped." },
      lines: [2, 5, 8, 9], watch: { focus: "Old recall .5" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Quan sát cải thiện Retrieval", en: "Identify retrieval improvement" }, kind: "step",
      body: { vi: "Bản mới có cả R1, R2. Tuy nhiên câu R2 được trả lời sai theo bằng chứng.", en: "The candidate retrieves both R1 and R2. However, its R2 answer is not supported by the evidence." },
      lines: [3, 5, 9], watch: { focus: "New recall 1" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Tìm Regression bị che khuất", en: "Detect a hidden regression" }, kind: "answer",
      body: { vi: "Grounding trong các câu đã trả giảm từ 1 xuống 0,5, dù Recall tăng và số lần bỏ qua sai giảm.", en: "Grounding among answered queries drops from 1 to 0.5, even as recall rises and false abstentions fall." },
      lines: [6, 8, 9, 10], watch: { focus: "Grounding .5" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1 },
        e13: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Dùng tiêu chí đã chốt", en: "Apply the predefined gate" }, kind: "recap",
      body: { vi: "Thử thay kết quả R2 rồi chạy lại. Đặt gate đồng thời cho Retrieval, Grounding và xử lý câu không có nguồn.", en: "Change the R2 outcome and rerun. Set a gate that considers retrieval, grounding, and unsupported questions together." },
      lines: [4, 5, 6, 7, 8], watch: { focus: "Release gate" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Same 3 cases", w: 122, h: 40 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Old recall .5", w: 131, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "New recall 1", w: 122, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Grounding .5", w: 122, h: 40 }), x: -1.65, y: 5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Release gate", w: 122, h: 40 }), x: 1.65, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
