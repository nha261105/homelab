import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "postgresql", slug: "connection-pooling",
  title: { vi: "Connection Pooling và Pool Saturation", en: "Connection pooling and pool saturation" },
  added: "2026-11-29",
  summary: { vi: "Dùng PgBouncer transaction mode, pool 2 và reserve 0. Ba Client dùng chung database và user.", en: "Use transaction mode with pool size 2 and reserve 0. All clients share the same database and user." },
  level: "medium", minutes: 8, time: "PostgreSQL", memory: "PgBouncer",
  goal: { vi: "Đối chiếu <code>Reuse</code>.", en: "Verify <code>Reuse</code>." },
  codeLang: "Shell",
  code: [
    "# PgBouncer: transaction mode, default_pool_size=2, reserve_pool_size=0",
    "psql \"$POOL_DSN\" -c 'SELECT pg_sleep(5)' &amp;",
    "psql \"$POOL_DSN\" -c 'SELECT pg_sleep(5)' &amp;",
    "psql \"$POOL_DSN\" -c 'SELECT pg_sleep(5)' &amp;",
    "sleep 1",
    "psql \"$ADMIN_DSN\" -c 'SHOW POOLS'",
    "wait",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "PgBouncer", name: "PgBouncer command-line usage", lv: "★☆☆", url: "https://www.pgbouncer.org/usage.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Đặt giới hạn pool", en: "Cap the pool size" }, kind: "problem",
      body: { vi: "Dùng PgBouncer transaction mode, pool 2 và reserve 0. Ba Client dùng chung database và user.", en: "Use transaction mode with pool size 2 and reserve 0. All clients share the same database and user." },
      lines: [1], watch: { state: "3 clients" }, verdict: "run", fit: "all",
      scene: {
        clients: { cls: "is-active" },
        pool: { text: "PgBouncer", cls: "is-active" },
        db: { text: "0/2", cls: "" },
        wait: { text: "empty", cls: "" },
        admin: { text: "cl_waiting 0", sub: "sv_active 0", cls: "" },
        c2pool: { p: 1, cls: "" }, pool2db: { p: 1, cls: "" }, pool2wait: { p: 1, cls: "" },
        db2pool: { p: 1, cls: "" }, wait2db: { p: 1, cls: "" }, admin2pool: { p: 1, cls: "" }, pool2admin: { p: 1, cls: "" },
        sql: { o: 0 }, busy: { o: 0 }, queued: { o: 0 }, free: { o: 0 }, reuse: { o: 0 }, show: { o: 0 }, stats: { o: 0 },
      },
    },
    {
      title: { vi: "Giữ hai kết nối", en: "Occupy both connections" }, kind: "concept",
      body: { vi: "Hai truy vấn đầu giữ hai server connection trong lúc pg_sleep chạy.", en: "The first two queries occupy the server connections while pg_sleep runs." },
      lines: [2, 3], watch: { state: "2 DB slots" }, verdict: "run", fit: "all",
      scene: {
        clients: { cls: "is-active" },
        pool: { text: "PgBouncer", cls: "is-active" },
        db: { text: "2/2", cls: "is-active" },
        wait: { text: "empty", cls: "" },
        admin: { text: "cl_waiting 0", sub: "sv_active 2", cls: "" },
        c2pool: { p: 1, from: { p: 0 }, dur: 280, cls: "v-eq" },
        pool2db: { p: 1, from: { p: 0 }, delay: 280, dur: 280, cls: "v-eq" },
        pool2wait: { p: 1, cls: "" }, db2pool: { p: 1, cls: "" }, wait2db: { p: 1, cls: "" },
        admin2pool: { p: 1, cls: "" }, pool2admin: { p: 1, cls: "" },
        sql: { follow: "c2pool", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, dur: 300 },
        busy: { follow: "pool2db", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, delay: 280, dur: 300 },
        queued: { o: 0 }, free: { o: 0 }, reuse: { o: 0 }, show: { o: 0 }, stats: { o: 0 },
      },
    },
    {
      title: { vi: "Đọc hàng chờ", en: "Read the waiting count" }, kind: "step",
      body: { vi: "Truy vấn còn lại chờ. Kiểm tra <code>cl_waiting</code> và <code>sv_active</code> trong SHOW POOLS.", en: "The remaining query waits. Check <code>cl_waiting</code> and <code>sv_active</code> in SHOW POOLS." },
      lines: [4, 6], watch: { state: "1 waiting" }, verdict: "run", fit: "all",
      scene: {
        clients: { cls: "is-active" },
        pool: { text: "PgBouncer", cls: "is-active" },
        db: { text: "2/2", cls: "is-active" },
        wait: { text: "Query 3", cls: "is-warn" },
        admin: { text: "cl_waiting 1", sub: "sv_active 2", cls: "is-warn" },
        c2pool: { p: 1, cls: "v-eq" }, pool2db: { p: 1, cls: "v-eq" },
        pool2wait: { p: 1, from: { p: 0 }, delay: 280, dur: 280, cls: "v-lt" },
        db2pool: { p: 1, cls: "" }, wait2db: { p: 1, cls: "" }, admin2pool: { p: 1, cls: "" }, pool2admin: { p: 1, cls: "" },
        show: { follow: "admin2pool", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 },
        stats: { follow: "pool2admin", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, delay: 380, dur: 300 },
        sql: { o: 0 }, busy: { o: 0 },
        queued: { follow: "pool2wait", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, delay: 280, dur: 300 },
        free: { o: 0 }, reuse: { o: 0 },
      },
    },
    {
      title: { vi: "Cấp kết nối đã trả", en: "Reuse a released connection" }, kind: "answer",
      body: { vi: "Khi một transaction kết thúc, kết nối có thể phục vụ Client đang chờ.", en: "A connection can serve a waiting client once its transaction finishes." },
      lines: [7], watch: { state: "Reuse" }, verdict: "ac", fit: "all",
      scene: {
        clients: { cls: "is-active" },
        pool: { text: "PgBouncer", cls: "is-active" },
        db: { text: "2/2", cls: "is-good" },
        wait: { text: "empty", cls: "is-good" },
        admin: { text: "cl_waiting 0", sub: "sv_active 2", cls: "is-good" },
        c2pool: { p: 1, cls: "" }, pool2db: { p: 1, cls: "v-eq" },
        pool2wait: { p: 1, cls: "" },
        db2pool: { p: 1, from: { p: 0 }, dur: 280, cls: "" },
        wait2db: { p: 1, from: { p: 0 }, delay: 380, dur: 280, cls: "v-eq" }, admin2pool: { p: 1, cls: "" }, pool2admin: { p: 1, cls: "" },
        sql: { o: 0 }, busy: { o: 0 }, queued: { o: 0 },
        free: { follow: "db2pool", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 },
        reuse: { follow: "wait2db", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, delay: 380, dur: 300 }, show: { o: 0 }, stats: { o: 0 },
      },
    },
    {
      title: { vi: "Tách wait khỏi query time", en: "Separate waiting from work" }, kind: "recap",
      body: { vi: "Chạy trên PgBouncer local. Nếu lấy snapshot quá sớm, chạy SHOW POOLS lại khi ba truy vấn còn chồng nhau.", en: "Run this on local PgBouncer. If you sample too early, repeat SHOW POOLS while the three queries still overlap." },
      lines: [5, 6], watch: { state: "Pool wait" }, verdict: "ac", fit: "all",
      scene: {
        clients: { cls: "is-active" },
        pool: { text: "PgBouncer", cls: "is-active" },
        db: { text: "2/2", cls: "is-active" },
        wait: { text: "Query 3", cls: "is-warn" },
        admin: { text: "cl_waiting 1", sub: "sv_active 2", cls: "is-active" },
        c2pool: { p: 1, cls: "" }, pool2db: { p: 1, cls: "" }, pool2wait: { p: 1, cls: "" },
        db2pool: { p: 1, cls: "" }, wait2db: { p: 1, cls: "" }, admin2pool: { p: 1, from: { p: 0 }, dur: 280, cls: "v-eq" },
        pool2admin: { p: 1, from: { p: 0 }, delay: 380, dur: 280, cls: "v-eq" },
        sql: { o: 0 }, busy: { o: 0 }, queued: { o: 0 }, free: { o: 0 }, reuse: { o: 0 },
        show: { follow: "admin2pool", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 },
        stats: { follow: "pool2admin", at: 0.55, from: { at: 0.12, o: 0 }, o: 1, delay: 380, dur: 300 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("clients", { shape: shapes.browser({ w: 140, label: "3 clients" }), x: -4.5, y: 0, shadow: true });
  scene.add("pool", { shape: shapes.entity({ icon: "balancer", title: "POOL", label: "PgBouncer", w: 168 }), x: 0, y: 0, shadow: true });
  scene.add("db", { shape: shapes.db({ title: "POSTGRES", label: "0/2", w: 136 }), x: 4.5, y: 0, shadow: true });
  scene.add("wait", { shape: shapes.queue({ title: "WAITING", label: "empty", slots: 1 }), x: 0, y: 6.5, shadow: true });
  scene.add("admin", { shape: shapes.browser({ w: 180, title: "SHOW POOLS", label: "cl_waiting 0", sub: "sv_active 0" }), x: -4.5, y: 6.5, shadow: true });
  scene.add("sql", { shape: shapes.packet({ text: "SQL" }), x: -4.5, y: 0, o: 0, at: 0.5 });
  scene.add("busy", { shape: shapes.packet({ text: "txn" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("queued", { shape: shapes.packet({ text: "SQL" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("free", { shape: shapes.packet({ text: "free" }), x: 4.5, y: 0, o: 0, at: 0.5 });
  scene.add("reuse", { shape: shapes.packet({ text: "SQL" }), x: 0, y: 6.5, o: 0, at: 0.5 });
  scene.add("show", { shape: shapes.packet({ text: "SHOW" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("stats", { shape: shapes.packet({ text: "stats" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.link("c2pool", { from: "clients", to: "pool", anchor: "center", arrow: true, bend: 0 });
  scene.link("pool2db", { from: "pool", to: "db", anchor: "center", arrow: true, bend: 0 });
  scene.link("pool2wait", { from: "pool", to: "wait", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("db2pool", { from: "db", to: "pool", anchor: "center", arrow: true, bend: -0.16 });
  scene.link("wait2db", { from: "wait", to: "db", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("admin2pool", { from: "admin", to: "pool", anchor: "center", arrow: true, bend: 0.14 });
  scene.link("pool2admin", { from: "pool", to: "admin", anchor: "center", arrow: true, bend: -0.14 });
}
