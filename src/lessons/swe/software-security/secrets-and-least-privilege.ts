import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "software-security", slug: "secrets-and-least-privilege",
  title: { vi: "Secrets và Least Privilege", en: "Secrets and least privilege" },
  added: "2026-11-29",
  summary: { vi: "Dùng role NOLOGIN trong DB lab mới. Hai bảng có mức truy cập khác nhau.", en: "Use a NOLOGIN role in a fresh lab database. The two tables have different access requirements." },
  level: "medium", minutes: 8, time: "Security", memory: "Database Roles",
  goal: { vi: "Đối chiếu <code>Rotate</code>.", en: "Verify <code>Rotate</code>." },
  codeLang: "SQL",
  code: [
    "CREATE SCHEMA swe_permissions_demo;",
    "CREATE TABLE swe_permissions_demo.orders(id int);",
    "CREATE TABLE swe_permissions_demo.internal_notes(body text);",
    "CREATE ROLE swe_reader NOLOGIN;",
    "GRANT USAGE ON SCHEMA swe_permissions_demo TO swe_reader;",
    "GRANT SELECT ON swe_permissions_demo.orders TO swe_reader;",
    "SELECT has_table_privilege('swe_reader','swe_permissions_demo.orders','SELECT'),",
    "       has_table_privilege('swe_reader','swe_permissions_demo.internal_notes','SELECT');",
    "REVOKE SELECT ON swe_permissions_demo.orders FROM swe_reader;",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "OWASP", name: "Secrets Management Cheat Sheet", lv: "★☆☆", url: "https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Tách quyền khỏi thông tin đăng nhập", en: "Separate permissions from login" }, kind: "problem",
      body: { vi: "Dùng role NOLOGIN trong DB lab mới. Hai bảng có mức truy cập khác nhau.", en: "Use a NOLOGIN role in a fresh lab database. The two tables have different access requirements." },
      lines: [1], watch: { state: "App role" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Cấp đúng quyền đọc", en: "Grant narrowly scoped reads" }, kind: "concept",
      body: { vi: "Cấp USAGE cho schema và SELECT chỉ cho orders. App đọc bảng cần thiết.", en: "Grant schema USAGE and SELECT on orders only. The app can read the table it needs." },
      lines: [3], watch: { state: "GRANT orders" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Kiểm tra bảng ngoài phạm vi", en: "Verify the out-of-scope table" }, kind: "step",
      body: { vi: "has_table_privilege trả true cho orders và false cho internal_notes.", en: "has_table_privilege returns true for orders and false for internal_notes." },
      lines: [5], watch: { state: "No notes" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đổi credential theo thứ tự", en: "Rotate credentials in order" }, kind: "answer",
      body: { vi: "Tạo credential mới với đúng role, chuyển App, xác nhận App hoạt động, rồi thu hồi credential cũ. Lệnh SQL minh họa quyền chứ không ghi mật khẩu.", en: "Create new credentials with the same role, switch the app, confirm it works, then revoke the old credentials. The SQL demonstrates grants without storing a password." },
      lines: [8], watch: { state: "Rotate" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge02: { p: 1 },
        edge13: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Xác nhận quyền sau đổi", en: "Verify privileges after change" }, kind: "recap",
      body: { vi: "Chạy với quyền tạo role trong DB lab, rồi lặp lại query kiểm tra sau REVOKE hoặc sau khi chuyển sang role mới.", en: "Run with role-creation privileges in the lab, then repeat the privilege check after REVOKE or after switching roles." },
      lines: [9], watch: { state: "Revoke" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "App role", w: 96, h: 38 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "GRANT orders", w: 136, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "No notes", w: 96, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Rotate", w: 76, h: 38 }), x: -1.58, y: 5.1, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Revoke", w: 76, h: 38 }), x: 1.58, y: 5.1, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
