import type { Lesson } from "../../../lib/types";

// packets: `go` crosses and vanishes, `stay` parks mid-link; `draw` draws a link
const go = (follow: string, text: string, cls = "is-active", delay = 0) => ({ follow, text, cls, delay, at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 });
const stay = (follow: string, text: string, cls = "is-active", delay = 0) => ({ follow, text, cls, delay, at: 0.55, from: { at: 0.15, o: 0 }, o: 1, dur: 360 });
const draw = (delay = 0, cls = "") => ({ p: 1, from: { p: 0 }, delay, dur: 340, cls });
// every node whose text changes, so each step states the whole picture
const state = (saga: string, stock: string, order: string, pay: string) => ({
  saga: { text: saga }, stock: { text: stock, sub: "0 held" }, order: { text: order, sub: "state" }, pay: { text: pay },
});

export const lesson: Lesson = {
  track: "swe", topic: "distributed-workflows", slug: "saga-compensation",
  title: { vi: "Saga và Compensation khi thanh toán lỗi", en: "Compensating failed workflow steps" },
  added: "2026-11-29",
  summary: { vi: "Một món còn trong kho và order 42 mới tạo. Saga phối hợp hành động qua các bước có trạng thái.", en: "One item is in stock and order 42 is new. The saga coordinates actions through explicit states." },
  level: "hard", minutes: 8, time: "Distributed Systems", memory: "Workflow State",
  goal: { vi: "Đối chiếu <code>Cancel twice</code>.", en: "Verify <code>Cancel twice</code>." },
  codeLang: "TypeScript",
  code: [
    "let stock=1;",
    "const order: {id: number; state: \"new\" | \"reserved\" | \"cancelled\"} = {id:42,state:\"new\"};",
    "function reserve(){ if(order.state===\"new\" &amp;&amp; stock&gt;0){stock--;order.state=\"reserved\";} }",
    "function cancel(){",
    "  if(order.state===\"reserved\"){stock++;order.state=\"cancelled\";}",
    "}",
    "reserve();",
    "console.log(stock,order.state);",
    "cancel(); // payment failed",
    "cancel(); // duplicate delivery",
    "console.log(stock,order.state);",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Azure", name: "Saga Design Pattern", lv: "★☆☆", url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/saga" },
  ],
  sceneOptions: { unit: 62 },
  entrance: ["stock", "saga", "pay", "order"],
  legend: [
    { cls: "acc", label: { vi: "đang xử lý", en: "processing" } },
    { cls: "wa", label: { vi: "thất bại", en: "failed" } },
    { cls: "ac", label: { vi: "tồn kho đúng", en: "correct stock" } },
  ],
  steps: [
    {
      title: { vi: "Đặt trạng thái ban đầu", en: "Establish the initial state" }, kind: "problem",
      body: { vi: "Một món còn trong kho và order 42 mới tạo. Saga phối hợp hành động qua các bước có trạng thái.", en: "One item is in stock and order 42 is new. The saga coordinates actions through explicit states." },
      lines: [1, 2], watch: { state: "Stock 1" }, verdict: "run", fit: "all",
      scene: {
        ...state("order 42", "stock: 1", "42 · new", "not called"),
        saga: { text: "order 42", cls: "is-active" },
        pay: { text: "not called", o: 0.6 },
      },
    },
    {
      title: { vi: "Giữ hàng trước thanh toán", en: "Reserve before payment" }, kind: "concept",
      body: { vi: "Bước giữ hàng giảm tồn kho xuống 0 và đánh dấu reserved.", en: "Reservation reduces stock to zero and records the reserved state." },
      lines: [3, 7, 8], watch: { state: "Reserve → 0" }, verdict: "run", fit: "all",
      scene: {
        ...state("reserve()", "stock: 0", "42 · reserved", "not called"),
        saga: { text: "reserve()", cls: "is-active" },
        s2s: draw(0),
        p1: go("s2s", "−1"),
        stock: { text: "stock: 0", sub: "1 held", cls: "is-active", delay: 280 },
        s2o: draw(360),
        p2: stay("s2o", "reserved", "is-active", 420),
        order: { text: "42 · reserved", sub: "state", cls: "is-active", delay: 700 },
        pay: { text: "not called", o: 0.6 },
      },
    },
    {
      title: { vi: "Chọn bước bù trừ", en: "Choose a compensating action" }, kind: "step",
      body: { vi: "Thanh toán thất bại. Saga yêu cầu nhả món đã giữ và chuyển đơn sang cancelled.", en: "Payment fails. The saga releases the reservation and transitions the order to cancelled." },
      lines: [4, 5, 9], watch: { state: "Payment failed" }, verdict: "run", fit: "all",
      scene: {
        ...state("cancel()", "stock: 1", "42 · cancelled", "failed"),
        saga: { text: "cancel()", cls: "is-active", delay: 320 },
        pay: { text: "failed", cls: "is-bad", fx: "shake" },
        p2s: draw(0, "v-lt"),
        p1: go("p2s", "fail", "is-bad"),
        s2s: draw(380),
        p2: stay("s2s", "+1", "is-active", 420),
        stock: { text: "stock: 1", sub: "released", cls: "is-active", delay: 700 },
        s2o: draw(520),
        p3: stay("s2o", "cancel", "is-active", 560),
        order: { text: "42 · cancelled", sub: "state", cls: "is-warn", delay: 900 },
      },
    },
    {
      title: { vi: "Thử giao lặp lệnh bù", en: "Replay the compensation" }, kind: "answer",
      body: { vi: "Lần cancel đầu hoàn lại 1. Lần hai thấy đơn đã cancelled và để nguyên tồn kho.", en: "The first cancellation restores one item. The second sees a cancelled order and leaves stock unchanged." },
      lines: [9, 10, 11], watch: { state: "Cancel twice" }, verdict: "ac", fit: "all",
      scene: {
        ...state("cancel()", "stock: 1", "42 · cancelled", "failed"),
        saga: { text: "cancel()", cls: "is-active" },
        note: { text: "duplicate cancel()", cls: "is-warn", o: 1, from: { o: 0 }, dur: 300 },
        pay: { text: "failed", cls: "is-out" },
        s2o: draw(100),
        p1: go("s2o", "cancel", "is-warn", 160),
        o2s: draw(500, "v-eq"),
        p2: stay("o2s", "no-op", "is-active", 540),
        order: { text: "42 · cancelled", sub: "not reserved", cls: "is-active", delay: 440 },
        stock: { text: "stock: 1", sub: "unchanged", cls: "is-good", delay: 900, fx: { type: "hop", amp: 0.25 } },
      },
    },
    {
      title: { vi: "Ghi transition bền vững", en: "Persist the transition durably" }, kind: "recap",
      body: { vi: "Chạy demo. Khi triển khai thật, khóa điều kiện transition và lưu thay đổi có liên quan để retry không hoàn hàng hai lần.", en: "Run the model. In a real system, guard the transition and persist related writes so a retry cannot restore stock twice." },
      lines: [5, 11], watch: { state: "Stock 1 again" }, verdict: "ac", fit: "all",
      scene: {
        ...state("order 42", "stock: 1", "42 · cancelled", "failed"),
        pay: { text: "failed", cls: "is-out" },
        s2o: draw(0, "v-eq"),
        order: { text: "42 · cancelled", sub: "durable", cls: "is-good", delay: 300 },
        s2s: draw(280, "v-eq"),
        stock: { text: "stock: 1", sub: "restored once", cls: "is-good", delay: 600 },
        note: { text: "if reserved → cancel + stock++", cls: "is-active", o: 1, from: { o: 0 }, delay: 800, dur: 300 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("stock", { shape: shapes.db({ title: "INVENTORY", label: "stock: 1", sub: "0 held" }), x: -4.6, y: 0, shadow: true });
  scene.add("saga", { shape: shapes.entity({ icon: "flow", title: "SAGA", label: "order 42" }), x: 0, y: 0, shadow: true });
  scene.add("pay", { shape: shapes.entity({ icon: "coin", title: "PAYMENT", label: "not called" }), x: 4.6, y: 0, shadow: true });
  scene.add("order", { shape: shapes.db({ title: "ORDER", label: "42 · new", sub: "state" }), x: 0, y: 6.6, shadow: true });
  scene.add("note", { shape: shapes.pill({ text: "cancel()" }), x: 0, y: -3.2, o: 0 });
  for (const id of ["p1", "p2", "p3"]) scene.add(id, { shape: shapes.packet({ text: "cancel" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.link("p2s", { from: "pay", to: "saga", anchor: "center", arrow: true, bend: 0.1 });
  scene.link("s2s", { from: "saga", to: "stock", anchor: "center", arrow: true, bend: 0.1 });
  scene.link("s2o", { from: "saga", to: "order", anchor: "center", arrow: true, bend: 0.3 });
  scene.link("o2s", { from: "order", to: "saga", anchor: "center", arrow: true, bend: 0.3 });
}
