import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "software-maintenance", slug: "safe-refactor",
  title: { vi: "Refactoring có Regression Test", en: "Refactoring with regression tests" },
  added: "2026-11-29",
  summary: { vi: "Cart và Checkout đều tự tính phí giao. Hai ngõ vào dễ lệch khi chỉ một bên đổi.", en: "Cart and checkout both compute shipping. The two entry points can drift when only one changes." },
  level: "medium", minutes: 8, time: "Compatibility", memory: "Regression Test",
  goal: { vi: "Đối chiếu <code>6 assertions</code>.", en: "Verify <code>6 assertions</code>." },
  codeLang: "TypeScript",
  code: [
    "import assert from \"node:assert/strict\";",
    "const cartBefore = (n: number) =&gt; n &gt;= 5000 ? 0 : 700;",
    "const checkoutBefore = (n: number) =&gt; n &gt;= 5000 ? 0 : 700;",
    "const fee = (n: number) =&gt; n &gt;= 5000 ? 0 : 700;",
    "const cartAfter = (n: number) =&gt; fee(n);",
    "const checkoutAfter = (n: number) =&gt; fee(n);",
    "for (const n of [4999,5000,5001]) {",
    "  assert.equal(cartAfter(n), cartBefore(n));",
    "  assert.equal(checkoutAfter(n), checkoutBefore(n));",
    "}",
    "console.log(\"6 comparisons passed\");",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Google", name: "Software Engineering at Google", lv: "★☆☆", url: "https://abseil.io/resources/swe-book" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Tìm logic lặp", en: "Find the duplication" }, kind: "problem",
      body: { vi: "Cart và Checkout đều tự tính phí giao. Hai ngõ vào dễ lệch khi chỉ một bên đổi.", en: "Cart and checkout both compute shipping. The two entry points can drift when only one changes." },
      lines: [2, 3], watch: { state: "Cart + Checkout" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Chụp hành vi hiện có", en: "Capture existing behavior" }, kind: "concept",
      body: { vi: "Giữ kết quả hai ngõ vào dưới, đúng và trên ngưỡng 5.000 cent.", en: "Capture results at both entry points below, at, and above the 5,000-cent cutoff." },
      lines: [7], watch: { state: "Before" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đưa về một hàm", en: "Extract a shared function" }, kind: "step",
      body: { vi: "Tách quy tắc vào <code>fee</code> rồi để hai ngõ vào gọi nó.", en: "Extract the rule into <code>fee</code> and call it from both entry points." },
      lines: [4, 5, 6], watch: { state: "Shared fee" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "So kết quả hai bản", en: "Compare both versions" }, kind: "answer",
      body: { vi: "Ba Input qua hai ngõ vào cho 6 phép đối chiếu đều pass.", en: "Three inputs across two entry points give six passing comparisons." },
      lines: [8, 9, 11], watch: { state: "6 assertions" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Thử làm sai quy tắc", en: "Introduce a regression" }, kind: "recap",
      body: { vi: "Đổi điều kiện của hàm chung thành <code>&gt;</code>. Test đúng ngưỡng sẽ phát hiện.", en: "Change the common function to use <code>&gt;</code>. The exact-cutoff check detects the regression." },
      lines: [4, 7, 8], watch: { state: "Boundary 5000" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1 },
        edge34: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "Cart + Checkout", w: 166, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Before", w: 76, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Shared fee", w: 116, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "6 assertions", w: 136, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Boundary 5000", w: 146, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
