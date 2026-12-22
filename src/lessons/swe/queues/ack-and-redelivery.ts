import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "queues", slug: "ack-and-redelivery",
  title: { vi: "ACK và Message Redelivery", en: "Acknowledgements and redelivery" },
  added: "2026-11-29",
  summary: { vi: "Broker gửi job42. Worker xử lý và chuẩn bị ACK sau khi lưu kết quả.", en: "The broker sends job42. The worker processes it and plans to ACK after saving the result." },
  level: "medium", minutes: 8, time: "Messaging", memory: "Idempotent Consumer",
  goal: { vi: "Đối chiếu <code>ACK / 1 write</code>.", en: "Verify <code>ACK / 1 write</code>." },
  codeLang: "TypeScript",
  code: [
    "const results=new Map&lt;string, string&gt;();",
    "let writes=0;",
    "function consume(id: string, crash: boolean) {",
    "  if(!results.has(id)){ results.set(id,\"ready\"); writes++; }",
    "  return crash ? \"NO_ACK\" : \"ACK\";",
    "}",
    "console.log(consume(\"job42\",true),writes);",
    "console.log(consume(\"job42\",false),writes);",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "RabbitMQ", name: "RabbitMQ tutorial - Work Queues", lv: "★☆☆", url: "https://www.rabbitmq.com/tutorials/tutorial-two-javascript" },
  ],
  sceneOptions: { unit: 62 },
  entrance: ["n0", "n1", "n2", "n3", "n4"],
  legend: [
    { cls: "acc", label: { vi: "đang xử lý", en: "processing" } },
    { cls: "wa", label: { vi: "đang giao lại", en: "redelivering" } },
    { cls: "ac", label: { vi: "chỉ ghi một lần", en: "one write" } },
  ],
  steps: [
    {
      title: { vi: "Worker nhận message", en: "Deliver a message" }, kind: "problem",
      body: { vi: "Broker gửi job42. Worker xử lý và chuẩn bị ACK sau khi lưu kết quả.", en: "The broker sends job42. The worker processes it and plans to ACK after saving the result." },
      lines: [1], watch: { state: "job42" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Lưu trước ACK", en: "Write before acknowledging" }, kind: "concept",
      body: { vi: "Worker ghi một kết quả rồi dừng trước ACK. Chưa có xác nhận để broker bỏ message.", en: "The worker writes one result and stops before ACK. The broker has no confirmation to discard the message." },
      lines: [3], watch: { state: "Write 1" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Broker giao lại", en: "Deliver the message again" }, kind: "step",
      body: { vi: "Worker khác nhận đúng ID cũ. Khóa duy nhất giúp nhận biết kết quả đã có.", en: "Another worker receives the same ID. A unique key identifies the already-recorded result." },
      lines: [5], watch: { state: "Redelivery" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-out" },
        n1: { cls: "is-good" },
        n2: { cls: "is-active" },
        n3: { cls: "is-out" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Bỏ qua ghi trùng", en: "Skip the duplicate write" }, kind: "answer",
      body: { vi: "Lượt thứ hai chỉ ACK. Counter vẫn 1. Với database thật, dùng constraint và ghi theo cách nguyên tử.", en: "The second delivery only acknowledges. The counter stays at one. In a real database, use a constraint and an atomic write." },
      lines: [7], watch: { state: "ACK / 1 write" }, verdict: "ac", fit: "all",
      scene: {
        n0: { cls: "is-out" },
        n1: { cls: "is-good" },
        n2: { cls: "is-good" },
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Thử dừng trước ACK", en: "Stop a worker before ACK" }, kind: "recap",
      body: { vi: "Chạy demo rồi làm bài RabbitMQ. Xác minh cả việc giao lại và chỉ có một kết quả.", en: "Run the model and then the RabbitMQ exercise. Verify both redelivery and a single stored result." },
      lines: [8], watch: { state: "At-least-once" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.doc({ title: "MESSAGE", label: "job42", sub: "first delivery" }), x: -3.2, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.entity({ icon: "cpu", title: "WORKER", label: "Write 1", sub: "persist result" }), x: 0, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.queue({ w: 156, title: "BROKER", label: "job42", sub: "Redelivery", slots: 3 }), x: 3.2, y: 0, shadow: true });
  scene.add("n3", { shape: shapes.db({ title: "RESULTS", label: "job42: ready", sub: "ACK · writes: 1" }), x: -1.8, y: 5.5, shadow: true });
  scene.add("n4", { shape: shapes.entity({ icon: "retry", title: "DELIVERY", label: "At-least-once", sub: "redelivery guarantee" }), x: 1.8, y: 5.5, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0.1 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: -0.1 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0.1 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: -0.1 });
}
