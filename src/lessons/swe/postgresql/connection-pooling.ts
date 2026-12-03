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
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Giữ hai kết nối", en: "Occupy both connections" }, kind: "concept",
      body: { vi: "Hai truy vấn đầu giữ hai server connection trong lúc pg_sleep chạy.", en: "The first two queries occupy the server connections while pg_sleep runs." },
      lines: [2, 3], watch: { state: "2 DB slots" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đọc hàng chờ", en: "Read the waiting count" }, kind: "step",
      body: { vi: "Truy vấn còn lại chờ. Kiểm tra <code>cl_waiting</code> và <code>sv_active</code> trong SHOW POOLS.", en: "The remaining query waits. Check <code>cl_waiting</code> and <code>sv_active</code> in SHOW POOLS." },
      lines: [4, 6], watch: { state: "1 waiting" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Cấp kết nối đã trả", en: "Reuse a released connection" }, kind: "answer",
      body: { vi: "Khi một transaction kết thúc, kết nối có thể phục vụ Client đang chờ.", en: "A connection can serve a waiting client once its transaction finishes." },
      lines: [7], watch: { state: "Reuse" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Tách wait khỏi query time", en: "Separate waiting from work" }, kind: "recap",
      body: { vi: "Chạy trên PgBouncer local. Nếu lấy snapshot quá sớm, chạy SHOW POOLS lại khi ba truy vấn còn chồng nhau.", en: "Run this on local PgBouncer. If you sample too early, repeat SHOW POOLS while the three queries still overlap." },
      lines: [5, 6], watch: { state: "Pool wait" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "3 clients", w: 106, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "2 DB slots", w: 116, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "1 waiting", w: 106, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Reuse", w: 66, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Pool wait", w: 106, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
