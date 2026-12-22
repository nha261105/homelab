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
        caller: { text: "6 jobs", cls: "is-active", delay: 640 },
        limiter: { text: "run → queue → reject", cls: "is-active", delay: 640 },
        workers: { text: "0 / 2 running", cls: "is-active", delay: 640 },
        queue: { text: "0 / 3 waiting", cls: "is-active", delay: 640 },
        incoming: { p: 1, from: { p: 0 }, dur: 280 },
        jobsPkt: { follow: "incoming", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300 },
      },
    },
    {
      title: { vi: "Lấp các lượt chạy", en: "Fill the running slots" }, kind: "concept",
      body: { vi: "Hai job đầu dùng hết slot. Giới hạn này bảo vệ tài nguyên xử lý.", en: "The first two jobs fill the slots. This bound protects processing resources." },
      lines: [4], watch: { state: "2 running" }, verdict: "run", fit: "all",
      scene: {
        caller: { text: "6 jobs", cls: "is-active", delay: 640 },
        limiter: { text: "2 dispatched", cls: "is-active", delay: 640 },
        workers: { text: "2 / 2 running", cls: "is-active", delay: 640 },
        queue: { text: "0 / 3 waiting", cls: "is-active", delay: 640 },
        dispatch: { p: 1, from: { p: 0 }, dur: 280 },
        workerPkt: { follow: "dispatch", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300 },
      },
    },
    {
      title: { vi: "Giữ phần chờ hữu hạn", en: "Keep waiting work bounded" }, kind: "step",
      body: { vi: "Ba job tiếp theo vào queue. Không mở rộng vô hạn bộ nhớ và thời gian chờ.", en: "Three more jobs enter the queue. The waiting set and its memory do not grow without bound." },
      lines: [6], watch: { state: "3 waiting" }, verdict: "run", fit: "all",
      scene: {
        caller: { text: "6 jobs", cls: "is-active", delay: 640 },
        limiter: { text: "3 enqueued", cls: "is-active", delay: 640 },
        workers: { text: "2 / 2 running", cls: "is-active", delay: 640 },
        queue: { text: "3 / 3 waiting", cls: "is-warn", delay: 640 },
        enqueue: { p: 1, from: { p: 0 }, dur: 280 },
        queuePkt: { follow: "enqueue", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300, cls: "is-warn" },
      },
    },
    {
      title: { vi: "Từ chối sớm job thứ sáu", en: "Reject the sixth job early" }, kind: "answer",
      body: { vi: "Job sáu gặp cả worker lẫn queue đầy. Chính sách phải trả lỗi rõ cho bên gửi.", en: "The sixth job finds both workers and queue full. The policy reports rejection to the caller." },
      lines: [8], watch: { state: "1 rejected" }, verdict: "ac", fit: "all",
      scene: {
        caller: { text: "job 6 rejected", cls: "is-bad", delay: 640 },
        limiter: { text: "reject: full", cls: "is-bad", delay: 640 },
        workers: { text: "2 / 2 running", cls: "is-active", delay: 640 },
        queue: { text: "3 / 3 full", cls: "is-warn", delay: 640 },
        reject: { p: 1, from: { p: 0 }, dur: 280, cls: "v-gt" },
        rejectPkt: { follow: "reject", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300, cls: "is-bad" },
      },
    },
    {
      title: { vi: "Quan sát khi có chỗ trống", en: "Observe a free slot" }, kind: "recap",
      body: { vi: "Hoàn tất một job và lập tức nhận job chờ. Kết quả còn 2 chạy và 2 chờ.", en: "Complete a job and take one from the queue immediately. Two run and two remain waiting." },
      lines: [10], watch: { state: "2 run / 2 wait" }, verdict: "ac", fit: "all",
      scene: {
        caller: { text: "batch submitted", cls: "is-active", delay: 640 },
        limiter: { text: "promote next", cls: "is-active", delay: 640 },
        workers: { text: "2 / 2 running", cls: "is-good", delay: 640 },
        queue: { text: "2 / 3 waiting", cls: "is-active", delay: 640 },
        promote: { p: 1, from: { p: 0 }, dur: 280 },
        promotePkt: { follow: "promote", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300, cls: "is-good" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("caller", { shape: shapes.browser({ w: 180, title: "CALLER", label: "6 jobs" }), x: -2.8, y: 0, shadow: true });
  scene.add("limiter", { shape: shapes.entity({ icon: "balancer", title: "LIMITER", label: "run → queue → reject", w: 246 }), x: 2.8, y: 0, shadow: true });
  scene.add("workers", { shape: shapes.entity({ icon: "cpu", title: "WORKERS", label: "0 / 2 running", w: 192 }), x: 2.8, y: 6.8, shadow: true });
  scene.add("queue", { shape: shapes.queue({ w: 176, title: "WAITING", label: "0 / 3 waiting", slots: 3 }), x: -2.8, y: 6.8, shadow: true });
  scene.add("jobsPkt", { shape: shapes.packet({ text: "jobs", icon: "doc" }), x: -2.8, y: 0, o: 0, at: 0.5 });
  scene.add("workerPkt", { shape: shapes.packet({ text: "2 jobs", icon: "cpu" }), x: 2.8, y: 0, o: 0, at: 0.5 });
  scene.add("queuePkt", { shape: shapes.packet({ text: "3 jobs", icon: "queue" }), x: 2.8, y: 0, o: 0, at: 0.5 });
  scene.add("rejectPkt", { shape: shapes.packet({ text: "reject", icon: "x" }), x: 2.8, y: 0, o: 0, at: 0.5 });
  scene.add("promotePkt", { shape: shapes.packet({ text: "job 3", icon: "queue" }), x: -2.8, y: 6.8, o: 0, at: 0.5 });
  scene.link("incoming", { from: "caller", to: "limiter", anchor: "center", arrow: true, bend: 0.12 });
  scene.link("dispatch", { from: "limiter", to: "workers", anchor: "center", arrow: true, bend: 0.12 });
  scene.link("enqueue", { from: "limiter", to: "queue", anchor: "center", arrow: true, bend: -0.18 });
  scene.link("reject", { from: "limiter", to: "caller", anchor: "center", arrow: true, bend: -0.12 });
  scene.link("promote", { from: "queue", to: "workers", anchor: "center", arrow: true, bend: 0.12 });
}
