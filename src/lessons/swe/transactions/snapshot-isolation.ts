import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "transactions", slug: "snapshot-isolation",
  title: { vi: "Isolation Level: mỗi lần đọc thấy gì?", en: "What does each read see?" },
  added: "2026-11-29",
  summary: { vi: "Dùng DB lab riêng và mở hai session A, B. Tồn kho ban đầu là 5.", en: "Use a dedicated lab database and open sessions A and B. Initial stock is 5." },
  level: "medium", minutes: 8, time: "PostgreSQL", memory: "Two psql sessions",
  goal: { vi: "Đối chiếu <code>A still 5</code>.", en: "Verify <code>A still 5</code>." },
  codeLang: "SQL",
  code: [
    "CREATE TABLE stock(qty int);",
    "INSERT INTO stock VALUES (5);",
    "-- A",
    "BEGIN ISOLATION LEVEL REPEATABLE READ;",
    "SELECT qty FROM stock;",
    "-- B (autocommit)",
    "UPDATE stock SET qty=4;",
    "-- A",
    "SELECT qty FROM stock;",
    "COMMIT;",
    "SELECT qty FROM stock;",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "PostgreSQL", name: "Transaction Isolation", lv: "★☆☆", url: "https://www.postgresql.org/docs/current/transaction-iso.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Chuẩn bị hai session", en: "Set up two sessions" }, kind: "problem",
      body: { vi: "Dùng DB lab riêng và mở hai session A, B. Tồn kho ban đầu là 5.", en: "Use a dedicated lab database and open sessions A and B. Initial stock is 5." },
      lines: [1, 2], watch: { state: "qty 5" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Chốt Snapshot lần đầu", en: "Establish the snapshot" }, kind: "concept",
      body: { vi: "A bắt đầu REPEATABLE READ, SELECT đầu thấy 5 và thiết lập Snapshot.", en: "A starts REPEATABLE READ. Its first SELECT sees 5 and establishes the snapshot." },
      lines: [3, 4, 5], watch: { state: "A reads 5" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Commit ở session B", en: "Commit in session B" }, kind: "step",
      body: { vi: "B UPDATE ở autocommit. Trạng thái đã commit chuyển sang 4.", en: "B updates in autocommit. The committed stock changes to 4." },
      lines: [6, 7], watch: { state: "B writes 4" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đọc lại bằng Snapshot cũ", en: "Read the same snapshot" }, kind: "answer",
      body: { vi: "SELECT tiếp theo của A vẫn thấy 5. Sau COMMIT, lượt đọc mới thấy 4.", en: "A's next SELECT still sees 5. After COMMIT, a fresh read sees 4." },
      lines: [8, 9, 10, 11], watch: { state: "A still 5" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1 },
        edge13: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Kiểm tra Isolation khác", en: "Compare the other level" }, kind: "recap",
      body: { vi: "Đặt qty về 5 rồi lặp lại với READ COMMITTED. Khi B commit, SELECT thứ hai của A thấy 4.", en: "Reset qty to 5 and repeat with READ COMMITTED. Once B commits, A's second SELECT sees 4." },
      lines: [4, 9], watch: { state: "Read Committed" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        edge01: { p: 1 },
        edge02: { p: 1 },
        edge13: { p: 1 },
        edge24: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "qty 5", w: 66, h: 38 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "A reads 5", w: 106, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "B writes 4", w: 116, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "A still 5", w: 106, h: 38 }), x: -1.58, y: 5.1, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Read Committed", w: 156, h: 38 }), x: 1.58, y: 5.1, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
