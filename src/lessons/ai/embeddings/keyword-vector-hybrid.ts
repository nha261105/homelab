import type { Lesson } from "../../../lib/types";

const draw = (delay = 0, cls = "") => ({ p: 1, from: { p: 0 }, delay, dur: 340, cls });
const send = (link: string, text: string) => ({ follow: link, text, at: 0.55, from: { at: 0.15, o: 0 }, o: 1, dur: 420 });
/** One ranking row: three doc ids in rank order, with a class per position. */
const row = (p: string, ids: string[], cls: string[] = [], delay = 0) =>
  Object.fromEntries(ids.map((text, i) => [`${p}${i}`, { text, cls: cls[i] ?? "", delay: delay + i * 80 }]));
const none = ["—", "—", "—"];
const parts = (query: string, sub = "dot rank") => ({ query: { text: query }, vec: { sub } });

export const lesson: Lesson = {
  track: "ai", topic: "embeddings", slug: "keyword-vector-hybrid",
  title: { vi: "Keyword, Vector và Hybrid Search", en: "Keyword, vector, and hybrid search" },
  added: "2026-11-29",
  summary: { vi: "Ba tài liệu có ID 1–3 và Vector chuẩn hóa. Các Vector là fixture biểu diễn điểm để quan sát Retrieval.", en: "The three documents have IDs 1–3 and unit vectors. The vectors are fixtures for observing retrieval behavior." },
  level: "medium", minutes: 8, time: "Python", memory: "Lexical + Vector Rankings",
  goal: { vi: "Theo dõi Rank fusion.", en: "Follow Rank fusion." },
  codeLang: "Python",
  code: [
    "import numpy as np",
    "docs = [\"sku42 replacement cable\",\"return unopened items\",\"order delivery\"]",
    "vectors = np.array([[0,1],[1,0],[.6,.8]])",
    "def ranked(query,vector):",
    "    terms=set(query.lower().split())",
    "    keyword=sorted(range(3), key=lambda i:-len(terms &amp; set(docs[i].split())))",
    "    semantic=np.argsort(-(vectors @ vector),kind=\"stable\").tolist()",
    "    hybrid=sorted(range(3),key=lambda i:-(1/(60+keyword.index(i)+1)",
    "                                        +1/(60+semantic.index(i)+1)))",
    "    return [rank[0]+1 for rank in (keyword,semantic,hybrid)]",
    "print(ranked(\"sku42\",[0,1]))",
    "print(ranked(\"send back\",[1,0]))",
  ],
  watch: [{ key: "focus", label: { vi: "Retrieval", en: "Retrieval" } }],
  practice: [
    { src: "Microsoft Learn", name: "RAG and Generative AI", lv: "★☆☆", url: "https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview" },
  ],
  sceneOptions: { unit: 62 },
  entrance: ["d1", "d2", "d3", "query", "kw", "vec", "rrf"],
  steps: [
    {
      title: { vi: "So trên cùng kho nhỏ", en: "Compare one shared corpus" }, kind: "problem",
      body: { vi: "Ba tài liệu có ID 1–3 và Vector chuẩn hóa. Các Vector là fixture biểu diễn điểm để quan sát Retrieval.", en: "The three documents have IDs 1–3 and unit vectors. The vectors are fixtures for observing retrieval behavior." },
      lines: [2, 3], watch: { focus: "3 documents" }, verdict: "run", fit: "all",
      scene: {
        ...parts("query"), d1: { cls: "is-active" }, d2: { cls: "is-active", delay: 120 }, d3: { cls: "is-active", delay: 240 },
        ...row("k", none), ...row("h", none), ...row("s", none), ev: { o: 0 },
      },
    },
    {
      title: { vi: "Tìm mã hàng theo token", en: "Match an exact SKU" }, kind: "concept",
      body: { vi: "Query sku42 tìm đúng Doc 1 bằng token. Với Vector mẫu [0,1], Doc 1 cũng đứng đầu.", en: "The sku42 query matches document 1 lexically. The fixture vector [0,1] also ranks it first." },
      lines: [4, 5, 6, 11], watch: { focus: "SKU exact" }, verdict: "run", fit: "all",
      scene: {
        ...parts("sku42"), query: { text: "sku42", cls: "is-active" }, d1: { cls: "is-good", delay: 900 },
        qk: draw(), qv: draw(), p1: send("qk", "sku42"), p2: send("qv", "[0,1]"), kk: draw(420), vs: draw(420),
        ...row("k", ["D1", "D2", "D3"], ["is-good"], 640), ...row("s", ["D1", "D3", "D2"], ["is-good"], 640), ...row("h", none), ev: { o: 0 },
      },
    },
    {
      title: { vi: "Đổi cách diễn đạt câu hỏi", en: "Test a paraphrase" }, kind: "step",
      body: { vi: "\"send back\" không trùng từ với \"return unopened items\". Vector [1,0] xếp Doc 2 đầu. Các điểm keyword hòa và fixture giữ thứ tự ban đầu.", en: "\"send back\" shares no tokens with \"return unopened items\". The vector [1,0] ranks document 2 first. Lexical scores tie and the fixture retains input order." },
      lines: [6, 7, 12], watch: { focus: "Paraphrase" }, verdict: "run", fit: "all",
      scene: {
        ...parts("send back"), query: { text: "send back", cls: "is-active" }, d2: { cls: "is-good", delay: 900 },
        qk: draw(), qv: draw(), p1: send("qk", "send back"), p2: send("qv", "[1,0]"), kk: draw(420, "v-lt"), vs: draw(420),
        ...row("k", ["D1", "D2", "D3"], ["is-warn", "is-warn", "is-warn"], 640), ...row("s", ["D2", "D3", "D1"], ["is-good"], 640), ...row("h", none), ev: { o: 0 },
      },
    },
    {
      title: { vi: "Hợp nhất theo thứ hạng", en: "Fuse ranks, not raw scores" }, kind: "answer",
      body: { vi: "Reciprocal Rank Fusion cộng điểm theo vị trí. Trong fixture, Doc 2 đứng đầu kết quả Hybrid cho query diễn đạt lại.", en: "Reciprocal rank fusion combines positions. In the fixture, document 2 leads hybrid results for the paraphrase." },
      lines: [8, 9, 10], watch: { focus: "Rank fusion" }, verdict: "ac", fit: "all",
      scene: {
        ...parts("send back"), d2: { cls: "is-good" }, rrf: { cls: "is-active", delay: 320 }, kk: { p: 1 }, vs: { p: 1 },
        ...row("k", ["D1", "D2", "D3"], ["is-warn", "is-warn", "is-warn"]), ...row("s", ["D2", "D3", "D1"], ["is-active"]),
        kr: draw(), sr: draw(), rh: draw(420, "v-eq"), ...row("h", ["D2", "D1", "D3"], ["is-good"], 640), ev: { o: 0 },
      },
    },
    {
      title: { vi: "Kiểm tra bằng nhãn liên quan", en: "Evaluate against relevance labels" }, kind: "recap",
      body: { vi: "Thêm query có nhiều đoạn liên quan và đo Recall@k. Với dữ liệu thật, tạo Embeddings bằng cùng model cho Query và Document.", en: "Add a query with several relevant passages and measure recall@k. With live data, embed queries and documents using the same model." },
      lines: [10, 11, 12], watch: { focus: "Label relevance" }, verdict: "ac", fit: "all",
      scene: {
        ...parts("send back", "same model"), vec: { sub: "same model", cls: "is-active", delay: 640 },
        kk: { p: 1 }, vs: { p: 1 }, kr: { p: 1 }, sr: { p: 1 }, rh: { p: 1, cls: "v-eq" },
        ...row("k", ["D1", "D2", "D3"]), ...row("s", ["D2", "D3", "D1"]), ...row("h", ["D2", "D1", "D3"], ["is-active", "is-active", "is-active"]),
        ev: { o: 1, cls: "is-active", from: { o: 0 }, delay: 280 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  const doc = (id: string, label: string, sub: string, x: number) => scene.add(id, { shape: shapes.tile({ icon: "doc", label, sub }), x, y: -2, shadow: true });
  doc("d1", "sku42", "[0,1]", -6.6); doc("d2", "return", "[1,0]", -5); doc("d3", "order", "[.6,.8]", -3.4);
  scene.add("query", { shape: shapes.browser({ title: "QUERY", label: "query" }), x: -5, y: 3.7, shadow: true });
  scene.add("kw", { shape: shapes.entity({ icon: "search", title: "KEYWORD", label: "token match", w: 170 }), x: -0.2, y: 0, shadow: true });
  scene.add("rrf", { shape: shapes.entity({ icon: "layers", title: "RRF", label: "1/(60+rank)", w: 170 }), x: -0.2, y: 3.7, shadow: true });
  scene.add("vec", { shape: shapes.db({ title: "VECTORS", label: "3 × 2", sub: "dot rank" }), x: -0.2, y: 7.6, shadow: true });
  for (const [p, y] of [["k", 0], ["h", 3.7], ["s", 7.6]] as const)
    for (let i = 0; i < 3; i++) scene.add(`${p}${i}`, { shape: shapes.block({ label: "—", w: 54, h: 40 }), x: 3 + i, y, shadow: true });
  for (let i = 0; i < 3; i++) scene.add(`n${i}`, { shape: shapes.pill({ text: `#${i + 1}` }), x: 3 + i, y: -2 });
  scene.add("hl", { shape: shapes.pill({ text: "hybrid" }), x: 6.3, y: 3.4 });
  scene.add("ev", { shape: shapes.entity({ icon: "eval", title: "EVAL", label: "recall@k" }), x: 4, y: -3.8, o: 0, shadow: true });

  const edge = (id: string, from: string, to: string) => scene.link(id, { from, to, anchor: "center", arrow: true, bend: 0 });
  edge("qk", "query", "kw"); edge("qv", "query", "vec"); edge("kk", "kw", "k0"); edge("vs", "vec", "s0");
  edge("kr", "k0", "rrf"); edge("sr", "s0", "rrf"); edge("rh", "rrf", "h0");
  scene.add("p1", { shape: shapes.packet({ text: "sku42" }), x: -5, y: 3.7, o: 0 });
  scene.add("p2", { shape: shapes.packet({ text: "[0,1]", icon: "vector" }), x: -5, y: 3.7, o: 0 });
}
