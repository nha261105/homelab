import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "So trên cùng kho nhỏ", en: "Compare one shared corpus" }, kind: "problem",
      body: { vi: "Ba tài liệu có ID 1–3 và Vector chuẩn hóa. Các Vector là fixture biểu diễn điểm để quan sát Retrieval.", en: "The three documents have IDs 1–3 and unit vectors. The vectors are fixtures for observing retrieval behavior." },
      lines: [2, 3], watch: { focus: "3 documents" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Tìm mã hàng theo token", en: "Match an exact SKU" }, kind: "concept",
      body: { vi: "Query sku42 tìm đúng Doc 1 bằng token. Với Vector mẫu [0,1], Doc 1 cũng đứng đầu.", en: "The sku42 query matches document 1 lexically. The fixture vector [0,1] also ranks it first." },
      lines: [4, 5, 6, 11], watch: { focus: "SKU exact" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Đổi cách diễn đạt câu hỏi", en: "Test a paraphrase" }, kind: "step",
      body: { vi: "\"send back\" không trùng từ với \"return unopened items\". Vector [1,0] xếp Doc 2 đầu. Các điểm keyword hòa và fixture giữ thứ tự ban đầu.", en: "\"send back\" shares no tokens with \"return unopened items\". The vector [1,0] ranks document 2 first. Lexical scores tie and the fixture retains input order." },
      lines: [6, 7, 12], watch: { focus: "Paraphrase" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Hợp nhất theo thứ hạng", en: "Fuse ranks, not raw scores" }, kind: "answer",
      body: { vi: "Reciprocal Rank Fusion cộng điểm theo vị trí. Trong fixture, Doc 2 đứng đầu kết quả Hybrid cho query diễn đạt lại.", en: "Reciprocal rank fusion combines positions. In the fixture, document 2 leads hybrid results for the paraphrase." },
      lines: [8, 9, 10], watch: { focus: "Rank fusion" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1 },
        e13: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Kiểm tra bằng nhãn liên quan", en: "Evaluate against relevance labels" }, kind: "recap",
      body: { vi: "Thêm query có nhiều đoạn liên quan và đo Recall@k. Với dữ liệu thật, tạo Embeddings bằng cùng model cho Query và Document.", en: "Add a query with several relevant passages and measure recall@k. With live data, embed queries and documents using the same model." },
      lines: [10, 11, 12], watch: { focus: "Label relevance" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "3 documents", w: 113, h: 40 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "SKU exact", w: 95, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Paraphrase", w: 104, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Rank fusion", w: 113, h: 40 }), x: -1.65, y: 5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Label relevance", w: 149, h: 40 }), x: 1.65, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
