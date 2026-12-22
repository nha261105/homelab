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
        a: { cls: "is-active" },
        b: { cls: "is-active" },
        mem: { text: "orders = 0" },
        parent: { text: "orders = 0" },
        arg: { text: "—", o: 0 },
        child: { text: "orders = 2", o: 0 },
        aWrite: { p: 1, from: { p: 0 }, dur: 280 },
        bWrite: { p: 1, from: { p: 0 }, dur: 280 },
        memParent: { p: 1, from: { p: 0 }, dur: 280 },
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
        a: { cls: "is-active" },
        b: { o: 0.55 },
        mem: { text: "orders = 1", cls: "is-active" },
        parent: { text: "orders = 1", cls: "is-active" },
        arg: { text: "—", o: 0 },
        child: { text: "orders = 2", o: 0 },
        aWrite: { p: 1, from: { p: 0 }, dur: 280 },
        memParent: { p: 1, from: { p: 0 }, delay: 280, dur: 280, cls: "v-eq" },
        aValue: { follow: "aWrite", at: 0.7, from: { at: 0.12, o: 0 }, o: 1, dur: 360 },
        parentValue: { text: "1", follow: "memParent", at: 0.7, from: { at: 0.12, o: 0 }, o: 1, delay: 280, dur: 360 },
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
        a: { o: 0.55 },
        b: { cls: "is-active" },
        mem: { text: "orders = 2", cls: "is-active" },
        parent: { text: "orders = 2", cls: "is-active" },
        arg: { text: "—", o: 0 },
        child: { text: "orders = 2", o: 0 },
        bWrite: { p: 1, from: { p: 0 }, dur: 280 },
        memParent: { p: 1, from: { p: 0 }, delay: 280, dur: 280, cls: "v-eq" },
        bValue: { follow: "bWrite", at: 0.7, from: { at: 0.12, o: 0 }, o: 1, dur: 360 },
        parentValue: { text: "2", follow: "memParent", at: 0.7, from: { at: 0.12, o: 0 }, o: 1, delay: 280, dur: 360 },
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
        a: { o: 0.55 },
        b: { o: 0.55 },
        mem: { text: "orders = 2" },
        parent: { text: "orders = 2", cls: "is-active" },
        arg: { text: "argv = 2", o: 1, cls: "is-active" },
        child: { text: "orders = 2", o: 1, cls: "is-active" },
        spawn: { p: 1, from: { p: 0 }, dur: 280 },
        copy: { p: 1, from: { p: 0 }, delay: 480, dur: 280, cls: "v-eq" },
        spawnValue: { follow: "spawn", at: 0.72, from: { at: 0.12, o: 0 }, o: 1, dur: 360 },
        copyValue: { follow: "copy", at: 0.72, from: { at: 0.12, o: 0 }, o: 1, delay: 480, dur: 360 },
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
        a: { o: 0.55 },
        b: { o: 0.55 },
        mem: { text: "orders = 2" },
        parent: { text: "orders = 2", cls: "is-good" },
        arg: { text: "argv = 2", o: 1 },
        child: { text: "orders = 3", o: 1, cls: "is-good" },
        spawn: { p: 1 },
        copy: { p: 1 },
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
        a: { cls: "is-active" },
        b: { cls: "is-active" },
        mem: { text: "orders = 2", cls: "is-good" },
        parent: { text: "orders = 2", cls: "is-good" },
        arg: { text: "argv = 2", o: 1 },
        child: { text: "orders = 3", o: 1, cls: "is-good" },
        aWrite: { p: 1, from: { p: 0 }, dur: 280 },
        bWrite: { p: 1, from: { p: 0 }, dur: 280 },
        memParent: { p: 1, from: { p: 0 }, dur: 280, cls: "v-eq" },
        spawn: { p: 1, from: { p: 0 }, dur: 280 },
        copy: { p: 1, from: { p: 0 }, dur: 280, cls: "v-eq" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("a", { shape: shapes.entity({ icon: "cpu", title: "THREAD", label: "Worker A", sub: "same process", w: 150 }), x: -4.5, y: 0, shadow: true });
  scene.add("mem", { shape: shapes.entity({ icon: "layers", title: "MEMORY", label: "orders = 0", sub: "SharedArrayBuffer", w: 150 }), x: 0, y: 0, shadow: true });
  scene.add("b", { shape: shapes.entity({ icon: "cpu", title: "THREAD", label: "Worker B", sub: "same process", w: 150 }), x: 4.5, y: 0, shadow: true });
  scene.add("parent", { shape: shapes.entity({ icon: "server", title: "PROCESS", label: "orders = 0", sub: "parent memory", w: 150 }), x: -4.5, y: 5.8, shadow: true });
  scene.add("arg", { shape: shapes.doc({ title: "ARGV", label: "—", sub: "spawn argument", w: 142 }), x: 0, y: 5.8, o: 0, shadow: true });
  scene.add("child", { shape: shapes.entity({ icon: "server", title: "PROCESS", label: "orders = 2", sub: "private memory", w: 150 }), x: 4.5, y: 5.8, o: 0, shadow: true });
  scene.add("aValue", { shape: shapes.packet({ text: "1" }), x: -4.5, y: 0, o: 0, at: 0.5 });
  scene.add("bValue", { shape: shapes.packet({ text: "2" }), x: 4.5, y: 0, o: 0, at: 0.5 });
  scene.add("parentValue", { shape: shapes.packet({ text: "2" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("spawnValue", { shape: shapes.packet({ text: "2" }), x: -4.5, y: 5.8, o: 0, at: 0.5 });
  scene.add("copyValue", { shape: shapes.packet({ text: "2" }), x: 0, y: 5.8, o: 0, at: 0.5 });
  scene.link("aWrite", { from: "a", to: "mem", anchor: "center", arrow: true, bend: 0.12 });
  scene.link("bWrite", { from: "b", to: "mem", anchor: "center", arrow: true, bend: -0.12 });
  scene.link("memParent", { from: "mem", to: "parent", anchor: "center", arrow: true, bend: 0.12 });
  scene.link("spawn", { from: "parent", to: "arg", anchor: "center", arrow: true, bend: 0 });
  scene.link("copy", { from: "arg", to: "child", anchor: "center", arrow: true, bend: 0 });
}
