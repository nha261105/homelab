import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "rag", slug: "chunking-and-indexing",
  title: { vi: "Chunking, Metadata và Indexing", en: "Chunking, metadata, and indexing" },
  added: "2026-11-29",
  summary: { vi: "Điều khoản đổi trả có cả chủ đề Returns và hạn 30 ngày. Ta muốn Retriever thấy hai tín hiệu cùng nhau.", en: "The rule contains both the Returns topic and the 30-day limit. Retrieval should see both together." },
  level: "medium", minutes: 8, time: "Python", memory: "Chunk Metadata",
  goal: { vi: "Theo dõi Term hits 1 / 2.", en: "Follow Term hits 1 / 2." },
  codeLang: "Python",
  code: [
    "rule=\"Returns are allowed within 30 days.\"",
    "flat=[rule[i:i+20] for i in range(0,len(rule),20)]",
    "structured=[{\"text\":rule,\"heading\":\"Return policy\",",
    "             \"source_id\":\"policy\",\"version\":\"v2\"}]",
    "query={\"returns\",\"30\"}",
    "def score(text):",
    "    return len(query &amp; set(text.lower().split()))",
    "print(flat)",
    "print(max(map(score,flat)), score(structured[0][\"text\"]))",
    "print(structured[0][\"source_id\"],structured[0][\"version\"])",
  ],
  watch: [{ key: "focus", label: { vi: "Luồng RAG", en: "RAG path" } }],
  practice: [
    { src: "Microsoft Learn", name: "RAG and Generative AI", lv: "★☆☆", url: "https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Xác định một điều khoản", en: "Start with a complete policy rule" }, kind: "problem",
      body: { vi: "Điều khoản đổi trả có cả chủ đề Returns và hạn 30 ngày. Ta muốn Retriever thấy hai tín hiệu cùng nhau.", en: "The rule contains both the Returns topic and the 30-day limit. Retrieval should see both together." },
      lines: [1], watch: { focus: "Policy v2" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Xem Fixed Chunk cắt ở đâu", en: "Inspect a fixed-width split" }, kind: "concept",
      body: { vi: "Cắt mỗi 20 ký tự tách Returns khỏi 30. Không Chunk nào có cả hai từ khóa.", en: "Splitting every 20 characters separates Returns from 30. No chunk contains both terms." },
      lines: [2, 8], watch: { focus: "20 chars" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Giữ cụm theo cấu trúc", en: "Preserve the structural unit" }, kind: "step",
      body: { vi: "Đoạn đầy đủ giữ câu quy định, heading và metadata nguồn policy/v2.", en: "The structured chunk preserves the full rule, heading, and source metadata policy/v2." },
      lines: [3, 4], watch: { focus: "Heading" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Đối chiếu điểm truy hồi", en: "Compare retrieval scores" }, kind: "answer",
      body: { vi: "Điểm keyword tốt nhất của kiểu cắt cố định là 1, còn của đoạn cấu trúc là 2.", en: "The best keyword score among fixed chunks is one, compared with two for the structured passage." },
      lines: [5, 6, 7, 9], watch: { focus: "Term hits 1 / 2" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1 },
        e13: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Thử cập nhật phiên bản", en: "Try updating the content version" }, kind: "recap",
      body: { vi: "Chạy demo rồi đổi version và nội dung. Khi làm Index thật, bảo đảm truy hồi chỉ thấy phiên bản đang được phép phục vụ.", en: "Run the fixture, then change the version and rule. A live index should retrieve only versions authorized for serving." },
      lines: [4, 10], watch: { focus: "Reindex" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Policy v2", w: 95, h: 40 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "20 chars", w: 86, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Heading", w: 77, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Term hits 1 / 2", w: 149, h: 40 }), x: -1.65, y: 5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Reindex", w: 77, h: 40 }), x: 1.65, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
