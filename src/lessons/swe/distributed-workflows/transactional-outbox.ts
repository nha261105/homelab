import type { Lesson } from "../../../lib/types";

// packets: `go` crosses and vanishes, `stay` parks mid-link; `draw` draws a link
const go = (follow: string, text: string, cls = "is-active", delay = 0) => ({ follow, text, cls, delay, at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 });
const stay = (follow: string, text: string, cls = "is-active", delay = 0) => ({ follow, text, cls, delay, at: 0.55, from: { at: 0.15, o: 0 }, o: 1, dur: 360 });
const draw = (delay = 0, cls = "") => ({ p: 1, from: { p: 0 }, delay, dur: 340, cls });
// every node whose text changes, so each step states the whole picture
const state = (app: string, orders: string, outbox: string, pub: string, cons: string, inbox: string) => ({
  app: { text: app }, orders: { text: orders, sub: "committed" }, outbox: { text: outbox },
  pub: { text: pub, sub: "relay" }, cons: { text: cons }, inbox: { text: inbox, sub: inbox === "count: 1" ? "ids: 7" : "ids: —" },
});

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
  entrance: ["orders", "app", "outbox", "inbox", "cons", "pub"],
  legend: [
    { cls: "acc", label: { vi: "đang xử lý", en: "processing" } },
    { cls: "wa", label: { vi: "lỗi", en: "failure" } },
    { cls: "ac", label: { vi: "đã commit / một dòng", en: "committed / one row" } },
  ],
  steps: [
    {
      title: { vi: "Gom hai lần ghi DB", en: "Group both database writes" }, kind: "problem",
      body: { vi: "Lưu đơn và dòng Outbox trong một transaction. Publisher không thấy bản ghi chưa commit.", en: "Store the order and outbox row in one transaction. A publisher cannot see uncommitted rows." },
      lines: [1, 2, 4, 5], watch: { state: "Order 42" }, verdict: "run", fit: "all",
      scene: {
        ...state("BEGIN", "42 · pending", "7 · pending", "sees nothing", "waiting", "count: 0"),
        app: { text: "BEGIN", cls: "is-active" },
        a2o: draw(0),
        p1: go("a2o", "42"),
        orders: { text: "42 · pending", sub: "uncommitted", cls: "is-active", delay: 280 },
        a2x: draw(320),
        p2: stay("a2x", "7", "is-active", 360),
        outbox: { text: "7 · pending", cls: "is-active", delay: 640 },
        cons: { text: "waiting", o: 0.6 },
        inbox: { text: "count: 0", sub: "ids: —", o: 0.6 },
      },
    },
    {
      title: { vi: "Commit cả đơn và sự kiện", en: "Commit the order and event" }, kind: "concept",
      body: { vi: "Commit tạo đơn 42 và event 7 cùng lúc. Nếu rollback thì không có bản ghi nào.", en: "Commit makes order 42 and event 7 visible together. A rollback leaves neither row." },
      lines: [4, 5, 6, 7], watch: { state: "Outbox event 7" }, verdict: "run", fit: "all",
      scene: {
        ...state("COMMIT", "order 42", "7 · unsent", "waiting", "waiting", "count: 0"),
        app: { text: "COMMIT", cls: "is-good", delay: 340 },
        a2o: draw(0, "v-eq"),
        a2x: draw(0, "v-eq"),
        orders: { text: "order 42", sub: "committed", cls: "is-good", delay: 340, fx: { type: "hop", amp: 0.2 } },
        outbox: { text: "7 · unsent", cls: "is-good", delay: 340, fx: { type: "hop", amp: 0.2 } },
        cons: { text: "waiting", o: 0.6 },
        inbox: { text: "count: 0", sub: "ids: —", o: 0.6 },
      },
    },
    {
      title: { vi: "Xét lỗi giữa gửi và đánh dấu", en: "Consider failure before marking sent" }, kind: "step",
      body: { vi: "Publisher gửi event rồi mới đánh dấu sent. Nếu dừng ở giữa, event 7 có thể được gửi lại.", en: "The publisher sends before marking sent. A crash between them can cause event 7 to be delivered again." },
      lines: [8, 11], watch: { state: "Send then mark" }, verdict: "run", fit: "all",
      scene: {
        ...state("COMMIT", "order 42", "7 · unsent", "crash ✕", "got 7", "count: 0"),
        x2p: draw(0),
        p1: go("x2p", "7"),
        p2c: draw(300),
        p2: stay("p2c", "7", "is-active", 400),
        cons: { text: "got 7", cls: "is-active", delay: 640 },
        pub: { text: "crash ✕", sub: "not marked", cls: "is-bad", delay: 760, fx: "shake" },
        mark: { p: 0.55, from: { p: 0 }, delay: 760, dur: 300, cls: "v-lt" },
        outbox: { text: "7 · unsent", cls: "is-warn", delay: 900 },
        inbox: { text: "count: 0", sub: "ids: —", o: 0.6 },
      },
    },
    {
      title: { vi: "Consumer nhận trùng an toàn", en: "Deduplicate consuming an event" }, kind: "answer",
      body: { vi: "Hai INSERT cùng ID cho một dòng Inbox. Ở Consumer thật, ghi Inbox và tác dụng DB trong cùng transaction.", en: "Two inserts with the same ID leave one inbox row. In a real consumer, commit the inbox and database effect together." },
      lines: [3, 9, 10, 12], watch: { state: "Inbox count 1" }, verdict: "ac", fit: "all",
      scene: {
        ...state("COMMIT", "order 42", "7 · unsent", "resend", "ON CONFLICT", "count: 1"),
        outbox: { text: "7 · unsent", cls: "is-warn" },
        pub: { text: "resend", sub: "same id", cls: "is-active" },
        p2c: draw(0),
        p1: go("p2c", "7"),
        cons: { text: "ON CONFLICT", cls: "is-active", delay: 300 },
        c2i: draw(360),
        p2: stay("c2i", "7 dup", "is-warn", 420),
        inbox: { text: "count: 1", sub: "ids: 7", cls: "is-good", delay: 800, fx: { type: "hop", amp: 0.25 } },
        note: { text: "INSERT 7 × 2 → 1 row", cls: "is-active", o: 1, from: { o: 0 }, delay: 900, dur: 300 },
      },
    },
    {
      title: { vi: "Thử hai thời điểm dừng", en: "Test both crash points" }, kind: "recap",
      body: { vi: "Bỏ qua UPDATE để mô phỏng dừng trước khi đánh dấu. Sau khi chạy lại Consumer, kiểm tra count vẫn là 1.", en: "Skip UPDATE to model a crash before marking sent. Run the consumer insert again and verify the count stays at one." },
      lines: [8, 10, 11, 12], watch: { state: "Replay check" }, verdict: "ac", fit: "all",
      scene: {
        ...state("COMMIT", "order 42", "7 · unsent", "replay", "got 7 again", "count: 1"),
        note: { text: "UPDATE sent skipped", cls: "is-warn", o: 1, from: { o: 0 }, dur: 300 },
        outbox: { text: "7 · unsent", cls: "is-warn" },
        x2p: draw(0),
        p1: go("x2p", "7"),
        pub: { text: "replay", sub: "same id", cls: "is-active", delay: 280 },
        p2c: draw(300),
        p2: go("p2c", "7", "is-active", 360),
        cons: { text: "got 7 again", cls: "is-active", delay: 640 },
        c2i: draw(640, "v-eq"),
        p3: stay("c2i", "7", "is-warn", 700),
        inbox: { text: "count: 1", sub: "ids: 7", cls: "is-good", delay: 900 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("orders", { shape: shapes.db({ title: "ORDERS", label: "42 · pending", sub: "uncommitted" }), x: -4.7, y: 0, shadow: true });
  scene.add("app", { shape: shapes.server({ title: "APP", label: "BEGIN" }), x: 0, y: 0, shadow: true });
  scene.add("outbox", { shape: shapes.db({ title: "OUTBOX", label: "7 · pending" }), x: 4.7, y: 0, shadow: true });
  scene.add("inbox", { shape: shapes.db({ title: "INBOX", label: "count: 0", sub: "ids: —" }), x: -4.7, y: 7, shadow: true });
  scene.add("cons", { shape: shapes.entity({ icon: "cpu", title: "CONSUMER", label: "ON CONFLICT", w: 168 }), x: 0, y: 7, shadow: true });
  scene.add("pub", { shape: shapes.entity({ icon: "mail", title: "PUBLISHER", label: "sees nothing", sub: "relay", w: 168 }), x: 4.7, y: 7, shadow: true });
  scene.add("note", { shape: shapes.pill({ text: "UPDATE" }), x: 0, y: -3.2, o: 0 });
  for (const id of ["p1", "p2", "p3"]) scene.add(id, { shape: shapes.packet({ text: "7" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.link("a2o", { from: "app", to: "orders", anchor: "center", arrow: true, bend: 0.1 });
  scene.link("a2x", { from: "app", to: "outbox", anchor: "center", arrow: true, bend: 0.1 });
  scene.link("x2p", { from: "outbox", to: "pub", anchor: "center", arrow: true, bend: 0.3 });
  scene.link("mark", { from: "pub", to: "outbox", anchor: "center", arrow: true, bend: 0.3 });
  scene.link("p2c", { from: "pub", to: "cons", anchor: "center", arrow: true, bend: 0.1 });
  scene.link("c2i", { from: "cons", to: "inbox", anchor: "center", arrow: true, bend: 0.1 });
}
