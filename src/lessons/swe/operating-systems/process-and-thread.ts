import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe",
  topic: "operating-systems",
  slug: "process-and-thread",
  title: { vi: "Process, Thread và Memory", en: "Processes, threads, and memory" },
  added: "2026-11-28",
  summary: {
    vi: "Theo dõi một biến khi Thread dùng chung bộ nhớ và khi Process con có bản riêng.",
    en: "Follow one variable as threads share memory and a child process gets its own copy.",
  },
  level: "basic", minutes: 7, time: "Node.js", memory: "Worker Threads",
  goal: { vi: "So sánh cách hai Thread và hai Process nhìn thấy cùng một biến.", en: "Compare what two threads and two processes see when they access one variable." },
  codeLang: "TypeScript",
  code: [
    "import { Worker } from 'node:worker_threads';",
    "import { spawn } from 'node:child_process';",
    "import { once } from 'node:events';",
    "const shared: Int32Array&lt;SharedArrayBuffer&gt; = new Int32Array(new SharedArrayBuffer(4));",
    "",
    "async function main() {",
    "  for (const name of ['A', 'B']) {",
    "    const worker = new Worker(",
    "      'Atomics.add(new Int32Array(require(\"node:worker_threads\").workerData), 0, 1)',",
    "      { eval: true, workerData: shared.buffer });",
    "    await once(worker, 'exit');",
    "    console.log(name, shared[0]);",
    "  }",
    "  const childCode = 'console.log(\"child:\", Number(process.argv[1]) + 1)';",
    "  const args = ['-e', childCode, String(shared[0])];",
    "  const child = spawn(process.execPath, args, { stdio: 'inherit' });",
    "  const [status] = await once(child, 'exit');",
    "  if (status !== 0) throw new Error('Child process failed');",
    "  console.log('parent:', shared[0]);",
    "}",
    "main();",
  ],
  watch: [
    { key: "parent", label: { vi: "Process cha", en: "Parent process" } },
    { key: "child", label: { vi: "Process con", en: "Child process" } },
  ],
  practice: [
    { src: "Node.js", name: "Worker threads", lv: "★☆☆", url: "https://nodejs.org/api/worker_threads.html" },
    { src: "Node.js", name: "Child process", lv: "★★☆", url: "https://nodejs.org/api/child_process.html" },
    { src: "UW–Madison", name: "Operating Systems: Three Easy Pieces", lv: "★☆☆", url: "https://pages.cs.wisc.edu/~remzi/OSTEP/" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Một biến, hai luồng", en: "One variable, two threads" }, kind: "problem",
      body: {
        vi: "Service cần đếm số đơn đã xử lý. Ta sẽ quan sát giá trị mà hai Worker Thread và một Process con nhìn thấy khi mỗi bên tăng Counter.",
        en: "A service needs to count processed orders. Observe what two worker threads and a child process can see as each increments the counter.",
      },
      lines: [1, 2, 4], watch: { parent: 0 }, verdict: "run", fit: "all",
      scene: {
        parent: { text: "orders = 0" },
        child: { text: "child: 2" },
      },
    },
    {
      title: { vi: "Thread A ghi 1", en: "Thread A writes 1" }, kind: "step",
      body: {
        vi: "Worker A nhận <code>SharedArrayBuffer</code> và tăng Counter bằng <code>Atomics.add</code>. Sau khi A kết thúc, Process cha đọc được 1.",
        en: "Worker A receives the <code>SharedArrayBuffer</code> and increments the counter with <code>Atomics.add</code>. The parent reads 1 after A exits.",
      },
      lines: [7, 8, 9, 10, 11, 12], watch: { parent: 1 }, verdict: "run", fit: "all",
      scene: {
        parent: { text: "orders = 1", cls: "is-active" },
        child: { text: "child: 2" },
        a: { cls: "is-active" },
        aAccess: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
      },
    },
    {
      title: { vi: "Thread B ghi 2", en: "Thread B writes 2" }, kind: "step",
      body: {
        vi: "Worker B nhận cùng Buffer. B tăng giá trị từ 1 lên 2, và Process cha đọc lại chính ô nhớ đó.",
        en: "Worker B receives the same buffer. B increments the value from 1 to 2, and the parent reads the same memory slot.",
      },
      lines: [7, 9, 10, 12], watch: { parent: 2 }, verdict: "run", fit: "all",
      scene: {
        parent: { text: "orders = 2", cls: "is-active" },
        child: { text: "child: 2" },
        b: { cls: "is-active" },
        bAccess: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
      },
    },
    {
      title: { vi: "Chạy Process con", en: "Start a child process" }, kind: "step",
      body: {
        vi: "<code>spawn</code> khởi động một Process Node.js riêng. Process cha truyền giá trị 2 qua tham số dòng lệnh, nên phía con nhận một giá trị để tính tiếp.",
        en: "<code>spawn</code> starts a separate Node.js process. The parent passes 2 as a command-line argument, giving the child a value to work with.",
      },
      lines: [14, 15, 16], watch: { parent: 2, child: 2 }, verdict: "run", fit: "all",
      scene: {
        parent: { text: "orders = 2" },
        pid: { o: 1, cls: "is-active" },
        child: { o: 1, text: "child: 2" },
        copy: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
      },
    },
    {
      title: { vi: "Hai giá trị khác nhau", en: "Two different values" }, kind: "answer",
      body: {
        vi: "Terminal in <code>child: 3</code>, rồi <code>parent: 2</code>. Phép tăng của Process con không thay đổi Counter của Process cha.",
        en: "The terminal prints <code>child: 3</code> and then <code>parent: 2</code>. The child's increment leaves the parent's counter at 2.",
      },
      lines: [14, 17, 19], watch: { parent: 2, child: 3 }, verdict: "ac", fit: "all",
      scene: {
        parent: { text: "orders = 2", cls: "is-good" },
        child: { o: 1, text: "child: 3", cls: "is-good" },
      },
    },
    {
      title: { vi: "Chọn ranh giới bộ nhớ", en: "Choose the memory boundary" }, kind: "recap",
      body: {
        vi: "Worker Thread trong cùng Process có thể chia sẻ bộ nhớ khi được cấp <code>SharedArrayBuffer</code>. Process riêng trao đổi dữ liệu qua một giao diện rõ ràng như tham số, pipe hoặc IPC.",
        en: "Worker threads in one process can share memory when given a <code>SharedArrayBuffer</code>. Separate processes exchange data over an explicit interface such as arguments, pipes, or IPC.",
      },
      lines: [4, 10, 15, 16], watch: { parent: 2, child: 3 }, verdict: "ac", fit: "all",
      scene: {
        parent: { text: "orders = 2" },
        child: { o: 1, text: "child: 3" },
        aAccess: { p: 1, from: { p: 0 }, dur: 520, cls: "v-eq" },
        bAccess: { p: 1, from: { p: 0 }, dur: 520, cls: "v-eq" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("a", { shape: shapes.block({ label: "Thread A", w: 98, h: 42 }), x: -1.6, y: 0, shadow: true });
  scene.add("b", { shape: shapes.block({ label: "Thread B", w: 98, h: 42 }), x: 1.6, y: 0, shadow: true });
  scene.add("parent", { shape: shapes.block({ label: "orders = 0", w: 124, h: 42 }), x: 0, y: 2.7, shadow: true });
  scene.add("child", { shape: shapes.block({ label: "child: 2", w: 112, h: 42 }), x: 2.15, y: 5, o: 0, shadow: true });
  scene.add("pid", { shape: shapes.block({ label: "spawn", w: 100, h: 42 }), x: 0, y: 5, o: 0, shadow: true });
  scene.link("aAccess", { from: "a", to: "parent", anchor: "center", arrow: true, bend: 0 });
  scene.link("bAccess", { from: "b", to: "parent", anchor: "center", arrow: true, bend: 0 });
  scene.link("copy", { from: "pid", to: "child", anchor: "center", arrow: true, bend: 0 });
}
