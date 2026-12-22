import type { Lesson } from "../../../lib/types";

const RULE = "n>=5000?0:700";
const draw = { p: 1, from: { p: 0 }, delay: 280, dur: 380 };
const send = (link: string, text: string, cls: string) => ({ follow: link, text, cls, at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 440, dur: 420 });
// input goes out and disappears; the result travels back along the same link
const out = (link: string) => ({ follow: link, text: "n", cls: "is-active", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 });
const back = (link: string, text: string, cls: string) => ({ follow: link, text, cls, at: 0.5, from: { at: 0.86, o: 0 }, o: 1, delay: 380, dur: 420 });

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
  legend: [
    { cls: "acc", label: { vi: "đang chạy", en: "running" } },
    { cls: "ac", label: { vi: "khớp hành vi cũ", en: "matches old behavior" } },
    { cls: "tle", label: { vi: "regression", en: "regression" } },
  ],
  entrance: ["test", "cart", "checkout", "fee"],
  steps: [
    {
      title: { vi: "Tìm logic lặp", en: "Find the duplication" }, kind: "problem",
      body: { vi: "Cart và Checkout đều tự tính phí giao. Hai ngõ vào dễ lệch khi chỉ một bên đổi.", en: "Cart and checkout both compute shipping. The two entry points can drift when only one changes." },
      lines: [2, 3], watch: { state: "Cart + Checkout" }, verdict: "run", fit: "all",
      scene: {
        cart: { cls: "is-active", text: RULE },
        checkout: { cls: "is-active", text: RULE, delay: 280 },
        fee: { o: 0.5, text: "—" },
        test: { o: 0.5, text: "no test" },
        base: { o: 0, text: "700 · 0 · 0" },
      },
    },
    {
      title: { vi: "Chụp hành vi hiện có", en: "Capture existing behavior" }, kind: "concept",
      body: { vi: "Giữ kết quả hai ngõ vào dưới, đúng và trên ngưỡng 5.000 cent.", en: "Capture results at both entry points below, at, and above the 5,000-cent cutoff." },
      lines: [7], watch: { state: "Before" }, verdict: "run", fit: "all",
      scene: {
        cart: { text: RULE },
        checkout: { text: RULE },
        fee: { o: 0.5, text: "—" },
        test: { cls: "is-active", text: "3 inputs" },
        base: { from: { o: 0 }, o: 1, delay: 900, text: "700 · 0 · 0" },
        tCart: { ...draw, delay: 0 },
        tCheck: { ...draw, delay: 0 },
        pCart: { ...send("tCart", "5000", "is-active"), delay: 280 },
        pCheck: { ...send("tCheck", "5000", "is-active"), delay: 280 },
      },
    },
    {
      title: { vi: "Đưa về một hàm", en: "Extract a shared function" }, kind: "step",
      body: { vi: "Tách quy tắc vào <code>fee</code> rồi để hai ngõ vào gọi nó.", en: "Extract the rule into <code>fee</code> and call it from both entry points." },
      lines: [4, 5, 6], watch: { state: "Shared fee" }, verdict: "run", fit: "all",
      scene: {
        cart: { text: "fee(n)", delay: 640 },
        checkout: { text: "fee(n)", delay: 640 },
        fee: { cls: "is-active", text: RULE, from: { o: 0, s: 0.7 }, fx: { type: "hop", delay: 320 } },
        test: { text: "3 inputs" },
        base: { text: "700 · 0 · 0" },
        cartFee: { ...draw },
        checkFee: { ...draw },
        qCart: send("cartFee", "n", "is-active"),
        qCheck: send("checkFee", "n", "is-active"),
      },
    },
    {
      title: { vi: "So kết quả hai bản", en: "Compare both versions" }, kind: "answer",
      body: { vi: "Ba Input qua hai ngõ vào cho 6 phép đối chiếu đều pass.", en: "Three inputs across two entry points give six passing comparisons." },
      lines: [8, 9, 11], watch: { state: "6 assertions" }, verdict: "ac", fit: "all",
      scene: {
        cart: { cls: "is-good", text: "fee(n)", delay: 800 },
        checkout: { cls: "is-good", text: "fee(n)", delay: 800 },
        fee: { text: RULE },
        test: { cls: "is-good", text: "6/6 pass", delay: 900, fx: { type: "hop", delay: 900 } },
        base: { cls: "v-eq", text: "700 · 0 · 0" },
        cartFee: { p: 1, cls: "v-eq" },
        checkFee: { p: 1, cls: "v-eq" },
        tCart: { p: 1, cls: "v-eq" },
        tCheck: { p: 1, cls: "v-eq" },
        iCart: out("tCart"),
        iCheck: out("tCheck"),
        pCart: back("tCart", "700", "is-good"),
        pCheck: back("tCheck", "700", "is-good"),
      },
    },
    {
      title: { vi: "Thử làm sai quy tắc", en: "Introduce a regression" }, kind: "recap",
      body: { vi: "Đổi điều kiện của hàm chung thành <code>&gt;</code>. Test đúng ngưỡng sẽ phát hiện.", en: "Change the common function to use <code>&gt;</code>. The exact-cutoff check detects the regression." },
      lines: [4, 7, 8], watch: { state: "Boundary 5000" }, verdict: "ac", fit: "all",
      scene: {
        cart: { cls: "is-bad", text: "fee(n)", delay: 800 },
        checkout: { cls: "is-bad", text: "fee(n)", delay: 800 },
        fee: { cls: "is-bad", text: "n>5000?0:700", fx: "shake" },
        test: { cls: "is-bad", text: "700 ≠ 0", delay: 900, fx: { type: "shake", delay: 900 } },
        base: { text: "700 · 0 · 0" },
        cartFee: { p: 1, cls: "v-gt" },
        checkFee: { p: 1, cls: "v-gt" },
        tCart: { p: 1, cls: "v-gt" },
        tCheck: { p: 1, cls: "v-gt" },
        iCart: { ...out("tCart"), text: "5000" },
        iCheck: { ...out("tCheck"), text: "5000" },
        pCart: back("tCart", "700", "is-bad"),
        pCheck: back("tCheck", "700", "is-bad"),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("test", { shape: shapes.entity({ icon: "check", title: "TEST", label: "no test" }), x: -4.8, y: 2.75, shadow: true });
  scene.add("cart", { shape: shapes.entity({ icon: "window", title: "CART", label: RULE, w: 186 }), x: 0, y: 0, shadow: true });
  scene.add("checkout", { shape: shapes.entity({ icon: "coin", title: "CHECKOUT", label: RULE, w: 186 }), x: 0, y: 5.5, shadow: true });
  scene.add("fee", { shape: shapes.entity({ icon: "code", title: "fee(n)", label: "—", w: 186 }), x: 4.8, y: 2.75, shadow: true });
  scene.add("base", { shape: shapes.pill({ text: "700 · 0 · 0" }), x: -4.8, y: -0.45, o: 0 });
  for (const id of ["iCart", "iCheck", "pCart", "pCheck", "qCart", "qCheck"])
    scene.add(id, { shape: shapes.packet({ text: "n" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.link("tCart", { from: "test", to: "cart", anchor: "center", arrow: true, bend: 0 });
  scene.link("tCheck", { from: "test", to: "checkout", anchor: "center", arrow: true, bend: 0 });
  scene.link("cartFee", { from: "cart", to: "fee", anchor: "center", arrow: true, bend: 0 });
  scene.link("checkFee", { from: "checkout", to: "fee", anchor: "center", arrow: true, bend: 0 });
}
