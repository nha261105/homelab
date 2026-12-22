import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe",
  topic: "operating-systems",
  slug: "file-descriptor-and-io",
  title: { vi: "Blocking I/O và Event Loop", en: "Blocking I/O and the event loop" },
  added: "2026-11-28",
  summary: {
    vi: "Chạy cùng một thao tác I/O theo hai chế độ và quan sát thứ tự callback.",
    en: "Run one I/O operation in two modes and compare callback order.",
  },
  level: "basic", minutes: 7, time: "Node.js", memory: "Event Loop",
  goal: { vi: "Theo dõi Timer đến hạn ở 20 ms trong hai cách thực hiện I/O.", en: "Track a timer due at 20 ms under two ways of performing I/O." },
  codeLang: "TypeScript",
  code: [
    "import { read, readSync } from 'node:fs';",
    "const mode = process.argv[2];",
    "const buffer = Buffer.alloc(4);",
    "const started = performance.now();",
    "const log = (label: string) =&gt; console.log(label, Math.round(performance.now() - started), 'ms');",
    "",
    "setTimeout(() =&gt; log('timer'), 20);",
    "if (mode === 'sync') {",
    "  readSync(0, buffer);",
    "  log('io');",
    "} else {",
    "  read(0, buffer, error =&gt; {",
    "    if (error) throw error;",
    "    log('io');",
    "  });",
    "}",
  ],
  watch: [
    { key: "time", label: { vi: "Thời điểm (ms)", en: "Time (ms)" } },
    { key: "due", label: { vi: "Timer đến hạn (ms)", en: "Timer due (ms)" } },
    { key: "waited", label: { vi: "Timer chờ thêm (ms)", en: "Extra timer wait (ms)" } },
  ],
  practice: [
    { src: "Node.js", name: "The Node.js Event Loop", lv: "★☆☆", url: "https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick" },
    { src: "Node.js", name: "File system", lv: "★★☆", url: "https://nodejs.org/api/fs.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Hai việc đến hạn", en: "Two events are due" }, kind: "problem",
      body: {
        vi: "Lưu code thành <code>io.mts</code> rồi chạy <code>(sleep 0.2; printf done) | node io.mts sync</code>. Đổi <code>sync</code> thành <code>async</code> để thử lần hai. Timer đến hạn sau 20 ms.",
        en: "Save the code as <code>io.mts</code> and run <code>(sleep 0.2; printf done) | node io.mts sync</code>. Replace <code>sync</code> with <code>async</code> for the second run. The timer is due after 20 ms.",
      },
      lines: [2, 3, 4, 7], watch: { time: 0, due: 20 }, verdict: "run", fit: "all",
      scene: {
        process: { text: "read(0)", cls: "is-active" },
        kernel: { text: "idle" },
        pipeToFd: { p: 1, from: { p: 0 }, dur: 280 },
        fdRequest: { p: 1, from: { p: 0 }, dur: 280 },
        fdKernel: { p: 1, from: { p: 0 }, dur: 280 },
        submit: { p: 1, from: { p: 0 }, dur: 280 },
        timerFire: { p: 1, from: { p: 0 }, dur: 280 },
      },
    },
    {
      title: { vi: "Loop chờ I/O", en: "The loop waits for I/O" }, kind: "step",
      body: {
        vi: "<code>readSync</code> giữ Event Loop trong lúc chờ dữ liệu từ pipe. File Descriptor <code>0</code> là stdin, nơi pipe đưa dữ liệu vào. Timer đến hạn trong khoảng chờ và callback chưa có cơ hội chạy.",
        en: "<code>readSync</code> occupies the event loop while it waits for data from the pipe. File descriptor <code>0</code> is stdin, where the pipe supplies data. The timer becomes due during that wait and its callback has no chance to run.",
      },
      lines: [7, 8, 9], watch: { time: 20, due: 20 }, verdict: "run", fit: "all",
      scene: {
        process: { text: "readSync(0)", cls: "is-bad" },
        kernel: { text: "waiting for stdin", cls: "is-active" },
        timer: { cls: "is-warn" },
        fdRequest: { p: 1, from: { p: 0 }, dur: 280 },
        fdKernel: { p: 1, from: { p: 0 }, dur: 280 },
        submit: { p: 1, from: { p: 0 }, dur: 280 },
        syncCall: { follow: "fdRequest", at: 0.72, from: { at: 0.12, o: 0 }, o: 1, dur: 420 },
      },
    },
    {
      title: { vi: "Timer chạy muộn", en: "The timer runs late" }, kind: "step",
      body: {
        vi: "Ở chế độ <code>sync</code>, dòng <code>io</code> xuất hiện trước <code>timer</code>. Trên timeline minh họa, Timer chờ thêm 60 ms, từ mốc 20 đến 80 ms.",
        en: "In <code>sync</code> mode, <code>io</code> appears before <code>timer</code>. On the illustrative timeline the timer waits another 60 ms, from 20 to 80 ms.",
      },
      lines: [5, 7, 9, 10], watch: { time: 80, due: 20, waited: 60 }, verdict: "run", fit: "all",
      scene: {
        process: { text: "io @ 80 ms", cls: "is-active" },
        kernel: { text: "read complete", cls: "is-active" },
        timer: { cls: "is-bad" },
        pipeToFd: { p: 1, from: { p: 0 }, dur: 280 },
        fdKernel: { p: 1 },
        submit: { p: 1 },
        complete: { p: 1, from: { p: 0 }, delay: 280, dur: 280, cls: "v-gt" },
        timerFire: { p: 1, from: { p: 0 }, delay: 640, dur: 280, cls: "v-gt" },
        input: { follow: "pipeToFd", at: 0.65, from: { at: 0.12, o: 0 }, o: 1, dur: 340 },
        ioDone: { follow: "complete", at: 0.72, from: { at: 0.12, o: 0 }, o: 1, delay: 280, dur: 340 },
        lateTick: { follow: "timerFire", at: 0.72, from: { at: 0.12, o: 0 }, o: 1, delay: 640, dur: 340 },
      },
    },
    {
      title: { vi: "Giao I/O đi xử lý", en: "Hand off the I/O" }, kind: "step",
      body: {
        vi: "<code>read</code> đăng ký một lượt đọc và trả quyền điều khiển cho Event Loop. Callback của I/O chạy sau khi có kết quả.",
        en: "<code>read</code> schedules the read and returns control to the event loop. The I/O callback runs once the result is ready.",
      },
      lines: [11, 12, 13, 14], watch: { time: 0, due: 20 }, verdict: "run", fit: "all",
      scene: {
        process: { text: "read(0)", cls: "is-active" },
        kernel: { text: "async wait", cls: "is-active" },
        timer: { cls: "is-active" },
        pipeToFd: { p: 1 },
        fdRequest: { p: 1, from: { p: 0 }, dur: 280 },
        fdKernel: { p: 1 },
        submit: { p: 1, from: { p: 0 }, delay: 280, dur: 280 },
        timerFire: { p: 1 },
        asyncCall: { follow: "fdRequest", at: 0.72, from: { at: 0.12, o: 0 }, o: 1, dur: 360 },
        submitCall: { follow: "submit", at: 0.72, from: { at: 0.12, o: 0 }, o: 1, delay: 280, dur: 360 },
      },
    },
    {
      title: { vi: "Timer có cơ hội chạy", en: "The timer gets a chance to run" }, kind: "answer",
      body: {
        vi: "Ở chế độ <code>async</code>, <code>timer</code> có thể xuất hiện trước <code>io</code>. Chạy nhiều lần để so thứ tự và độ trễ quan sát được.",
        en: "In <code>async</code> mode, <code>timer</code> can appear before <code>io</code>. Run the example several times to compare the observed order and delays.",
      },
      lines: [5, 7, 12, 14], watch: { time: 20, due: 20, waited: 0 }, verdict: "ac", fit: "all",
      scene: {
        process: { text: "waiting", cls: "is-active" },
        kernel: { text: "waiting for stdin", cls: "is-active" },
        timer: { cls: "is-good", fx: { type: "hop", amp: 0.22, delay: 350 } },
        fdRequest: { p: 1 },
        fdKernel: { p: 1 },
        submit: { p: 1 },
        timerFire: { p: 1, from: { p: 0 }, dur: 280, cls: "v-eq" },
        tick: { follow: "timerFire", at: 0.72, from: { at: 0.12, o: 0 }, o: 1, dur: 360 },
      },
    },
    {
      title: { vi: "Tách thời gian chờ", en: "Separate the waiting time" }, kind: "recap",
      body: {
        vi: "Scene dùng mốc 80 ms để minh họa lúc có dữ liệu. Trong bài thực hành, thời gian đo phụ thuộc lúc Node.js bắt đầu đọc và lúc pipe nhận dữ liệu. Khi debug, hãy đọc cả timestamp lẫn thứ tự callback.",
        en: "The scene uses 80 ms to illustrate when the data arrives. In the lab, the measurement depends on when Node.js starts reading and when the pipe receives data. Read both the timestamps and the callback order.",
      },
      lines: [3, 4, 5, 7], watch: { due: 20 }, verdict: "ac", fit: "all",
      scene: {
        process: { text: "io callback", cls: "is-active" },
        kernel: { text: "data ready @ 80 ms", cls: "is-active" },
        timer: { cls: "is-good" },
        pipeToFd: { p: 1 },
        fdRequest: { p: 1 },
        fdKernel: { p: 1 },
        submit: { p: 1 },
        complete: { p: 1, from: { p: 0 }, delay: 640, dur: 280, cls: "v-eq" },
        timerFire: { p: 1, from: { p: 0 }, dur: 280, cls: "v-eq" },
        input: { follow: "pipeToFd", at: 0.72, from: { at: 0.12, o: 0 }, o: 1, delay: 640, dur: 340 },
        ioDone: { follow: "complete", at: 0.72, from: { at: 0.12, o: 0 }, o: 1, delay: 640, dur: 340 },
        tick: { follow: "timerFire", at: 0.72, from: { at: 0.12, o: 0 }, o: 1, dur: 340 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("pipe", { shape: shapes.queue({ title: "PIPE", label: "stdin", sub: "data @ 80 ms", slots: 2, w: 156 }), x: -4.4, y: 0, shadow: true });
  scene.add("fd", { shape: shapes.doc({ title: "FD TABLE", label: "0 / stdin", sub: "read end", w: 138 }), x: 0, y: 0, shadow: true });
  scene.add("process", { shape: shapes.entity({ icon: "cpu", title: "NODE.JS PROCESS", label: "read(0)", w: 172 }), x: 4.4, y: 0, shadow: true });
  scene.add("timer", { shape: shapes.tile({ icon: "clock", label: "Timer", sub: "due 20 ms" }), x: 0, y: 6.3, shadow: true });
  scene.add("kernel", { shape: shapes.entity({ icon: "server", title: "KERNEL", label: "I/O", sub: "pipe wait", w: 228 }), x: -3.8, y: 6.3, shadow: true });
  scene.add("input", { shape: shapes.packet({ text: "data" }), x: -4.4, y: 0, o: 0, at: 0.5 });
  scene.add("syncCall", { shape: shapes.packet({ text: "0" }), x: 4.4, y: 0, o: 0, at: 0.5 });
  scene.add("asyncCall", { shape: shapes.packet({ text: "0" }), x: 4.4, y: 0, o: 0, at: 0.5 });
  scene.add("submitCall", { shape: shapes.packet({ text: "read" }), x: 4.4, y: 0, o: 0, at: 0.5 });
  scene.add("ioDone", { shape: shapes.packet({ text: "done" }), x: -3.8, y: 6.3, o: 0, at: 0.5 });
  scene.add("tick", { shape: shapes.packet({ text: "tick" }), x: 0, y: 6.3, o: 0, at: 0.5 });
  scene.add("lateTick", { shape: shapes.packet({ text: "80 ms" }), x: 0, y: 6.3, o: 0, at: 0.5 });
  scene.link("pipeToFd", { from: "pipe", to: "fd", anchor: "center", arrow: true, bend: 0 });
  scene.link("fdRequest", { from: "process", to: "fd", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("fdKernel", { from: "fd", to: "kernel", anchor: "center", arrow: true, bend: 0.1 });
  scene.link("submit", { from: "process", to: "kernel", anchor: "center", arrow: true, bend: 0.12 });
  scene.link("complete", { from: "kernel", to: "process", anchor: "center", arrow: true, bend: -0.12 });
  scene.link("timerFire", { from: "timer", to: "process", anchor: "center", arrow: true, bend: 0 });
}
