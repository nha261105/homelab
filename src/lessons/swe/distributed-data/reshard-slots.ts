import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "distributed-data", slug: "reshard-slots",
  title: { vi: "Resharding theo Hash Slot", en: "Resharding with hash slots" },
  added: "2026-11-29",
  summary: { vi: "Demo dùng sáu slot minh họa. Redis Cluster thật dùng 16.384 hash slot.", en: "The demo uses six illustrative slots. Redis Cluster uses 16,384 hash slots." },
  level: "hard", minutes: 8, time: "Distributed Data", memory: "Slot Ownership",
  goal: { vi: "Đối chiếu <code>2 moved</code>.", en: "Verify <code>2 moved</code>." },
  codeLang: "TypeScript",
  code: [
    "const owners=[\"A\",\"A\",\"B\",\"B\",\"C\",\"C\"];",
    "const keys: [string, number][] = [[\"item0\",0],[\"item1\",1],[\"item4\",4],[\"item5\",5]];",
    "const before=new Map(keys.map(([key,slot])=&gt;[key,owners[slot]]));",
    "owners[1]=\"D\"; owners[5]=\"D\";",
    "for(const [key,slot] of keys)",
    "  console.log(key,before.get(key),owners[slot]);",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Redis", name: "Scale with Redis Cluster", lv: "★☆☆", url: "https://redis.io/docs/latest/operate/oss_and_stack/management/scaling/" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Tách key khỏi node", en: "Separate keys from nodes" }, kind: "problem",
      body: { vi: "Demo dùng sáu slot minh họa. Redis Cluster thật dùng 16.384 hash slot.", en: "The demo uses six illustrative slots. Redis Cluster uses 16,384 hash slots." },
      lines: [1], watch: { state: "6 slots" }, verdict: "run", fit: "all",
      scene: {
        shardA: { text: "2 slots" }, shardB: { text: "2 slots" }, shardC: { text: "2 slots" }, shardD: { text: "empty", o: 0 }, client: { o: 0 },
        moveA: { p: 0 }, moveC: { p: 0 }, redirect: { p: 0 }, retry: { p: 0 },
        slot1: { o: 0 }, slot5: { o: 0 }, item1: { o: 0 }, item5: { o: 0 }, moved: { o: 0 }, retryKey: { o: 0 },
      },
    },
    {
      title: { vi: "Gán owner cho từng slot", en: "Assign a slot owner" }, kind: "concept",
      body: { vi: "Ban đầu A giữ slot 0 và 1, B giữ 2 và 3, C giữ 4 và 5. Mỗi key ánh xạ tới slot ổn định.", en: "Initially A owns 0 and 1, B owns 2 and 3, and C owns 4 and 5. Each key has a stable slot." },
      lines: [2], watch: { state: "A / B / C" }, verdict: "run", fit: "all",
      scene: {
        shardA: { text: "0, 1", cls: "is-active" }, shardB: { text: "2, 3", cls: "is-active" }, shardC: { text: "4, 5", cls: "is-active" }, shardD: { text: "empty", o: 0 }, client: { o: 0 },
        moveA: { p: 0 }, moveC: { p: 0 }, redirect: { p: 0 }, retry: { p: 0 },
        slot1: { o: 0 }, slot5: { o: 0 }, item1: { o: 0 }, item5: { o: 0 }, moved: { o: 0 }, retryKey: { o: 0 },
      },
    },
    {
      title: { vi: "Chuyển hai slot", en: "Move two slots" }, kind: "step",
      body: { vi: "Thêm D và chuyển slot 1, 5. Key thuộc slot khác giữ nguyên owner.", en: "Add D and move slots 1 and 5. Keys in other slots retain their owners." },
      lines: [4], watch: { state: "D gets 1 + 5" }, verdict: "run", fit: "all",
      scene: {
        shardA: { text: "0", cls: "is-good" }, shardB: { text: "2, 3" }, shardC: { text: "4", cls: "is-good" }, shardD: { text: "1, 5", cls: "is-active", o: 1, from: { o: 0 }, dur: 280 }, client: { o: 0 },
        moveA: { p: 1, from: { p: 0 }, dur: 280 }, moveC: { p: 1, from: { p: 0 }, dur: 280 }, redirect: { p: 0 }, retry: { p: 0 },
        slot1: { follow: "moveA", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, dur: 280 },
        slot5: { follow: "moveC", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 380, dur: 280 },
        item1: { o: 0 }, item5: { o: 0 }, moved: { o: 0 }, retryKey: { o: 0 },
      },
    },
    {
      title: { vi: "Xem chính xác key nào đi", en: "Inspect which keys move" }, kind: "answer",
      body: { vi: "item1 và item5 đổi owner; item0 và item4 giữ nguyên. Demo đối chiếu owner trước và sau.", en: "item1 and item5 change owners; item0 and item4 stay put. The model compares before and after ownership." },
      lines: [5], watch: { state: "2 moved" }, verdict: "ac", fit: "all",
      scene: {
        shardA: { text: "0", cls: "is-good" }, shardB: { text: "2, 3" }, shardC: { text: "4", cls: "is-good" }, shardD: { text: "1, 5", cls: "is-good", o: 1 },
        client: { o: 0 }, moveA: { p: 1 }, moveC: { p: 1 }, redirect: { p: 0 }, retry: { p: 0 },
        slot1: { o: 0 }, slot5: { o: 0 },
        item1: { follow: "moveA", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-good", dur: 280 },
        item5: { follow: "moveC", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-good", delay: 380, dur: 280 },
        moved: { o: 0 }, retryKey: { o: 0 },
      },
    },
    {
      title: { vi: "Tách routing khỏi việc di chuyển", en: "Separate routing from migration" }, kind: "recap",
      body: { vi: "Đổi slot chuyển trong fixture. Khi làm thật, Cluster còn có trạng thái migration và Client xử lý redirect.", en: "Change which slots move in the fixture. Real clusters also manage migration state and clients handle redirects." },
      lines: [6], watch: { state: "Stable hashing" }, verdict: "ac", fit: "all",
      scene: {
        shardA: { text: "0", cls: "is-good" }, shardB: { text: "2, 3" }, shardC: { text: "4", cls: "is-good" }, shardD: { text: "1, 5", cls: "is-active", o: 1 },
        client: { o: 1, from: { o: 0 }, cls: "is-active", dur: 280 },
        moveA: { p: 1 }, moveC: { p: 1 }, redirect: { p: 1, from: { p: 0 }, dur: 280 }, retry: { p: 1, from: { p: 0 }, dur: 280 },
        slot1: { o: 0 }, slot5: { o: 0 }, item1: { o: 0 }, item5: { o: 0 },
        moved: { follow: "redirect", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 },
        retryKey: { follow: "retry", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-active", delay: 380, dur: 300 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("shardA", { shape: shapes.db({ title: "SHARD A", label: "0, 1", w: 120, h: 86 }), x: -4.45, y: 0, shadow: true });
  scene.add("shardB", { shape: shapes.db({ title: "SHARD B", label: "2, 3", w: 120, h: 86 }), x: 0, y: 0, shadow: true });
  scene.add("shardC", { shape: shapes.db({ title: "SHARD C", label: "4, 5", w: 120, h: 86 }), x: -4.45, y: 6.5, shadow: true });
  scene.add("shardD", { shape: shapes.db({ title: "SHARD D", label: "empty", w: 120, h: 86 }), x: 0, y: 6.5, o: 0, shadow: true });
  scene.add("client", { shape: shapes.browser({ title: "CLIENT", label: "redirect" }), x: 4.45, y: 6.5, o: 0, shadow: true });
  scene.link("moveA", { from: "shardA", to: "shardD", anchor: "center", arrow: true, bend: 0.12 });
  scene.link("moveC", { from: "shardC", to: "shardD", anchor: "center", arrow: true, bend: 0 });
  scene.link("redirect", { from: "shardD", to: "client", anchor: "center", arrow: true, bend: 0.08 });
  scene.link("retry", { from: "client", to: "shardD", anchor: "center", arrow: true, bend: -0.08 });
  scene.add("slot1", { shape: shapes.packet({ text: "slot1", icon: "hash" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("slot5", { shape: shapes.packet({ text: "slot5", icon: "hash" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("item1", { shape: shapes.packet({ text: "item1", icon: "key" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("item5", { shape: shapes.packet({ text: "item5", icon: "key" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("moved", { shape: shapes.packet({ text: "MOVED" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("retryKey", { shape: shapes.packet({ text: "slot1" }), x: 0, y: 0, o: 0, at: 0.5 });
}
