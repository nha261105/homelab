import type { Lesson } from "../../../lib/types";

const draw = { p: 1, from: { p: 0 }, delay: 280, dur: 380 };
const send = (link: string, text: string, cls: string) => ({ follow: link, text, cls, at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 440, dur: 420 });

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
  legend: [
    { cls: "acc", label: { vi: "đang đổi / ghi", en: "changing / writing" } },
    { cls: "wa", label: { vi: "chưa có state", en: "state missing" } },
    { cls: "ac", label: { vi: "an toàn", en: "safe" } },
    { cls: "dim", label: { vi: "ngừng dùng", en: "retired" } },
  ],
  entrance: ["oldApp", "db", "newApp", "r42", "r43"],
  steps: [
    {
      title: { vi: "Giữ app cũ hoạt động", en: "Keep the old app working" }, kind: "problem",
      body: { vi: "App cũ đọc status. Ta chuyển sang state với khoảng thời gian hai phiên bản cùng chạy.", en: "The old app reads status. Move to state while both versions can coexist." },
      lines: [1, 2], watch: { state: "status" }, verdict: "run", fit: "all",
      scene: {
        oldApp: { cls: "is-active", text: "status" },
        newApp: { o: 0.5, text: "state" },
        db: { text: "status" },
        r42: { text: "pending" },
        r43: { text: "paid" },
        missing: { o: 0, text: "missing: —" },
        oldW: { ...draw },
        has42: { p: 1 },
        has43: { p: 1 },
        pOld: send("oldW", "status", "is-active"),
      },
    },
    {
      title: { vi: "Thêm cột mới trước", en: "Add the new column first" }, kind: "concept",
      body: { vi: "State nullable để app cũ vẫn ghi được đơn.", en: "Nullable state lets the old app keep writing orders." },
      lines: [3], watch: { state: "Expand" }, verdict: "run", fit: "all",
      scene: {
        oldApp: { cls: "is-good", text: "status", delay: 800 },
        newApp: { o: 0.5, text: "state" },
        db: { cls: "is-active", text: "status, state", fx: "squash" },
        r42: { cls: "is-warn", text: "pending | NULL", delay: 280 },
        r43: { cls: "is-warn", text: "paid | NULL", delay: 280 },
        missing: { cls: "v-lt", text: "missing: 2", from: { o: 0 }, o: 1, delay: 640 },
        oldW: { ...draw, cls: "v-eq" },
        has42: { p: 1 },
        has43: { p: 1 },
        pOld: send("oldW", "status", "is-good"),
      },
    },
    {
      title: { vi: "Chuẩn bị các đường ghi", en: "Prepare all writer paths" }, kind: "step",
      body: { vi: "Bản mới ghi cả hai cột. Chờ mọi writer nâng cấp, hoặc dùng trigger tương thích trước Backfill.", en: "New writers fill both columns. Wait for all writers to upgrade, or add a compatibility trigger before the backfill." },
      lines: [4], watch: { state: "Dual write" }, verdict: "run", fit: "all",
      scene: {
        oldApp: { cls: "is-warn", o: 0.55, text: "status only" },
        newApp: { cls: "is-active", text: "status+state" },
        db: { text: "status, state" },
        r42: { cls: "is-good", text: "paid | paid", delay: 780, fx: { type: "hop", delay: 780 } },
        r43: { cls: "is-warn", text: "paid | NULL" },
        missing: { cls: "v-lt", text: "missing: 1", delay: 780 },
        newW: { ...draw },
        has42: { ...draw, delay: 640, cls: "v-eq" },
        has43: { p: 1 },
        pNew: send("newW", "paid", "is-active"),
      },
    },
    {
      title: { vi: "Điền dữ liệu còn thiếu", en: "Fill missing values" }, kind: "answer",
      body: { vi: "Chỉ điền state đang NULL. Kiểm tra missing bằng 0 trước khi đổi Reader.", en: "Fill only missing state values. Verify that missing is 0 before switching readers." },
      lines: [5, 6], watch: { state: "Backfill" }, verdict: "ac", fit: "all",
      scene: {
        oldApp: { o: 0.55, text: "upgraded" },
        newApp: { cls: "is-good", text: "status+state" },
        db: { cls: "is-active", text: "status, state" },
        r42: { text: "paid | paid" },
        r43: { cls: "is-good", text: "paid | paid", delay: 640, fx: { type: "squash", delay: 640 } },
        missing: { cls: "v-eq", text: "missing: 0", delay: 900, fx: { type: "hop", delay: 900 } },
        has42: { p: 1 },
        has43: { ...draw, cls: "v-eq" },
      },
    },
    {
      title: { vi: "Xóa cột sau khi xác nhận", en: "Drop the column after verification" }, kind: "recap",
      body: { vi: "Chạy từng câu trên DB lab. Chỉ DROP sau khi mọi Reader và Writer ngừng dùng status.", en: "Run the statements in a lab database. Drop status after every reader and writer has stopped using it." },
      lines: [7, 8], watch: { state: "Contract" }, verdict: "ac", fit: "all",
      scene: {
        oldApp: { cls: "is-out", o: 0.5, text: "status ✗" },
        newApp: { cls: "is-good", text: "state" },
        db: { cls: "is-good", text: "state", delay: 280, fx: { type: "squash", delay: 280 } },
        r42: { text: "paid", delay: 280 },
        r43: { text: "paid", delay: 280 },
        missing: { cls: "v-eq", text: "missing: 0" },
        newW: { ...draw, cls: "v-eq" },
        has42: { p: 1 },
        has43: { p: 1 },
        pNew: send("newW", "state", "is-good"),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("oldApp", { shape: shapes.server({ title: "OLD APP", label: "status", w: 170 }), x: -4.55, y: 0, shadow: true });
  scene.add("db", { shape: shapes.db({ title: "ORDERS", label: "status" }), x: 0, y: 0, shadow: true });
  scene.add("newApp", { shape: shapes.server({ title: "NEW APP", label: "state", w: 170 }), x: 4.55, y: 0, shadow: true });
  scene.add("r42", { shape: shapes.doc({ title: "id 42", label: "pending", w: 150 }), x: -2, y: 5.5, shadow: true });
  scene.add("r43", { shape: shapes.doc({ title: "id 43", label: "paid", w: 150 }), x: 2, y: 5.5, shadow: true });
  scene.add("missing", { shape: shapes.pill({ text: "missing: —" }), x: 0, y: -3.6, o: 0 });
  scene.add("pOld", { shape: shapes.packet({ text: "status" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("pNew", { shape: shapes.packet({ text: "state" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.link("oldW", { from: "oldApp", to: "db", anchor: "center", arrow: true, bend: 0 });
  scene.link("newW", { from: "newApp", to: "db", anchor: "center", arrow: true, bend: 0 });
  scene.link("has42", { from: "db", to: "r42", anchor: "center", arrow: true, bend: 0 });
  scene.link("has43", { from: "db", to: "r43", anchor: "center", arrow: true, bend: 0 });
}
