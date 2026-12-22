import type { Lesson } from "../../../lib/types";

const cells = (side: string, text: string[], cls: string[] = [], delay = 0) =>
  Object.fromEntries(text.map((t, i) => [`${side}${i}`, { text: t, cls: cls[i] ?? "", o: t === "?" ? 0.55 : 1, delay: delay + i * 90 }]));
const send = (link: string, pkt: string, delay: number) => ({
  [link]: { p: 1, from: { p: 0 }, delay, dur: 420 },
  [pkt]: { follow: link, at: 0.5, from: { at: 0.15, o: 0 }, o: 1, delay: delay + 120, dur: 500 },
});
const ran = () => ({
  set: {}, old: {}, new: {}, s2o: { p: 1 }, o2r: { p: 1 }, s2n: { p: 1 }, n2r: { p: 1 },
  ...cells("o", ["R1 ✓", "—", "—"], ["is-good", "is-warn", "is-good"]),
  ...cells("n", ["R1 ✓", "R2 ✗", "—"], ["is-good", "is-bad", "is-good"]),
  orec: { o: 1, w: 85, cls: "is-warn" }, ogr: { o: 1, w: 170, cls: "is-good" }, omiss: { o: 1, cls: "is-warn" },
  nrec: { o: 1, w: 170, cls: "is-good" },
});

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
        set: { cls: "is-active" }, ...cells("o", ["?", "?", "?"]), ...cells("n", ["?", "?", "?"]),
        ...send("s2o", "k0", 0), ...send("s2n", "k1", 0),
      },
    },
    {
      title: { vi: "Đọc Baseline theo từng metric", en: "Read baseline metrics separately" }, kind: "concept",
      body: { vi: "Cấu hình cũ tìm được một trong hai nguồn. Câu duy nhất được trả lời có căn cứ, một câu có đáp án bị bỏ qua.", en: "The old configuration finds one of two sources. Its only answer is grounded, and one answerable query is skipped." },
      lines: [2, 5, 8, 9], watch: { focus: "Old recall .5" }, verdict: "run", fit: "all",
      scene: {
        set: {}, old: { cls: "is-active" }, new: { o: 0.55 }, s2o: { p: 1 },
        o2r: { p: 1, from: { p: 0 }, delay: 200, dur: 420 },
        ...cells("o", ["R1 ✓", "—", "—"], ["is-good", "is-warn", "is-good"], 440), ...cells("n", ["?", "?", "?"]),
        orec: { o: 1, w: 85, from: { w: 0 }, delay: 640, cls: "is-warn" }, ogr: { o: 1, w: 170, from: { w: 0 }, delay: 780, cls: "is-good" },
        omiss: { o: 1, cls: "is-warn", delay: 900 },
      },
    },
    {
      title: { vi: "Quan sát cải thiện Retrieval", en: "Identify retrieval improvement" }, kind: "step",
      body: { vi: "Bản mới có cả R1, R2. Tuy nhiên câu R2 được trả lời sai theo bằng chứng.", en: "The candidate retrieves both R1 and R2. However, its R2 answer is not supported by the evidence." },
      lines: [3, 5, 9], watch: { focus: "New recall 1" }, verdict: "run", fit: "all",
      scene: {
        set: {}, old: {}, new: { cls: "is-active" }, s2o: { p: 1 }, o2r: { p: 1 },
        s2n: { p: 1 }, n2r: { p: 1, from: { p: 0 }, delay: 200, dur: 420 },
        ...cells("o", ["R1 ✓", "—", "—"], ["is-good", "is-warn", "is-good"]),
        ...cells("n", ["R1 ✓", "R2 ✗", "—"], ["is-good", "is-bad", "is-good"], 440),
        orec: { o: 1, w: 85, cls: "is-warn" }, ogr: { o: 1, w: 170, cls: "is-good" }, omiss: { o: 1, cls: "is-warn" },
        nrec: { o: 1, w: 170, from: { w: 85 }, delay: 700, cls: "is-good" },
      },
    },
    {
      title: { vi: "Tìm Regression bị che khuất", en: "Detect a hidden regression" }, kind: "answer",
      body: { vi: "Grounding trong các câu đã trả giảm từ 1 xuống 0,5, dù Recall tăng và số lần bỏ qua sai giảm.", en: "Grounding among answered queries drops from 1 to 0.5, even as recall rises and false abstentions fall." },
      lines: [6, 8, 9, 10], watch: { focus: "Grounding .5" }, verdict: "ac", fit: "all",
      scene: {
        ...ran(),
        ngr: { o: 1, w: 85, from: { w: 170 }, delay: 300, dur: 520, cls: "is-bad", fx: { type: "shake", delay: 640 } },
        nmiss: { o: 1, from: { o: 0 }, delay: 640, cls: "is-good" },
      },
    },
    {
      title: { vi: "Dùng tiêu chí đã chốt", en: "Apply the predefined gate" }, kind: "recap",
      body: { vi: "Thử thay kết quả R2 rồi chạy lại. Đặt gate đồng thời cho Retrieval, Grounding và xử lý câu không có nguồn.", en: "Change the R2 outcome and rerun. Set a gate that considers retrieval, grounding, and unsupported questions together." },
      lines: [4, 5, 6, 7, 8], watch: { focus: "Release gate" }, verdict: "ac", fit: "all",
      scene: {
        ...ran(), ngr: { o: 1, w: 85, cls: "is-bad" }, nmiss: { o: 1, cls: "is-good" },
        gate: { o: 1, cls: "is-warn", from: { o: 0 }, delay: 120, fx: { type: "shake", delay: 900 } },
        g: { p: 1, from: { p: 0 }, delay: 300, dur: 420, cls: "v-gt" },
        k2: { follow: "g", at: 0.5, from: { at: 0.15, o: 0 }, o: 1, delay: 440, dur: 500, cls: "is-bad" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("set", { shape: shapes.doc({ title: "test set", label: "R1 · R2 · None", w: 150 }), x: 0, y: 0, shadow: true });
  for (const [id, side, title, label, x] of [["old", "o", "OLD RAG", "baseline", -4.4], ["new", "n", "NEW RAG", "candidate", 4.4]] as const) {
    scene.add(id, { shape: shapes.entity({ icon: "search", title, label, w: 150 }), x, y: 0, shadow: true });
    for (let i = 0; i < 3; i++)
      scene.add(`${side}${i}`, { shape: shapes.block({ label: "?", sub: `q${i + 1}`, w: 58, h: 40 }), x: x + (i - 1) * 1.05, y: 5, shadow: true });
    scene.add(`${side}rec`, { shape: shapes.bar({ maxW: 170, label: id === "old" ? "recall .5" : "recall 1" }), x, y: 7.4, w: 0, o: 0 });
    scene.add(`${side}gr`, { shape: shapes.bar({ maxW: 170, label: id === "old" ? "grounding 1" : "grounding .5" }), x, y: 8.9, w: 0, o: 0 });
    scene.add(`${side}miss`, { shape: shapes.pill({ text: id === "old" ? "missed 1" : "missed 0" }), x, y: 10.4, o: 0 });
  }
  scene.add("gate", { shape: shapes.shield({ title: "GATE", label: "3 checks", w: 150 }), x: 0, y: 8.9, o: 0, shadow: true });
  scene.add("k0", { shape: shapes.packet({ text: "×3", icon: "doc" }), o: 0, at: 0.5 });
  scene.add("k1", { shape: shapes.packet({ text: "×3", icon: "doc" }), o: 0, at: 0.5 });
  scene.add("k2", { shape: shapes.packet({ text: ".5" }), o: 0, at: 0.5 });
  scene.link("s2o", { from: "set", to: "old", anchor: "center", arrow: true, bend: 0 });
  scene.link("s2n", { from: "set", to: "new", anchor: "center", arrow: true, bend: 0 });
  scene.link("o2r", { from: "old", to: "o1", anchor: "center", arrow: true, bend: 0 });
  scene.link("n2r", { from: "new", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("g", { from: "ngr", to: "gate", anchor: "center", arrow: true, bend: 0 });
}
