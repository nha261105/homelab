import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "resilience", slug: "bounded-concurrency",
  title: { vi: "Bounded Concurrency khi quá tải", en: "Bounded concurrency" },
  added: "2026-11-29",
  summary: { vi: "Hai worker làm đồng thời và hàng chờ giữ tối đa ba job. Sáu job đến trước khi có job nào xong.", en: "Two workers run concurrently and the queue holds at most three jobs. Six jobs arrive before any finishes." },
  level: "hard", minutes: 8, time: "Reliability", memory: "Queue Capacity",
  goal: { vi: "Đối chiếu <code>1 rejected</code>.", en: "Verify <code>1 rejected</code>." },
  codeLang: "TypeScript",
  code: [
    "let running=0, waiting=0;",
    "function submit(){",
    "  if(running&lt;2){ running++; return \"run\"; }",
    "  if(waiting&lt;3){ waiting++; return \"queue\"; }",
    "  return \"reject\";",
    "}",
    "console.log(Array.from({length:6},submit).join(\" \"));",
    "running--;",
    "if(waiting){waiting--;running++;}",
    "console.log(running,waiting);",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "AWS", name: "Timeouts, retries, and backoff with jitter", lv: "★☆☆", url: "https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Đặt hai giới hạn", en: "Set two capacity limits" }, kind: "problem",
      body: { vi: "Hai worker làm đồng thời và hàng chờ giữ tối đa ba job. Sáu job đến trước khi có job nào xong.", en: "Two workers run concurrently and the queue holds at most three jobs. Six jobs arrive before any finishes." },
      lines: [1], watch: { state: "6 jobs" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Lấp các lượt chạy", en: "Fill the running slots" }, kind: "concept",
      body: { vi: "Hai job đầu dùng hết slot. Giới hạn này bảo vệ tài nguyên xử lý.", en: "The first two jobs fill the slots. This bound protects processing resources." },
      lines: [4], watch: { state: "2 running" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Giữ phần chờ hữu hạn", en: "Keep waiting work bounded" }, kind: "step",
      body: { vi: "Ba job tiếp theo vào queue. Không mở rộng vô hạn bộ nhớ và thời gian chờ.", en: "Three more jobs enter the queue. The waiting set and its memory do not grow without bound." },
      lines: [6], watch: { state: "3 waiting" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Từ chối sớm job thứ sáu", en: "Reject the sixth job early" }, kind: "answer",
      body: { vi: "Job sáu gặp cả worker lẫn queue đầy. Chính sách phải trả lỗi rõ cho bên gửi.", en: "The sixth job finds both workers and queue full. The policy reports rejection to the caller." },
      lines: [8], watch: { state: "1 rejected" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Quan sát khi có chỗ trống", en: "Observe a free slot" }, kind: "recap",
      body: { vi: "Hoàn tất một job và lập tức nhận job chờ. Kết quả còn 2 chạy và 2 chờ.", en: "Complete a job and take one from the queue immediately. Two run and two remain waiting." },
      lines: [10], watch: { state: "2 run / 2 wait" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "6 jobs", w: 76, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "2 running", w: 106, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "3 waiting", w: 106, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "1 rejected", w: 116, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "2 run / 2 wait", w: 156, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
