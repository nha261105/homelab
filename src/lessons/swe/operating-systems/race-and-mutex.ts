import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe",
  topic: "operating-systems",
  slug: "race-and-mutex",
  title: { vi: "Race Condition và Mutex", en: "Race conditions and mutexes" },
  added: "2026-11-28",
  summary: {
    vi: "Xem hai lượt tăng Counter mất một kết quả khi các bước đọc và ghi xen kẽ.",
    en: "See how two counter increments lose an update when their reads and writes interleave.",
  },
  level: "basic", minutes: 7, time: "Node.js", memory: "Worker Threads",
  goal: { vi: "Tăng Counter từ 0 lên 2 bằng hai tác vụ.", en: "Increment a counter from 0 to 2 with two tasks." },
  codeLang: "TypeScript",
  code: [
    "import { once } from \"node:events\";",
    "import { Worker, isMainThread, workerData } from \"node:worker_threads\";",
    "const count = 0, ready = 1, mutex = 2; // indices in shared memory",
    "",
    "async function run(locked: boolean) {",
    "  const buffer = new SharedArrayBuffer(3 * Int32Array.BYTES_PER_ELEMENT);",
    "  const workers = Array.from({length: 2}, () =&gt;",
    "    new Worker(new URL(import.meta.url), {workerData: {buffer, locked}}));",
    "  await Promise.all(workers.map(worker =&gt; once(worker, \"exit\")));",
    "  return Atomics.load(new Int32Array(buffer), count);",
    "}",
    "",
    "if (isMainThread) {",
    "  console.log(\"interleaved:\", await run(false));",
    "  console.log(\"locked:\", await run(true));",
    "} else {",
    "  const {buffer, locked} = workerData as {buffer: SharedArrayBuffer; locked: boolean};",
    "  const shared = new Int32Array(buffer);",
    "  if (locked) {",
    "    while (Atomics.compareExchange(shared, mutex, 0, 1) !== 0)",
    "      Atomics.wait(shared, mutex, 1);",
    "    Atomics.store(shared, count, Atomics.load(shared, count) + 1);",
    "    Atomics.store(shared, mutex, 0);",
    "    Atomics.notify(shared, mutex, 1);",
    "  } else {",
    "    const snapshot = Atomics.load(shared, count);",
    "    Atomics.add(shared, ready, 1);",
    "    Atomics.notify(shared, ready);",
    "    while (Atomics.load(shared, ready) &lt; 2) Atomics.wait(shared, ready, 1);",
    "    Atomics.store(shared, count, snapshot + 1);",
    "  }",
    "}",
  ],
  watch: [
    { key: "count", label: { vi: "Counter", en: "Counter" } },
    { key: "a", label: { vi: "Bản đọc A", en: "A's read" } },
    { key: "b", label: { vi: "Bản đọc B", en: "B's read" } },
  ],
  practice: [
    { src: "Node.js", name: "Worker threads", lv: "★☆☆", url: "https://nodejs.org/api/worker_threads.html" },
    { src: "UW–Madison", name: "Operating Systems: Three Easy Pieces", lv: "★☆☆", url: "https://pages.cs.wisc.edu/~remzi/OSTEP/" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Cùng tăng một Counter", en: "Increment one counter" }, kind: "problem",
      body: {
        vi: "Lưu ví dụ thành <code>race.mts</code> và chạy <code>node race.mts</code> với Node.js 24. Hai Worker cùng đọc, cộng 1 và ghi lại Counter. Kết quả mong đợi là 2.",
        en: "Save the example as <code>race.mts</code> and run <code>node race.mts</code> with Node.js 24. Two workers read the counter, add 1, and write it back. The expected result is 2.",
      },
      lines: [3, 6, 7, 8], watch: { count: 0 }, verdict: "run", fit: "all",
      scene: {
        a: { text: "idle" },
        b: { text: "idle" },
        count: { text: "count = 0", sub: "ready = 0" },
        lock: { text: "unlocked", sub: "one holder" },
        readA: { p: 1, from: { p: 0 }, dur: 280 },
        readB: { p: 1, from: { p: 0 }, dur: 280 },
        writeA: { p: 1, from: { p: 0 }, dur: 280 },
        writeB: { p: 1, from: { p: 0 }, dur: 280 },
      },
    },
    {
      title: { vi: "Hai lượt cùng đọc 0", en: "Both reads see zero" }, kind: "step",
      body: {
        vi: "Trong nhánh không khóa, mỗi Worker tăng <code>ready</code> sau khi đọc. Cả hai chờ <code>ready</code> đạt 2 mới ghi. Vì vậy cả A và B giữ <code>snapshot = 0</code>.",
        en: "In the unlocked branch, each worker increments <code>ready</code> after its read. Both wait for <code>ready</code> to reach 2 before writing. A and B both hold <code>snapshot = 0</code>.",
      },
      lines: [26, 27, 28, 29], watch: { count: 0, a: 0, b: 0 }, verdict: "run", fit: "all",
      scene: {
        a: { text: "read = 0", cls: "is-active" },
        b: { text: "read = 0", cls: "is-active" },
        count: { text: "count = 0", sub: "ready = 2", cls: "is-active" },
        lock: { text: "unlocked", sub: "one holder" },
        readA: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
        readB: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
        readAPkt: { follow: "readA", at: 0.7, from: { at: 0.12, o: 0 }, o: 1, dur: 360 },
        readBPkt: { follow: "readB", at: 0.7, from: { at: 0.12, o: 0 }, o: 1, dur: 360 },
      },
    },
    {
      title: { vi: "Ghi đè lượt tăng", en: "Overwrite an increment" }, kind: "step",
      body: {
        vi: "Mỗi Worker ghi <code>snapshot + 1</code>, nên cả hai đều ghi 1. Dòng <code>interleaved: 1</code> cho thấy một lượt cập nhật đã bị ghi đè.",
        en: "Each worker writes <code>snapshot + 1</code>, so both write 1. The line <code>interleaved: 1</code> shows that an update was overwritten.",
      },
      lines: [14, 26, 29, 30], watch: { count: 1, a: 0, b: 0 }, verdict: "run", fit: "all",
      scene: {
        a: { text: "write = 1", cls: "is-active" },
        b: { text: "write = 1", cls: "is-active" },
        count: { text: "count = 1", sub: "ready = 2", cls: "is-bad" },
        lock: { text: "unlocked", sub: "one holder" },
        writeA: { p: 1, from: { p: 0 }, delay: 280, dur: 280, cls: "v-eq" },
        writeB: { p: 1, from: { p: 0 }, delay: 640, dur: 280, cls: "v-eq" },
        writeAPkt: { follow: "writeA", at: 0.72, from: { at: 0.12, o: 0 }, o: 1, delay: 280, dur: 320 },
        writeBOnePkt: { follow: "writeB", at: 0.72, from: { at: 0.12, o: 0 }, o: 1, delay: 640, dur: 320 },
      },
    },
    {
      title: { vi: "Khóa cả lượt tăng", en: "Lock the whole increment" }, kind: "step",
      body: {
        vi: "<code>Atomics.compareExchange</code> giành khóa bằng cách đổi <code>mutex</code> từ 0 sang 1. Worker giữ khóa đọc, cộng và ghi trước khi mở khóa.",
        en: "<code>Atomics.compareExchange</code> acquires the lock by changing <code>mutex</code> from 0 to 1. The holder reads, adds, and writes before releasing the lock.",
      },
      lines: [20, 21, 22, 23, 24], watch: { count: 1, a: 0 }, verdict: "run", fit: "all",
      scene: {
        a: { text: "holding", cls: "is-active" },
        b: { text: "waiting", cls: "is-warn" },
        count: { text: "count = 1", sub: "locked run", cls: "is-active" },
        lock: { text: "locked by A", sub: "one holder", cls: "is-active" },
        acquireA: { p: 1, from: { p: 0 }, dur: 280 },
        acquireB: { p: 1, from: { p: 0 }, dur: 280 },
        readA: { p: 1, from: { p: 0 }, delay: 280, dur: 280 },
        writeA: { p: 1, from: { p: 0 }, delay: 560, dur: 280 },
        lockAPkt: { follow: "acquireA", at: 0.7, from: { at: 0.12, o: 0 }, o: 1, dur: 360 },
        writeAPkt: { follow: "writeA", at: 0.72, from: { at: 0.12, o: 0 }, o: 1, delay: 560, dur: 360 },
      },
    },
    {
      title: { vi: "Lượt sau đọc 1", en: "The next read sees one" }, kind: "answer",
      body: {
        vi: "Worker thứ hai đọc giá trị mà Worker đầu đã ghi, rồi tăng lên 2. Sau khi cả hai kết thúc, chương trình in <code>locked: 2</code>.",
        en: "The second worker reads what the first wrote and increments it to 2. After both threads finish, the program prints <code>locked: 2</code>.",
      },
      lines: [9, 10, 15, 22], watch: { count: 2, a: 0, b: 1 }, verdict: "ac", fit: "all",
      scene: {
        a: { text: "done", cls: "is-good" },
        b: { text: "done", cls: "is-good" },
        count: { text: "count = 2", sub: "locked run", cls: "is-good" },
        lock: { text: "unlocked", sub: "one holder", cls: "is-good" },
        acquireB: { p: 1, from: { p: 0 }, dur: 280 },
        readB: { p: 1, from: { p: 0 }, delay: 280, dur: 280 },
        writeB: { p: 1, from: { p: 0 }, delay: 640, dur: 280 },
        lockBPkt: { follow: "acquireB", at: 0.7, from: { at: 0.12, o: 0 }, o: 1, dur: 360 },
        readBOnePkt: { follow: "readB", at: 0.95, from: { at: 0.12, o: 1 }, o: 0, delay: 280, dur: 320 },
        writeBPkt: { follow: "writeB", at: 0.72, from: { at: 0.12, o: 0 }, o: 1, delay: 640, dur: 320 },
      },
    },
    {
      title: { vi: "Bảo vệ cả thao tác", en: "Protect the whole operation" }, kind: "recap",
      body: {
        vi: "Khi debug Lost Update, xác định chính xác phần đọc và phần ghi của cùng một thao tác. Cả hai phải nằm trong phạm vi được cùng Mutex bảo vệ.",
        en: "To debug a lost update, locate the read and write that belong to one operation. Both must be inside the region guarded by the same mutex.",
      },
      lines: [20, 22, 23, 26, 30], watch: { count: 2 }, verdict: "ac", fit: "all",
      scene: {
        a: { text: "done", cls: "is-good" },
        b: { text: "done", cls: "is-good" },
        count: { text: "count = 2", sub: "locked run", cls: "is-good" },
        lock: { text: "unlocked", sub: "serialized access", cls: "is-good" },
        readA: { p: 1, from: { p: 0 }, dur: 280 },
        readB: { p: 1, from: { p: 0 }, dur: 280 },
        writeA: { p: 1, from: { p: 0 }, dur: 280 },
        writeB: { p: 1, from: { p: 0 }, dur: 280 },
        acquireA: { p: 1, from: { p: 0 }, dur: 280 },
        acquireB: { p: 1, from: { p: 0 }, dur: 280 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("a", { shape: shapes.entity({ icon: "cpu", title: "THREAD", label: "idle", sub: "Worker A", w: 148 }), x: -4.6, y: 0, shadow: true });
  scene.add("count", { shape: shapes.entity({ icon: "layers", title: "SHARED MEMORY", label: "count = 0", sub: "ready = 0", w: 136 }), x: 0, y: 0, shadow: true });
  scene.add("b", { shape: shapes.entity({ icon: "cpu", title: "THREAD", label: "idle", sub: "Worker B", w: 148 }), x: 4.6, y: 0, shadow: true });
  scene.add("lock", { shape: shapes.entity({ icon: "lock", title: "MUTEX", label: "unlocked", sub: "one holder", w: 156 }), x: 0, y: 5.8, shadow: true });
  scene.add("readAPkt", { shape: shapes.packet({ text: "0" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("readBPkt", { shape: shapes.packet({ text: "0" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("writeAPkt", { shape: shapes.packet({ text: "1" }), x: -4.6, y: 0, o: 0, at: 0.5 });
  scene.add("writeBOnePkt", { shape: shapes.packet({ text: "1" }), x: 4.6, y: 0, o: 0, at: 0.5 });
  scene.add("readBOnePkt", { shape: shapes.packet({ text: "1" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("lockAPkt", { shape: shapes.packet({ text: "lock" }), x: -4.6, y: 0, o: 0, at: 0.5 });
  scene.add("lockBPkt", { shape: shapes.packet({ text: "lock" }), x: 4.6, y: 0, o: 0, at: 0.5 });
  scene.add("writeBPkt", { shape: shapes.packet({ text: "2" }), x: 4.6, y: 0, o: 0, at: 0.5 });
  scene.link("readA", { from: "count", to: "a", anchor: "center", arrow: true, bend: -0.14 });
  scene.link("readB", { from: "count", to: "b", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("writeA", { from: "a", to: "count", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("writeB", { from: "b", to: "count", anchor: "center", arrow: true, bend: -0.14 });
  scene.link("acquireA", { from: "a", to: "lock", anchor: "center", arrow: true, bend: 0.1 });
  scene.link("acquireB", { from: "b", to: "lock", anchor: "center", arrow: true, bend: -0.1 });
}
