import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Đặt trạng thái ban đầu", en: "Establish the initial state" }, kind: "problem",
      body: { vi: "Một món còn trong kho và order 42 mới tạo. Saga phối hợp hành động qua các bước có trạng thái.", en: "One item is in stock and order 42 is new. The saga coordinates actions through explicit states." },
      lines: [1, 2], watch: { state: "Stock 1" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Giữ hàng trước thanh toán", en: "Reserve before payment" }, kind: "concept",
      body: { vi: "Bước giữ hàng giảm tồn kho xuống 0 và đánh dấu reserved.", en: "Reservation reduces stock to zero and records the reserved state." },
      lines: [3, 7, 8], watch: { state: "Reserve → 0" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Chọn bước bù trừ", en: "Choose a compensating action" }, kind: "step",
      body: { vi: "Thanh toán thất bại. Saga yêu cầu nhả món đã giữ và chuyển đơn sang cancelled.", en: "Payment fails. The saga releases the reservation and transitions the order to cancelled." },
      lines: [4, 5, 9], watch: { state: "Payment failed" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Thử giao lặp lệnh bù", en: "Replay the compensation" }, kind: "answer",
      body: { vi: "Lần cancel đầu hoàn lại 1. Lần hai thấy đơn đã cancelled và để nguyên tồn kho.", en: "The first cancellation restores one item. The second sees a cancelled order and leaves stock unchanged." },
      lines: [9, 10, 11], watch: { state: "Cancel twice" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Ghi transition bền vững", en: "Persist the transition durably" }, kind: "recap",
      body: { vi: "Chạy demo. Khi triển khai thật, khóa điều kiện transition và lưu thay đổi có liên quan để retry không hoàn hàng hai lần.", en: "Run the model. In a real system, guard the transition and persist related writes so a retry cannot restore stock twice." },
      lines: [5, 11], watch: { state: "Stock 1 again" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Stock 1", w: 86, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Reserve → 0", w: 126, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Payment failed", w: 156, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Cancel twice", w: 136, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Stock 1 again", w: 146, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
