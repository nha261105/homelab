import type { Lesson } from "../../../lib/types";

const draw = (cls = "", delay = 0) => ({ p: 1, cls, from: { p: 0 }, delay, dur: 380 });
const send = (follow: string, text: string, cls = "is-active", delay = 280) => ({ follow, text, cls, o: 1, at: 0.55, from: { at: 0.14, o: 0 }, delay, dur: 420 });
const hits = (n: number | null, cls = "", delay = 0) => ({ w: n === null ? 0 : n * 75, sub: n === null ? "hits ?" : `hits ${n}/2`, cls, delay });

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
  legend: [
    { cls: "acc", label: { vi: "đang xét", en: "in focus" } },
    { cls: "wa", label: { vi: "chunk bị cắt rời", en: "split chunk" } },
    { cls: "ac", label: { vi: "giữ đủ cả hai từ", en: "keeps both terms" } },
    { cls: "dim", label: { vi: "không dùng", en: "not used" } },
  ],
  entrance: ["src", "query", "c1", "c2", "chunk", "index"],
  steps: [
    {
      title: { vi: "Xác định một điều khoản", en: "Start with a complete policy rule" }, kind: "problem",
      body: { vi: "Điều khoản đổi trả có cả chủ đề Returns và hạn 30 ngày. Ta muốn Retriever thấy hai tín hiệu cùng nhau.", en: "The rule contains both the Returns topic and the 30-day limit. Retrieval should see both together." },
      lines: [1], watch: { focus: "Policy v2" }, verdict: "run", fit: "all",
      scene: {
        src: { cls: "is-active" }, query: { cls: "is-active", from: { o: 0 }, delay: 400 },
        c1: { o: 0.5 }, c2: { o: 0.5 }, chunk: { o: 0.5 }, index: { text: "empty", o: 0.5 },
        s1: { ...hits(null), o: 0.5 }, s2: { ...hits(null), o: 0.5 }, s3: { ...hits(null), o: 0.5 },
      },
    },
    {
      title: { vi: "Xem Fixed Chunk cắt ở đâu", en: "Inspect a fixed-width split" }, kind: "concept",
      body: { vi: "Cắt mỗi 20 ký tự tách Returns khỏi 30. Không Chunk nào có cả hai từ khóa.", en: "Splitting every 20 characters separates Returns from 30. No chunk contains both terms." },
      lines: [2, 8], watch: { focus: "20 chars" }, verdict: "run", fit: "all",
      scene: {
        src: { cls: "is-active" }, query: {},
        c1: { cls: "is-warn", delay: 500, fx: "shake" }, c2: { cls: "is-warn", delay: 500, fx: "shake" },
        chunk: { o: 0.5 }, index: { text: "empty", o: 0.5 },
        s1: { ...hits(null), o: 0.5 }, s2: { ...hits(null), o: 0.5 }, s3: { ...hits(null), o: 0.5 },
        e1: draw("v-lt"), e2: draw("v-lt"), p1: send("e1", "[0:20]", "is-warn"), p2: send("e2", "[20:40]", "is-warn"),
      },
    },
    {
      title: { vi: "Giữ cụm theo cấu trúc", en: "Preserve the structural unit" }, kind: "step",
      body: { vi: "Đoạn đầy đủ giữ câu quy định, heading và metadata nguồn policy/v2.", en: "The structured chunk preserves the full rule, heading, and source metadata policy/v2." },
      lines: [3, 4], watch: { focus: "Heading" }, verdict: "run", fit: "all",
      scene: {
        src: { cls: "is-active" }, query: {},
        c1: { o: 0.55 }, c2: { o: 0.55 }, chunk: { cls: "is-active", delay: 500, fx: "hop" }, index: { text: "empty", o: 0.5 },
        s1: { ...hits(null), o: 0.5 }, s2: { ...hits(null), o: 0.5 }, s3: hits(null),
        e1: { p: 1, o: 0.5 }, e2: { p: 1, o: 0.5 }, e3: draw("v-eq"), meta: send("e3", "policy/v2"),
      },
    },
    {
      title: { vi: "Đối chiếu điểm truy hồi", en: "Compare retrieval scores" }, kind: "answer",
      body: { vi: "Điểm keyword tốt nhất của kiểu cắt cố định là 1, còn của đoạn cấu trúc là 2.", en: "The best keyword score among fixed chunks is one, compared with two for the structured passage." },
      lines: [5, 6, 7, 9], watch: { focus: "Term hits 1 / 2" }, verdict: "ac", fit: "all",
      scene: {
        query: { cls: "is-active" },
        c1: { cls: "is-warn" }, c2: { cls: "is-warn" }, chunk: { cls: "is-good" }, index: { text: "empty", o: 0.5 },
        s1: { ...hits(1, "is-warn", 200), from: { w: 0 }, dur: 500 }, s2: { ...hits(1, "is-warn", 320), from: { w: 0 }, dur: 500 },
        s3: { ...hits(2, "is-good", 640), from: { w: 0 }, dur: 500 },
        e1: { p: 1, cls: "v-lt" }, e2: { p: 1, cls: "v-lt" }, e3: { p: 1, cls: "v-eq" },
      },
    },
    {
      title: { vi: "Thử cập nhật phiên bản", en: "Try updating the content version" }, kind: "recap",
      body: { vi: "Chạy demo rồi đổi version và nội dung. Khi làm Index thật, bảo đảm truy hồi chỉ thấy phiên bản đang được phép phục vụ.", en: "Run the fixture, then change the version and rule. A live index should retrieve only versions authorized for serving." },
      lines: [4, 10], watch: { focus: "Reindex" }, verdict: "ac", fit: "all",
      scene: {
        query: {},
        c1: { cls: "is-out", o: 0.55 }, c2: { cls: "is-out", o: 0.55 }, chunk: { cls: "is-good" },
        index: { text: "serve: v2", cls: "is-good", delay: 640, fx: "hop" },
        s1: { ...hits(1, "is-out"), o: 0.55 }, s2: { ...hits(1, "is-out"), o: 0.55 }, s3: hits(2, "is-good"),
        e1: { p: 1, o: 0.5 }, e2: { p: 1, o: 0.5 }, e3: { p: 1, cls: "v-eq" },
        up: draw("v-eq"), meta: send("up", "v2", "is-good"),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("src", { shape: shapes.doc({ title: "POLICY · v2", label: "Returns are allowed within 30 days.", w: 320 }), x: -2.9, y: 0, shadow: true });
  scene.add("query", { shape: shapes.pill({ text: "? returns · 30" }), x: 1.3, y: 0 });
  scene.add("index", { shape: shapes.db({ title: "INDEX", label: "empty" }), x: 4, y: 0, shadow: true });
  scene.add("c1", { shape: shapes.doc({ title: "FIXED", label: "Returns are allowed", w: 180 }), x: -4.6, y: 6.5, shadow: true });
  scene.add("c2", { shape: shapes.doc({ title: "FIXED", label: "within 30 days.", w: 160 }), x: -1.2, y: 6.5, shadow: true });
  scene.add("chunk", { shape: shapes.doc({ title: "policy · v2", label: "Return policy + rule", w: 190 }), x: 4, y: 6.5, shadow: true });
  for (const [id, x] of [["s1", -4.6], ["s2", -1.2], ["s3", 4]] as const)
    scene.add(id, { shape: shapes.bar({ maxW: 150, sub: "hits ?" }), x, y: 8.8, w: 0 });
  for (const id of ["p1", "p2", "meta"]) scene.add(id, { shape: shapes.packet({ text: "v2" }), o: 0, at: 0.5 });
  scene.link("e1", { from: "src", to: "c1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e2", { from: "src", to: "c2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e3", { from: "src", to: "chunk", anchor: "center", arrow: true, bend: -0.1 });
  scene.link("up", { from: "chunk", to: "index", anchor: "center", arrow: true, bend: 0 });
}
