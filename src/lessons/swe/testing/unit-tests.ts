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
  steps: [
    {
      title: { vi: "Chốt quy tắc phí", en: "Specify the shipping rule" }, kind: "problem",
      body: { vi: "Giỏ hàng từ 5.000 cent được miễn phí giao, giỏ thấp hơn trả 700 cent. Unit Test kiểm tra đúng một hàm.", en: "Baskets at or above 5,000 cents ship free, and smaller baskets pay 700 cents. A unit test exercises one function." },
      lines: [3], watch: { state: "5000 cents" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Kiểm tra ngay dưới ngưỡng", en: "Test below the boundary" }, kind: "concept",
      body: { vi: "Với 4.999 cent, phí vẫn là 700. Ca này giữ hành vi phía dưới ngưỡng.", en: "At 4,999 cents the price is still 700. This case protects behavior below the cutoff." },
      lines: [4], watch: { state: "4999" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Khóa hành vi ở ngưỡng", en: "Pin the exact cutoff" }, kind: "step",
      body: { vi: "Với đúng 5.000 cent, phí bằng 0. Đây là ca phân biệt <code>&gt;=</code> và <code>&gt;</code>.", en: "At exactly 5,000 cents the fee is 0. This is the case that distinguishes <code>&gt;=</code> from <code>&gt;</code>." },
      lines: [5], watch: { state: "5000" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Thêm phía trên ngưỡng", en: "Test above the boundary" }, kind: "answer",
      body: { vi: "Với 5.001 cent, phí vẫn bằng 0. Cả ba ca mô tả đầy đủ ranh giới của ví dụ.", en: "At 5,001 cents the fee is still 0. Together the three cases describe the example boundary." },
      lines: [6], watch: { state: "5001" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Buộc test bắt Regression", en: "Make the test catch a regression" }, kind: "recap",
      body: { vi: "Chạy <code>node --test shipping.mjs</code>, rồi đổi <code>&gt;=</code> thành <code>&gt;</code>. Chỉ ca đúng ngưỡng phải thất bại.", en: "Run <code>node --test shipping.mjs</code>, then change <code>&gt;=</code> to <code>&gt;</code>. Only the exact-cutoff test should fail." },
      lines: [1, 3, 5], watch: { state: "Node Test" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "5000 cents", w: 116, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "4999", w: 64, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "5000", w: 64, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "5001", w: 64, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Node Test", w: 106, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
