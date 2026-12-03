import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "distributed-workflows", slug: "transactional-outbox",
  title: { vi: "Transactional Outbox cho đơn và sự kiện", en: "Transactional outbox" },
  added: "2026-11-29",
  summary: { vi: "Lưu đơn và dòng Outbox trong một transaction. Publisher không thấy bản ghi chưa commit.", en: "Store the order and outbox row in one transaction. A publisher cannot see uncommitted rows." },
  level: "hard", minutes: 8, time: "Distributed Systems", memory: "Atomic Write",
  goal: { vi: "Đối chiếu <code>Inbox count 1</code>.", en: "Verify <code>Inbox count 1</code>." },
  codeLang: "SQL",
  code: [
    "CREATE TEMP TABLE orders(id int PRIMARY KEY);",
    "CREATE TEMP TABLE outbox(id int PRIMARY KEY,order_id int REFERENCES orders(id),sent bool DEFAULT false);",
    "CREATE TEMP TABLE consumer_inbox(id int PRIMARY KEY);",
    "BEGIN;",
    "INSERT INTO orders VALUES (42);",
    "INSERT INTO outbox(id,order_id) VALUES (7,42);",
    "COMMIT;",
    "SELECT id,order_id FROM outbox WHERE NOT sent;",
    "INSERT INTO consumer_inbox VALUES (7) ON CONFLICT DO NOTHING;",
    "INSERT INTO consumer_inbox VALUES (7) ON CONFLICT DO NOTHING;",
    "UPDATE outbox SET sent=true WHERE id=7;",
    "SELECT count(*) FROM consumer_inbox;",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "AWS", name: "Transactional outbox pattern", lv: "★☆☆", url: "https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Gom hai lần ghi DB", en: "Group both database writes" }, kind: "problem",
      body: { vi: "Lưu đơn và dòng Outbox trong một transaction. Publisher không thấy bản ghi chưa commit.", en: "Store the order and outbox row in one transaction. A publisher cannot see uncommitted rows." },
      lines: [1, 2, 4, 5], watch: { state: "Order 42" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Commit cả đơn và sự kiện", en: "Commit the order and event" }, kind: "concept",
      body: { vi: "Commit tạo đơn 42 và event 7 cùng lúc. Nếu rollback thì không có bản ghi nào.", en: "Commit makes order 42 and event 7 visible together. A rollback leaves neither row." },
      lines: [4, 5, 6, 7], watch: { state: "Outbox event 7" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Xét lỗi giữa gửi và đánh dấu", en: "Consider failure before marking sent" }, kind: "step",
      body: { vi: "Publisher gửi event rồi mới đánh dấu sent. Nếu dừng ở giữa, event 7 có thể được gửi lại.", en: "The publisher sends before marking sent. A crash between them can cause event 7 to be delivered again." },
      lines: [8, 11], watch: { state: "Send then mark" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Consumer nhận trùng an toàn", en: "Deduplicate consuming an event" }, kind: "answer",
      body: { vi: "Hai INSERT cùng ID cho một dòng Inbox. Ở Consumer thật, ghi Inbox và tác dụng DB trong cùng transaction.", en: "Two inserts with the same ID leave one inbox row. In a real consumer, commit the inbox and database effect together." },
      lines: [3, 9, 10, 12], watch: { state: "Inbox count 1" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Thử hai thời điểm dừng", en: "Test both crash points" }, kind: "recap",
      body: { vi: "Bỏ qua UPDATE để mô phỏng dừng trước khi đánh dấu. Sau khi chạy lại Consumer, kiểm tra count vẫn là 1.", en: "Skip UPDATE to model a crash before marking sent. Run the consumer insert again and verify the count stays at one." },
      lines: [8, 10, 11, 12], watch: { state: "Replay check" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Order 42", w: 96, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Outbox event 7", w: 156, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Send then mark", w: 156, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Inbox count 1", w: 146, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Replay check", w: 136, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
