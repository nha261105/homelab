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
  legend: [
    { cls: "acc", label: { vi: "đang xét", en: "in focus" } },
    { cls: "ac", label: { vi: "được phép", en: "allowed" } },
    { cls: "tle", label: { vi: "không có quyền", en: "no privilege" } },
    { cls: "dim", label: { vi: "đã thu hồi", en: "revoked" } },
  ],
  entrance: ["app", "role", "orders", "notes", "oldKey"],
  steps: [
    {
      title: { vi: "Tách quyền khỏi thông tin đăng nhập", en: "Separate permissions from login" }, kind: "problem",
      body: { vi: "Dùng role NOLOGIN trong DB lab mới. Hai bảng có mức truy cập khác nhau.", en: "Use a NOLOGIN role in a fresh lab database. The two tables have different access requirements." },
      lines: [1], watch: { state: "App role" }, verdict: "run", fit: "all",
      scene: {
        app: { text: "old cred" },
        role: { cls: "is-active" },
        orders: { sub: "needs read" },
        notes: { sub: "private" },
        login: { p: 1, from: { p: 0 }, delay: 280, dur: 380 },
        oldLink: { p: 1, from: { p: 0 }, delay: 480, dur: 380 },
      },
    },
    {
      title: { vi: "Cấp đúng quyền đọc", en: "Grant narrowly scoped reads" }, kind: "concept",
      body: { vi: "Cấp USAGE cho schema và SELECT chỉ cho orders. App đọc bảng cần thiết.", en: "Grant schema USAGE and SELECT on orders only. The app can read the table it needs." },
      lines: [3], watch: { state: "GRANT orders" }, verdict: "run", fit: "all",
      scene: {
        app: { cls: "is-active", text: "old cred" },
        role: { cls: "is-active" },
        usage: { o: 1, from: { o: 0, s: 0.7 }, delay: 120, dur: 340, ease: "back" },
        orders: { cls: "is-good", sub: "GRANT SELECT", delay: 640 },
        notes: { sub: "no grant", o: 0.55 },
        login: { p: 1 },
        oldLink: { p: 1 },
        toOrders: { p: 1, from: { p: 0 }, delay: 280, dur: 380, cls: "v-eq" },
        pkSelect: { follow: "toOrders", at: 0.4, from: { at: 0.14, o: 0 }, o: 1, delay: 560, dur: 420 },
      },
    },
    {
      title: { vi: "Kiểm tra bảng ngoài phạm vi", en: "Verify the out-of-scope table" }, kind: "step",
      body: { vi: "has_table_privilege trả true cho orders và false cho internal_notes.", en: "has_table_privilege returns true for orders and false for internal_notes." },
      lines: [5], watch: { state: "No notes" }, verdict: "run", fit: "all",
      scene: {
        app: { text: "old cred" },
        role: { cls: "is-active" },
        usage: { o: 1 },
        orders: { cls: "is-good", sub: "SELECT: true", delay: 520 },
        notes: { cls: "is-warn", sub: "SELECT: false", delay: 800, fx: "shake" },
        login: { p: 1 },
        oldLink: { p: 1 },
        toOrders: { p: 1, cls: "v-eq" },
        toNotes: { p: 1, from: { p: 0 }, delay: 280, dur: 380, cls: "v-lt" },
        pkTrue: { follow: "toOrders", at: 0.4, from: { at: 0.14, o: 0 }, o: 1, delay: 200, dur: 420 },
        pkFalse: { follow: "toNotes", at: 0.4, from: { at: 0.14, o: 0 }, cls: "is-warn", o: 1, delay: 560, dur: 420 },
      },
    },
    {
      title: { vi: "Đổi credential theo thứ tự", en: "Rotate credentials in order" }, kind: "answer",
      body: { vi: "Tạo credential mới với đúng role, chuyển App, xác nhận App hoạt động, rồi thu hồi credential cũ. Lệnh SQL minh họa quyền chứ không ghi mật khẩu.", en: "Create new credentials with the same role, switch the app, confirm it works, then revoke the old credentials. The SQL demonstrates grants without storing a password." },
      lines: [8], watch: { state: "Rotate" }, verdict: "ac", fit: "all",
      scene: {
        app: { cls: "is-good", text: "new cred", delay: 420 },
        role: { cls: "is-active" },
        usage: { o: 1 },
        orders: { cls: "is-good", sub: "SELECT: true" },
        notes: { sub: "SELECT: false", o: 0.55 },
        oldKey: { cls: "is-out", o: 0.5, delay: 900 },
        newKey: { cls: "is-good", o: 1, from: { z: 1.2, o: 0 }, dur: 380, ease: "drop", land: true },
        newLink: { p: 1, from: { p: 0 }, delay: 260, dur: 340, cls: "v-eq" },
        login: { p: 1 },
        toOrders: { p: 1, cls: "v-eq" },
        pkSelect: { follow: "toOrders", at: 0.4, from: { at: 0.14, o: 0 }, o: 1, delay: 560, dur: 420 },
      },
    },
    {
      title: { vi: "Xác nhận quyền sau đổi", en: "Verify privileges after change" }, kind: "recap",
      body: { vi: "Chạy với quyền tạo role trong DB lab, rồi lặp lại query kiểm tra sau REVOKE hoặc sau khi chuyển sang role mới.", en: "Run with role-creation privileges in the lab, then repeat the privilege check after REVOKE or after switching roles." },
      lines: [9], watch: { state: "Revoke" }, verdict: "ac", fit: "all",
      scene: {
        app: { text: "new cred" },
        role: { cls: "is-active" },
        usage: { o: 1 },
        orders: { cls: "is-warn", sub: "SELECT: false", delay: 520, fx: "shake" },
        notes: { sub: "SELECT: false", o: 0.55 },
        oldKey: { cls: "is-out", o: 0.5 },
        newKey: { o: 1 },
        newLink: { p: 1, cls: "v-eq" },
        login: { p: 1 },
        toOrders: { p: 1, cls: "v-lt" },
        pkRevoke: { follow: "toOrders", at: 0.4, from: { at: 0.14, o: 0 }, cls: "is-warn", o: 1, delay: 120, dur: 420 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("app", { shape: shapes.server({ title: "APP", label: "old cred" }), x: -4.6, y: 0, shadow: true });
  scene.add("role", { shape: shapes.entity({ icon: "users", title: "ROLE · NOLOGIN", label: "swe_reader" }), x: 0, y: 0, shadow: true });
  scene.add("usage", { shape: shapes.pill({ text: "USAGE: schema" }), x: 0, y: -3.2, o: 0 });
  scene.add("orders", { shape: shapes.entity({ icon: "table", title: "TABLE", label: "orders", sub: "needs read", w: 192 }), x: 4.6, y: -2.75, shadow: true });
  scene.add("notes", { shape: shapes.entity({ icon: "table", title: "TABLE", label: "internal_notes", sub: "private", w: 192 }), x: 4.6, y: 2.75, shadow: true });
  scene.add("oldKey", { shape: shapes.tile({ icon: "key", label: "old cred" }), x: -1.6, y: 5, shadow: true });
  scene.add("newKey", { shape: shapes.tile({ icon: "key", label: "new cred" }), x: 1.6, y: 5, o: 0, shadow: true });
  scene.link("login", { from: "app", to: "role", anchor: "center", arrow: true, bend: 0 });
  scene.link("oldLink", { from: "oldKey", to: "role", anchor: "center", arrow: true, bend: 0 });
  scene.link("newLink", { from: "newKey", to: "role", anchor: "center", arrow: true, bend: 0 });
  scene.link("toOrders", { from: "role", to: "orders", anchor: "center", arrow: true, bend: 0 });
  scene.link("toNotes", { from: "role", to: "notes", anchor: "center", arrow: true, bend: 0 });
  scene.add("pkSelect", { shape: shapes.packet({ text: "SELECT" }), o: 0, follow: "toOrders", at: 0.4 });
  scene.add("pkTrue", { shape: shapes.packet({ text: "true" }), o: 0, follow: "toOrders", at: 0.4 });
  scene.add("pkFalse", { shape: shapes.packet({ text: "false" }), o: 0, follow: "toNotes", at: 0.4 });
  scene.add("pkRevoke", { shape: shapes.packet({ text: "REVOKE" }), o: 0, follow: "toOrders", at: 0.4 });
}
