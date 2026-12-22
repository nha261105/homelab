import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "resilience", slug: "backup-and-restore",
  title: { vi: "Backup, Restore và Disaster Recovery", en: "Backup, restore, and disaster recovery" },
  added: "2026-11-29",
  summary: { vi: "Backup lúc 12:00 có đơn 42. Dùng hai DB lab riêng để thử khôi phục.", en: "The 12:00 backup contains order 42. Use two separate lab databases for the restore drill." },
  level: "hard", minutes: 8, time: "Reliability", memory: "PostgreSQL Backup",
  goal: { vi: "Đối chiếu <code>Restore 42</code>.", en: "Verify <code>Restore 42</code>." },
  codeLang: "Shell",
  code: [
    "# SOURCE_DSN and RESTORE_DSN point to two separate lab databases.",
    "psql \"$SOURCE_DSN\" -v ON_ERROR_STOP=1 -c 'CREATE TABLE orders(id int PRIMARY KEY); INSERT INTO orders VALUES (42)'",
    "pg_dump --format=custom --no-owner --file=orders.dump \"$SOURCE_DSN\"",
    "psql \"$SOURCE_DSN\" -c 'INSERT INTO orders VALUES (43)'",
    "# RESTORE_DSN points to a fresh empty database.",
    "start=$(date +%s)",
    "pg_restore --exit-on-error --no-owner -d \"$RESTORE_DSN\" orders.dump",
    "psql \"$RESTORE_DSN\" -v ON_ERROR_STOP=1 -c 'TABLE orders'",
    "printf 'Seconds including verification: %s",
    "' \"$(($(date +%s)-start))\"",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "PostgreSQL", name: "Backup and Restore", lv: "★☆☆", url: "https://www.postgresql.org/docs/current/backup.html" },
    { src: "AWS", name: "Plan for Disaster Recovery (DR)", lv: "★☆☆", url: "https://docs.aws.amazon.com/wellarchitected/latest/framework/rel13.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Chụp dữ liệu đã commit", en: "Capture a committed snapshot" }, kind: "problem",
      body: { vi: "Backup lúc 12:00 có đơn 42. Dùng hai DB lab riêng để thử khôi phục.", en: "The 12:00 backup contains order 42. Use two separate lab databases for the restore drill." },
      lines: [1, 2, 3], watch: { state: "12:00 backup" }, verdict: "run", fit: "all",
      scene: {
        source: { text: "orders: 42", cls: "is-active", delay: 640 },
        dump: { text: "orders: 42", cls: "is-active", delay: 640 },
        restore: { text: "empty", cls: "is-active", delay: 640 },
        writer: { text: "idle", cls: "is-active", delay: 640 },
        verifier: { text: "idle", cls: "is-active", delay: 640 },
        record: { text: "no drill", cls: "is-active", delay: 640 },
        backup: { p: 1, from: { p: 0 }, dur: 280 },
        backupPkt: { follow: "backup", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300 },
      },
    },
    {
      title: { vi: "Ghi sau mốc backup", en: "Write after the backup" }, kind: "concept",
      body: { vi: "Đơn 43 được ghi sau khi pg_dump kết thúc. Bản dump không chứa đơn này.", en: "Order 43 is written after pg_dump finishes. The dump does not contain it." },
      lines: [4], watch: { state: "New order 43" }, verdict: "run", fit: "all",
      scene: {
        source: { text: "orders: 42, 43", cls: "is-active", delay: 640 },
        dump: { text: "orders: 42 only", cls: "is-warn", delay: 640 },
        restore: { text: "empty", cls: "is-active", delay: 640 },
        writer: { text: "INSERT 43", cls: "is-active", delay: 640 },
        verifier: { text: "idle", cls: "is-active", delay: 640 },
        record: { text: "dump excludes 43", cls: "is-warn", delay: 640 },
        write: { p: 1, from: { p: 0 }, dur: 280 },
        writePkt: { follow: "write", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300 },
      },
    },
    {
      title: { vi: "Xác định khoảng dữ liệu mất", en: "Identify the data-loss window" }, kind: "step",
      body: { vi: "Trong timeline, nguồn không dùng được lúc 12:03. Khôi phục từ 12:00 lùi ba phút dữ liệu.", en: "In the timeline the source fails at 12:03. Restoring from 12:00 rolls back three minutes of data." },
      lines: [3, 4], watch: { state: "12:03 loss" }, verdict: "run", fit: "all",
      scene: {
        source: { text: "unavailable", cls: "is-bad", delay: 640 },
        dump: { text: "orders: 42", cls: "is-active", delay: 640 },
        restore: { text: "empty", cls: "is-active", delay: 640 },
        writer: { text: "stopped", cls: "is-out", delay: 640 },
        verifier: { text: "idle", cls: "is-active", delay: 640 },
        record: { text: "3 min data gap", cls: "is-warn", delay: 640 },
      },
    },
    {
      title: { vi: "Restore và xác minh", en: "Restore and verify" }, kind: "answer",
      body: { vi: "Restore vào DB trống rồi đọc lại bảng. Chỉ 42 xuất hiện và thời gian chạy gồm bước xác minh.", en: "Restore into an empty database and query the table. Only 42 appears, and the measured time includes verification." },
      lines: [5, 6, 7, 8], watch: { state: "Restore 42" }, verdict: "ac", fit: "all",
      scene: {
        source: { text: "unavailable", cls: "is-bad", delay: 640 },
        dump: { text: "orders: 42", cls: "is-active", delay: 640 },
        restore: { text: "orders: 42", cls: "is-good", delay: 640 },
        writer: { text: "stopped", cls: "is-out", delay: 640 },
        verifier: { text: "TABLE orders", cls: "is-active", delay: 640 },
        record: { text: "verified: 42", cls: "is-good", delay: 640 },
        restoreData: { p: 1, from: { p: 0 }, dur: 280 },
        verify: { p: 1, from: { p: 0 }, delay: 380, dur: 280 },
        rows: { p: 1, from: { p: 0 }, delay: 760, dur: 280 },
        restorePkt: { follow: "restoreData", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 300 },
        verifyPkt: { follow: "verify", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, delay: 380, dur: 300 },
        rowsPkt: { follow: "rows", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 760, dur: 300, cls: "is-good" },
      },
    },
    {
      title: { vi: "So với mục tiêu phục hồi", en: "Compare with recovery objectives" }, kind: "recap",
      body: { vi: "RPO là mức mất dữ liệu cho phép, RTO là thời gian phục hồi cho phép. Ghi kết quả drill và so hai mục tiêu.", en: "RPO is the tolerated data loss and RTO the tolerated restoration time. Record the drill results and compare both targets." },
      lines: [6, 8, 9], watch: { state: "RPO / RTO" }, verdict: "ac", fit: "all",
      scene: {
        source: { text: "unavailable", cls: "is-bad", delay: 640 },
        dump: { text: "orders: 42", cls: "is-active", delay: 640 },
        restore: { text: "orders: 42", cls: "is-good", delay: 640 },
        writer: { text: "stopped", cls: "is-out", delay: 640 },
        verifier: { text: "done", cls: "is-good", delay: 640 },
        record: { text: "RPO 3 min · RTO", cls: "is-active", delay: 640 },
        restoreData: { p: 1 },
        verify: { p: 1 },
        rows: { p: 1 },
        result: { p: 1, from: { p: 0 }, delay: 280, dur: 280 },
        resultPkt: { follow: "result", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 280, dur: 300 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("source", { shape: shapes.db({ w: 136, title: "SOURCE DB", label: "orders: 42" }), x: -4.25, y: 0, shadow: true });
  scene.add("dump", { shape: shapes.doc({ w: 166, title: "PG_DUMP", label: "orders: 42" }), x: 0, y: 0, shadow: true });
  scene.add("restore", { shape: shapes.db({ w: 136, title: "RESTORE DB", label: "empty" }), x: 4.5, y: 0, shadow: true });
  scene.add("writer", { shape: shapes.entity({ icon: "terminal", title: "PSQL", label: "idle", w: 148 }), x: -4.25, y: 6.8, shadow: true });
  scene.add("record", { shape: shapes.doc({ w: 166, title: "DRILL LOG", label: "no drill" }), x: 0, y: 6.8, shadow: true });
  scene.add("verifier", { shape: shapes.entity({ icon: "terminal", title: "PSQL", label: "idle", w: 164 }), x: 4.5, y: 6.8, shadow: true });
  scene.add("backupPkt", { shape: shapes.packet({ text: "42", icon: "db" }), x: -4.25, y: 0, o: 0, at: 0.5 });
  scene.add("writePkt", { shape: shapes.packet({ text: "43", icon: "db" }), x: -4.25, y: 6.8, o: 0, at: 0.5 });
  scene.add("restorePkt", { shape: shapes.packet({ text: "42", icon: "db" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("verifyPkt", { shape: shapes.packet({ text: "TABLE" }), x: 4.5, y: 6.8, o: 0, at: 0.5 });
  scene.add("rowsPkt", { shape: shapes.packet({ text: "42", icon: "db" }), x: 4.5, y: 0, o: 0, at: 0.5 });
  scene.add("resultPkt", { shape: shapes.packet({ text: "log", icon: "doc" }), x: 4.5, y: 6.8, o: 0, at: 0.5 });
  scene.link("backup", { from: "source", to: "dump", anchor: "center", arrow: true, bend: 0.12 });
  scene.link("write", { from: "writer", to: "source", anchor: "center", arrow: true, bend: 0.12 });
  scene.link("restoreData", { from: "dump", to: "restore", anchor: "center", arrow: true, bend: 0.12 });
  scene.link("verify", { from: "verifier", to: "restore", anchor: "center", arrow: true, bend: 0.12 });
  scene.link("rows", { from: "restore", to: "verifier", anchor: "center", arrow: true, bend: -0.12 });
  scene.link("result", { from: "verifier", to: "record", anchor: "center", arrow: true, bend: 0.12 });
}
