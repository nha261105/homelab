import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "queues", slug: "retry-and-dead-letter",
  title: { vi: "Retry và Dead-Letter Queue", en: "Retries and dead-letter queues" },
  added: "2026-11-29",
  summary: { vi: "Một Job lỗi tạm thời, Job khác luôn lỗi. Cả hai bắt đầu lần chạy đầu tiên.", en: "One job fails transiently and another always fails. Both start their first attempt." },
  level: "medium", minutes: 8, time: "Messaging", memory: "Delivery Policy",
  goal: { vi: "Đối chiếu <code>DLQ</code>.", en: "Verify <code>DLQ</code>." },
  codeLang: "TypeScript",
  code: [
    "function run(fails: number) {",
    "  const history: string[] = [];",
    "  const delays=[1,2];",
    "  for(let attempt=0;attempt&lt;=delays.length;attempt++){",
    "    if(attempt&gt;=fails) return [...history,\"ACK\"].join(\" \");",
    "    if(attempt===delays.length) return [...history,\"DLQ\"].join(\" \");",
    "    history.push(\"wait:\"+delays[attempt]);",
    "  }",
    "}",
    "console.log(run(1));",
    "console.log(run(3));",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "RabbitMQ", name: "Dead Letter Exchanges", lv: "★☆☆", url: "https://www.rabbitmq.com/docs/dlx" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Phân loại lỗi xử lý", en: "Classify processing failures" }, kind: "problem",
      body: { vi: "Một Job lỗi tạm thời, Job khác luôn lỗi. Cả hai bắt đầu lần chạy đầu tiên.", en: "One job fails transiently and another always fails. Both start their first attempt." },
      lines: [1], watch: { state: "Job delivery" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Đặt lịch thử lại", en: "Schedule the first retry" }, kind: "concept",
      body: { vi: "Sau lỗi đầu, chờ 1 giây. Job tạm lỗi thành công ở lượt kế và được ACK.", en: "Wait one second after the first failure. The transient job succeeds next and is acknowledged." },
      lines: [4], watch: { state: "Wait 1 s" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Giới hạn lượt tiếp theo", en: "Limit further attempts" }, kind: "step",
      body: { vi: "Job còn lại lỗi thêm, chờ 2 giây rồi dùng lượt thử cuối.", en: "The other job fails again, waits two seconds, and uses its final attempt." },
      lines: [7], watch: { state: "Wait 2 s" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Chuyển tới hàng lỗi", en: "Move to the dead-letter queue" }, kind: "answer",
      body: { vi: "Sau lượt cuối, chuyển message sang hàng lỗi để điều tra. Demo in ACK hoặc DLQ.", en: "After the final attempt, move the message to a dead-letter queue for investigation. The model prints ACK or DLQ." },
      lines: [9], watch: { state: "DLQ" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge13: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đối chiếu lịch trong broker", en: "Compare with broker behavior" }, kind: "recap",
      body: { vi: "Đổi số lỗi trong demo rồi đối chiếu cấu hình retry và dead-letter exchange trên RabbitMQ.", en: "Change the number of failures, then compare it with retry and dead-letter exchange configuration in RabbitMQ." },
      lines: [11], watch: { state: "Broker policy" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge13: { p: 1 },
        edge34: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "Job delivery", w: 136, h: 38 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Wait 1 s", w: 96, h: 38 }), x: 0, y: 2.5, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Wait 2 s", w: 96, h: 38 }), x: -1.58, y: 5.1, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "DLQ", w: 64, h: 38 }), x: 1.58, y: 5.1, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Broker policy", w: 146, h: 38 }), x: 0, y: 7.5, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
