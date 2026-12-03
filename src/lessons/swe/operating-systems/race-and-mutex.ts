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
        count: { text: "count = 0" },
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
        count: { text: "count = 0" },
        a: { cls: "is-active" },
        b: { cls: "is-active" },
        readA: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
        readB: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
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
        count: { text: "count = 1", cls: "is-bad" },
        writeA: { p: 1, from: { p: 0 }, dur: 520, cls: "v-gt" },
        writeB: { p: 1, from: { p: 0 }, dur: 520, cls: "v-gt" },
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
        count: { text: "count = 1", cls: "is-active" },
        lock: { o: 1, cls: "is-active" },
        a: { cls: "is-active" },
        b: { cls: "is-out" },
        writeA: { p: 1, from: { p: 0 }, dur: 520, cls: "" },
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
        count: { text: "count = 2", cls: "is-good" },
        lock: { o: 1, cls: "is-good" },
        writeB: { p: 1, from: { p: 0 }, dur: 520, cls: "v-eq" },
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
        count: { text: "count = 2", cls: "is-good" },
        lock: { o: 1 },
        writeA: { p: 1, from: { p: 0 }, dur: 520, cls: "v-eq" },
        writeB: { p: 1, from: { p: 0 }, dur: 520, cls: "v-eq" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("a", { shape: shapes.block({ label: "A", w: 78, h: 42 }), x: -1.7, y: 0, shadow: true });
  scene.add("b", { shape: shapes.block({ label: "B", w: 78, h: 42 }), x: 1.7, y: 0, shadow: true });
  scene.add("count", { shape: shapes.block({ label: "count = 0", w: 122, h: 42 }), x: 0, y: 2.9, shadow: true });
  scene.add("lock", { shape: shapes.block({ label: "Mutex", w: 106, h: 42 }), x: 0, y: 5.4, o: 0, shadow: true });
  scene.link("readA", { from: "count", to: "a", anchor: "center", arrow: true, bend: 0.2 });
  scene.link("readB", { from: "count", to: "b", anchor: "center", arrow: true, bend: -0.2 });
  scene.link("writeA", { from: "a", to: "count", anchor: "center", arrow: true, bend: 0.2 });
  scene.link("writeB", { from: "b", to: "count", anchor: "center", arrow: true, bend: -0.2 });
}
