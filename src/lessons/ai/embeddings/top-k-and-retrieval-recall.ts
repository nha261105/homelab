import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "embeddings", slug: "top-k-and-retrieval-recall",
  title: { vi: "Top-k và Retrieval Recall", en: "Top-k and retrieval recall" },
  added: "2026-11-29",
  summary: { vi: "Câu hỏi returns có hai đoạn đúng D2 và D4. Gold Set dùng để đánh giá Retriever.", en: "The returns query has two relevant passages, D2 and D4. The gold set evaluates retrieval." },
  level: "medium", minutes: 8, time: "Python", memory: "Recall@k",
  goal: { vi: "Theo dõi Recall@3 0.5.", en: "Follow Recall@3 0.5." },
  codeLang: "Python",
  code: [
    "gold = {\"returns\": {\"D2\",\"D4\"}, \"payment\": {\"D1\"}, \"unknown\":set()}",
    "retrieved = {\"returns\":[\"D3\",\"D2\",\"D1\"],\"payment\":[\"D1\",\"D3\"],\"unknown\":[\"D3\"]}",
    "def recall(truth, ranking, k):",
    "    return len(truth &amp; set(ranking[:k])) / len(truth) if truth else None",
    "for question,truth in gold.items():",
    "    print(question, recall(truth,retrieved[question],1), recall(truth,retrieved[question],3))",
  ],
  watch: [{ key: "focus", label: { vi: "Retrieval", en: "Retrieval" } }],
  practice: [
    { src: "Sentence Transformers", name: "Evaluation", lv: "★☆☆", url: "https://sbert.net/docs/package_reference/sentence_transformer/evaluation.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Gán danh sách đoạn liên quan", en: "Label relevant passages" }, kind: "problem",
      body: { vi: "Câu hỏi returns có hai đoạn đúng D2 và D4. Gold Set dùng để đánh giá Retriever.", en: "The returns query has two relevant passages, D2 and D4. The gold set evaluates retrieval." },
      lines: [1], watch: { focus: "Gold D2, D4" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Đo ở một kết quả", en: "Evaluate one result" }, kind: "concept",
      body: { vi: "Vị trí đầu là D3 nên không có đoạn liên quan. Recall@1 bằng 0/2.", en: "D3 ranks first and is irrelevant. Recall@1 is 0/2." },
      lines: [2], watch: { focus: "Top-1: D3" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Mở rộng phạm vi tìm", en: "Include three results" }, kind: "step",
      body: { vi: "Top-3 chứa D3, D2, D1. Giao với Gold Set có đúng D2.", en: "The top three are D3, D2, and D1. Their intersection with gold contains only D2." },
      lines: [3], watch: { focus: "Top-3" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Chia cho đúng mẫu số", en: "Use the right denominator" }, kind: "answer",
      body: { vi: "Recall@3 là một trên hai đoạn liên quan, bằng 0,5. Mẫu số là số đoạn trong Gold, không phải ba vị trí.", en: "Recall@3 is one out of two relevant passages, or 0.5. Its denominator is gold-set size, not the cutoff of three." },
      lines: [5], watch: { focus: "Recall@3 0.5" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1 },
        e23: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Báo riêng câu không có nguồn", en: "Track unsupported queries separately" }, kind: "recap",
      body: { vi: "Với unknown không có Gold Evidence, code trả None cho Recall. Dùng bài đánh giá Abstention cho nhóm đó.", en: "The unknown query has no gold evidence, so recall is undefined in the script. Use a separate abstention evaluation for this group." },
      lines: [6], watch: { focus: "No evidence" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Gold D2, D4", w: 113, h: 40 }), x: -1.65, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Top-1: D3", w: 95, h: 40 }), x: 1.65, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Top-3", w: 66, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Recall@3 0.5", w: 122, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "No evidence", w: 113, h: 40 }), x: 0, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
