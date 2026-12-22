import type { Lesson } from "../../../lib/types";

const X = [-3.9, -1.7, 1.7, 3.9];
const gold = (i: number, cls: string, delay: number) => ({
  [`e${i}`]: { p: 1, from: { p: 0 }, delay: 200 + delay, dur: 420, cls },
  [`k${i}`]: { follow: `e${i}`, at: 0.5, from: { at: 0.15, o: 0 }, o: 1, delay: 200 + delay, dur: 500, cls: i === 2 ? "is-warn" : "is-active" },
});
const kept = (i: number) => ({ [`e${i}`]: { p: 1 }, [`k${i}`]: { follow: `e${i}`, at: 0.5, o: 1 } });
const wired = () => ({ e0: { p: 1 }, e1: { p: 1 }, e2: { p: 1, cls: "v-lt" }, e3: { p: 1 } });
const groups = (cls: string[], rest: Record<string, object>) => ({
  ...Object.fromEntries(cls.map((c, i) => [`g${i}`, { cls: c }])),
  p0: { o: 0.55 }, p1: { o: 0.55 }, p2: { o: 0.55 }, p3: { o: 0.55 },
  ...rest,
});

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
      scene: groups(["is-active", "is-active", "is-active", "is-active"], { total: { o: 1, from: { o: 0 }, delay: 300 } }),
    },
    {
      title: { vi: "Gắn Evidence ở mức passage", en: "Attach passage-level evidence" }, kind: "concept",
      body: { vi: "Window, refund và packaging trỏ tới R1, R2, R3. Dùng ID của nguồn trong phiên bản corpus đã chốt.", en: "Window, refund, and packaging refer to R1, R2, and R3. Use IDs from the frozen corpus version." },
      lines: [2, 3, 5], watch: { focus: "Gold R1–R3" }, verdict: "run", fit: "all",
      scene: groups(["is-active", "is-active", "", "is-active"], {
        g2: { o: 0.55 }, p2: { o: 0 }, corpus: { o: 1 },
        p0: { cls: "is-active", delay: 640 }, p1: { cls: "is-active", delay: 640 }, p3: { cls: "is-active", delay: 640 },
        ...gold(0, "", 0), ...gold(1, "", 120), ...gold(3, "", 240),
      }),
    },
    {
      title: { vi: "Thêm câu hỏi chưa có nguồn", en: "Include unanswerable questions" }, kind: "step",
      body: { vi: "Ba câu về pickup không có đoạn hỗ trợ. Gold Evidence là None để đánh giá Abstention.", en: "The three pickup questions have no supporting passage. Their gold evidence is None for abstention testing." },
      lines: [4, 11], watch: { focus: "Unanswerable" }, verdict: "run", fit: "all",
      scene: groups(["", "", "is-warn", ""], {
        corpus: { o: 1 }, p2: { o: 1, cls: "is-warn", delay: 640 },
        ...kept(0), ...kept(1), ...kept(3), ...gold(2, "v-lt", 0),
      }),
    },
    {
      title: { vi: "Tách theo nhóm diễn đạt", en: "Keep paraphrase groups together" }, kind: "answer",
      body: { vi: "Dev có window và refund. Test có pickup và packaging, không trùng nhóm với Dev.", en: "Development includes window and refund. Test contains pickup and packaging with no group overlap." },
      lines: [8, 9, 10], watch: { focus: "6 dev / 6 test" }, verdict: "ac", fit: "all",
      scene: groups(["is-active", "is-active", "is-good", "is-good"], {
        corpus: { o: 0 }, p2: { o: 1, cls: "is-warn" }, ...wired(),
        dev: { o: 1, w: 270, from: { w: 0 } }, test: { o: 1, w: 270, from: { w: 0 }, delay: 160 },
        ndev: { o: 1, from: { o: 0 }, delay: 640 }, ntest: { o: 1, from: { o: 0 }, delay: 780 },
      }),
    },
    {
      title: { vi: "Chọn nhóm đủ đại diện", en: "Check representative coverage" }, kind: "recap",
      body: { vi: "Chạy fixture rồi thêm nhiều chủ đề hơn. Chọn cách chia phản ánh câu hỏi mới và câu thường gặp mà bạn muốn đo.", en: "Run the fixture and add more topics. Split to represent both novel and common queries according to the behavior you want to measure." },
      lines: [7, 8, 9, 11], watch: { focus: "Coverage" }, verdict: "ac", fit: "all",
      scene: groups(["is-active", "is-active", "is-good", "is-good"], {
        corpus: { o: 0 }, p2: { o: 1, cls: "is-warn", fx: { type: "hop", amp: 0.2, delay: 500 } }, ...wired(),
        dev: { o: 1, w: 270 }, test: { o: 1, w: 270 }, ndev: { o: 1 }, ntest: { o: 1 },
        out: { o: 1, from: { o: 0 }, delay: 300 },
      }),
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("dev", { shape: shapes.frame({ h: 310, top: -88 }), x: -2.8, y: 0, o: 0, w: 270, layer: "back" });
  scene.add("test", { shape: shapes.frame({ h: 310, top: -88 }), x: 2.8, y: 0, o: 0, w: 270, layer: "back" });
  ["window", "refund", "pickup", "packaging"].forEach((t, i) =>
    scene.add(`g${i}`, { shape: shapes.doc({ title: t, label: "3 queries", w: 112 }), x: X[i], y: 0, shadow: true }));
  ["R1", "R2", "None", "R3"].forEach((id, i) =>
    scene.add(`p${i}`, { shape: shapes.tile({ icon: i === 2 ? "x" : "chunk", label: id }), x: X[i], y: 6, shadow: true }));
  scene.add("total", { shape: shapes.pill({ text: "12 queries" }), x: 0, y: -3.4, o: 0 });
  scene.add("corpus", { shape: shapes.pill({ text: "corpus" }), x: 0, y: 5.4, o: 0 });
  scene.add("ndev", { shape: shapes.pill({ text: "dev · 6" }), x: -2.8, y: -3.4, o: 0 });
  scene.add("ntest", { shape: shapes.pill({ text: "test · 6" }), x: 2.8, y: -3.4, o: 0 });
  scene.add("out", { shape: shapes.pill({ text: "print → 12 6 6 3" }), x: 0, y: 8.8, o: 0 });
  ["R1", "R2", "None", "R3"].forEach((id, i) => {
    scene.link(`e${i}`, { from: `g${i}`, to: `p${i}`, anchor: "center", arrow: true, bend: 0 });
    scene.add(`k${i}`, { shape: shapes.packet({ text: id }), o: 0, at: 0.5 });
  });
}
