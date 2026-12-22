import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "testing", slug: "unit-tests",
  title: { vi: "Unit Test cho quy tắc nghiệp vụ", en: "Unit-testing business rules" },
  added: "2026-11-29",
  summary: { vi: "Giỏ hàng từ 5.000 cent được miễn phí giao, giỏ thấp hơn trả 700 cent. Unit Test kiểm tra đúng một hàm.", en: "Baskets at or above 5,000 cents ship free, and smaller baskets pay 700 cents. A unit test exercises one function." },
  level: "basic", minutes: 8, time: "Node.js", memory: "Node Test",
  goal: { vi: "Đối chiếu <code>5001</code>.", en: "Verify <code>5001</code>." },
  codeLang: "TypeScript",
  code: [
    "import test from \"node:test\";",
    "import assert from \"node:assert/strict\";",
    "function shipping(cents: number) { return cents &gt;= 5000 ? 0 : 700; }",
    "test(\"below cutoff\", () =&gt; assert.equal(shipping(4999), 700));",
    "test(\"at cutoff\", () =&gt; assert.equal(shipping(5000), 0));",
    "test(\"above cutoff\", () =&gt; assert.equal(shipping(5001), 0));",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Node.js", name: "Test runner", lv: "★☆☆", url: "https://nodejs.org/api/test.html" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang gọi", en: "calling" } },
    { cls: "ac", label: { vi: "đạt", en: "pass" } },
    { cls: "wa", label: { vi: "code bị đổi", en: "mutated code" } },
    { cls: "tle", label: { vi: "thất bại", en: "fail" } },
  ],
  entrance: ["a", "b", "c", "fn"],
  steps: [
    {
      title: { vi: "Chốt quy tắc phí", en: "Specify the shipping rule" }, kind: "problem",
      body: { vi: "Giỏ hàng từ 5.000 cent được miễn phí giao, giỏ thấp hơn trả 700 cent. Unit Test kiểm tra đúng một hàm.", en: "Baskets at or above 5,000 cents ship free, and smaller baskets pay 700 cents. A unit test exercises one function." },
      lines: [3], watch: { state: "5000 cents" }, verdict: "run", fit: "all",
      scene: {
        a: { text: "want 700", o: 0.58 },
        b: { text: "want 0", o: 0.58 },
        c: { text: "want 0", o: 0.58 },
        fn: { cls: "is-active", text: "shipping()", sub: "cents >= 5000" },
        runner: { text: "3 pass", o: 0 },
        rule: { o: 1, from: { o: 0 }, delay: 640 },
      },
    },
    {
      title: { vi: "Kiểm tra ngay dưới ngưỡng", en: "Test below the boundary" }, kind: "concept",
      body: { vi: "Với 4.999 cent, phí vẫn là 700. Ca này giữ hành vi phía dưới ngưỡng.", en: "At 4,999 cents the price is still 700. This case protects behavior below the cutoff." },
      lines: [4], watch: { state: "4999" }, verdict: "run", fit: "all",
      scene: {
        a: { cls: "is-good", text: "got 700 ✓", delay: 760 },
        b: { text: "want 0", o: 0.58 },
        c: { text: "want 0", o: 0.58 },
        fn: { cls: "is-active", text: "shipping()", sub: "cents >= 5000" },
        runner: { text: "3 pass", o: 0 },
        da: { p: 1, from: { p: 0 }, dur: 300 },
        arg: { follow: "da", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300, text: "4999", cls: "is-active" },
        ua: { p: 1, from: { p: 0 }, delay: 400, dur: 320, cls: "v-eq" },
        fee: { follow: "ua", at: 0.5, from: { at: 0.14, o: 0 }, o: 1, delay: 420, dur: 380, text: "700", cls: "is-good" },
      },
    },
    {
      title: { vi: "Khóa hành vi ở ngưỡng", en: "Pin the exact cutoff" }, kind: "step",
      body: { vi: "Với đúng 5.000 cent, phí bằng 0. Đây là ca phân biệt <code>&gt;=</code> và <code>&gt;</code>.", en: "At exactly 5,000 cents the fee is 0. This is the case that distinguishes <code>&gt;=</code> from <code>&gt;</code>." },
      lines: [5], watch: { state: "5000" }, verdict: "run", fit: "all",
      scene: {
        a: { cls: "is-good", text: "got 700 ✓" },
        b: { cls: "is-good", text: "got 0 ✓", delay: 760 },
        c: { text: "want 0", o: 0.58 },
        fn: { cls: "is-active", text: "shipping()", sub: "cents >= 5000" },
        runner: { text: "3 pass", o: 0 },
        da: { p: 1 },
        ua: { p: 1, cls: "v-eq" },
        db: { p: 1, from: { p: 0 }, dur: 300 },
        arg: { follow: "db", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300, text: "5000", cls: "is-active" },
        ub: { p: 1, from: { p: 0 }, delay: 400, dur: 320, cls: "v-eq" },
        fee: { follow: "ub", at: 0.5, from: { at: 0.14, o: 0 }, o: 1, delay: 420, dur: 380, text: "0", cls: "is-good" },
      },
    },
    {
      title: { vi: "Thêm phía trên ngưỡng", en: "Test above the boundary" }, kind: "answer",
      body: { vi: "Với 5.001 cent, phí vẫn bằng 0. Cả ba ca mô tả đầy đủ ranh giới của ví dụ.", en: "At 5,001 cents the fee is still 0. Together the three cases describe the example boundary." },
      lines: [6], watch: { state: "5001" }, verdict: "ac", fit: "all",
      scene: {
        a: { cls: "is-good", text: "got 700 ✓" },
        b: { cls: "is-good", text: "got 0 ✓" },
        c: { cls: "is-good", text: "got 0 ✓", delay: 760 },
        fn: { cls: "is-good", text: "shipping()", sub: "cents >= 5000" },
        runner: { cls: "is-good", text: "3 pass", o: 1, from: { o: 0 }, delay: 900 },
        da: { p: 1 },
        ua: { p: 1, cls: "v-eq" },
        db: { p: 1 },
        ub: { p: 1, cls: "v-eq" },
        dc: { p: 1, from: { p: 0 }, dur: 300 },
        arg: { follow: "dc", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300, text: "5001", cls: "is-active" },
        uc: { p: 1, from: { p: 0 }, delay: 400, dur: 320, cls: "v-eq" },
        fee: { follow: "uc", at: 0.5, from: { at: 0.14, o: 0 }, o: 1, delay: 420, dur: 380, text: "0", cls: "is-good" },
        report: { p: 1, from: { p: 0 }, delay: 800, dur: 300, cls: "v-eq" },
      },
    },
    {
      title: { vi: "Buộc test bắt Regression", en: "Make the test catch a regression" }, kind: "recap",
      body: { vi: "Chạy <code>node --test shipping.mjs</code>, rồi đổi <code>&gt;=</code> thành <code>&gt;</code>. Chỉ ca đúng ngưỡng phải thất bại.", en: "Run <code>node --test shipping.mjs</code>, then change <code>&gt;=</code> to <code>&gt;</code>. Only the exact-cutoff test should fail." },
      lines: [1, 3, 5], watch: { state: "Node Test" }, verdict: "ac", fit: "all",
      scene: {
        a: { cls: "is-good", text: "got 700 ✓" },
        b: { cls: "is-bad", text: "got 700 ≠ 0", delay: 760, fx: { type: "shake", delay: 900 } },
        c: { cls: "is-good", text: "got 0 ✓" },
        fn: { cls: "is-warn", text: "shipping()", sub: "cents > 5000" },
        runner: { cls: "is-bad", text: "2 pass 1 fail", o: 1, delay: 900 },
        da: { p: 1 },
        ua: { p: 1, cls: "v-eq" },
        dc: { p: 1 },
        uc: { p: 1, cls: "v-eq" },
        db: { p: 1, from: { p: 0 }, dur: 300 },
        arg: { follow: "db", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300, text: "5000", cls: "is-active" },
        ub: { p: 1, from: { p: 0 }, delay: 400, dur: 320, cls: "v-gt" },
        fee: { follow: "ub", at: 0.5, from: { at: 0.14, o: 0 }, o: 1, delay: 420, dur: 380, text: "700", cls: "is-bad" },
        report: { p: 1, from: { p: 0 }, delay: 800, dur: 300, cls: "v-gt" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("a", { shape: shapes.doc({ title: "CASE 4999", label: "want 700" }), x: -4, y: 0, shadow: true });
  scene.add("b", { shape: shapes.doc({ title: "CASE 5000", label: "want 0" }), x: 0, y: 0, shadow: true });
  scene.add("c", { shape: shapes.doc({ title: "CASE 5001", label: "want 0" }), x: 4, y: 0, shadow: true });
  scene.add("fn", { shape: shapes.entity({ icon: "code", title: "FUNCTION", label: "shipping()", sub: "cents >= 5000", w: 168 }), x: 0, y: 6.5, shadow: true });
  scene.add("runner", { shape: shapes.entity({ icon: "check", title: "node:test", label: "3 pass", w: 182 }), x: 4.7, y: 6.5, o: 0, shadow: true });
  scene.add("rule", { shape: shapes.pill({ text: ">= 5000 → 0, else 700" }), x: 0, y: 8.7, o: 0 });
  scene.add("arg", { shape: shapes.packet({ text: "4999" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("fee", { shape: shapes.packet({ text: "700" }), x: 0, y: 6.5, o: 0, at: 0.5 });
  for (const k of ["a", "b", "c"]) {
    scene.link("d" + k, { from: k, to: "fn", anchor: "center", arrow: true, bend: 0.1 });
    scene.link("u" + k, { from: "fn", to: k, anchor: "center", arrow: true, bend: 0.1 });
  }
  scene.link("report", { from: "fn", to: "runner", anchor: "center", arrow: true, bend: 0 });
}
