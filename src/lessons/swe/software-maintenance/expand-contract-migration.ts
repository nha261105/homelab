import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "software-maintenance", slug: "expand-contract-migration",
  title: { vi: "Expand–Contract Migration", en: "Expand–contract migrations" },
  added: "2026-11-29",
  summary: { vi: "App cũ đọc status. Ta chuyển sang state với khoảng thời gian hai phiên bản cùng chạy.", en: "The old app reads status. Move to state while both versions can coexist." },
  level: "medium", minutes: 8, time: "Compatibility", memory: "Schema Migration",
  goal: { vi: "Đối chiếu <code>Backfill</code>.", en: "Verify <code>Backfill</code>." },
  codeLang: "SQL",
  code: [
    "CREATE TEMP TABLE orders(id int PRIMARY KEY,status text NOT NULL);",
    "INSERT INTO orders VALUES (42,'pending'),(43,'paid');",
    "ALTER TABLE orders ADD COLUMN state text;",
    "UPDATE orders SET status='paid',state='paid' WHERE id=42;",
    "UPDATE orders SET state=status WHERE state IS NULL;",
    "SELECT count(*) AS missing FROM orders WHERE state IS NULL;",
    "SELECT id,state FROM orders ORDER BY id;",
    "ALTER TABLE orders DROP COLUMN status;",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "PostgreSQL", name: "Modifying Tables", lv: "★☆☆", url: "https://www.postgresql.org/docs/current/ddl-alter.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Giữ app cũ hoạt động", en: "Keep the old app working" }, kind: "problem",
      body: { vi: "App cũ đọc status. Ta chuyển sang state với khoảng thời gian hai phiên bản cùng chạy.", en: "The old app reads status. Move to state while both versions can coexist." },
      lines: [1, 2], watch: { state: "status" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Thêm cột mới trước", en: "Add the new column first" }, kind: "concept",
      body: { vi: "State nullable để app cũ vẫn ghi được đơn.", en: "Nullable state lets the old app keep writing orders." },
      lines: [3], watch: { state: "Expand" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Chuẩn bị các đường ghi", en: "Prepare all writer paths" }, kind: "step",
      body: { vi: "Bản mới ghi cả hai cột. Chờ mọi writer nâng cấp, hoặc dùng trigger tương thích trước Backfill.", en: "New writers fill both columns. Wait for all writers to upgrade, or add a compatibility trigger before the backfill." },
      lines: [4], watch: { state: "Dual write" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Điền dữ liệu còn thiếu", en: "Fill missing values" }, kind: "answer",
      body: { vi: "Chỉ điền state đang NULL. Kiểm tra missing bằng 0 trước khi đổi Reader.", en: "Fill only missing state values. Verify that missing is 0 before switching readers." },
      lines: [5, 6], watch: { state: "Backfill" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Xóa cột sau khi xác nhận", en: "Drop the column after verification" }, kind: "recap",
      body: { vi: "Chạy từng câu trên DB lab. Chỉ DROP sau khi mọi Reader và Writer ngừng dùng status.", en: "Run the statements in a lab database. Drop status after every reader and writer has stopped using it." },
      lines: [7, 8], watch: { state: "Contract" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "status", w: 76, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Expand", w: 76, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Dual write", w: 116, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Backfill", w: 96, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Contract", w: 96, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
