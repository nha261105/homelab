import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "queues", slug: "work-queue",
  title: { vi: "Work Queue cho tác vụ nền", en: "Work queues" },
  added: "2026-11-29",
  summary: { vi: "Tạo báo cáo mất lâu. API nhận yêu cầu và ghi một Job có ID.", en: "Report creation is slow. The API accepts the request and records a job with an ID." },
  level: "medium", minutes: 8, time: "Messaging", memory: "Queue Lifecycle",
  goal: { vi: "Đối chiếu <code>Running → Done</code>.", en: "Verify <code>Running → Done</code>." },
  codeLang: "TypeScript",
  code: [
    "const queue: string[] = [];",
    "const jobs = new Map&lt;string, string&gt;();",
    "",
    "function submit(id: string): [number, string] {",
    "  jobs.set(id, \"queued\");",
    "  queue.push(id);",
    "  return [202, id];",
    "}",
    "",
    "console.log(...submit(\"report-42\"));",
    "",
    "const id = queue.shift();",
    "if (id === undefined) throw new Error(\"Empty queue\");",
    "",
    "jobs.set(id, \"running\");",
    "console.log(id, jobs.get(id));",
    "jobs.set(id, \"done\");",
    "console.log(id, jobs.get(id));",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "RabbitMQ", name: "RabbitMQ tutorial - Work Queues", lv: "★☆☆", url: "https://www.rabbitmq.com/tutorials/tutorial-two-javascript" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Tách công việc chậm", en: "Move slow work out of the request" }, kind: "problem",
      body: { vi: "Tạo báo cáo mất lâu. API nhận yêu cầu và ghi một Job có ID.", en: "Report creation is slow. The API accepts the request and records a job with an ID." },
      lines: [1, 2], watch: { state: "Export report" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Trả phản hồi chấp nhận", en: "Return an acceptance response" }, kind: "concept",
      body: { vi: "202 nghĩa là Job đã nhận, chưa xong. Client cần ID để kiểm tra status.", en: "A 202 means the job was accepted and is still pending. The client needs its ID to check status." },
      lines: [7, 10], watch: { state: "202 + Job ID" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đưa công việc vào hàng", en: "Put work on the queue" }, kind: "step",
      body: { vi: "Queue giữ ID tới lúc Worker lấy. Broker thật phải đảm bảo mức bền vững theo yêu cầu.", en: "The queue retains the ID until a worker takes it. A real broker needs the durability required by the service." },
      lines: [5, 6, 12], watch: { state: "Queued" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Worker ghi kết quả", en: "The worker records completion" }, kind: "answer",
      body: { vi: "Worker đổi trạng thái từ running sang done. Lượt đọc status sau thấy kết quả.", en: "The worker moves the job from running to done. A later status read sees completion." },
      lines: [15, 17, 18], watch: { state: "Running → Done" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Thử hai Worker", en: "Try two workers" }, kind: "recap",
      body: { vi: "Chạy demo để xem lifecycle, rồi dùng RabbitMQ Work Queues để đối chiếu thời điểm nhận và hoàn thành.", en: "Run the lifecycle demo, then use RabbitMQ Work Queues to compare receive and completion order." },
      lines: [16, 18], watch: { state: "RabbitMQ" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Export report", w: 146, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "202 + Job ID", w: 136, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Queued", w: 76, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Running → Done", w: 156, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "RabbitMQ", w: 96, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
