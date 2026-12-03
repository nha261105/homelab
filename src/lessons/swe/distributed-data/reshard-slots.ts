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
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Gán owner cho từng slot", en: "Assign a slot owner" }, kind: "concept",
      body: { vi: "Ban đầu A giữ slot 0 và 1, B giữ 2 và 3, C giữ 4 và 5. Mỗi key ánh xạ tới slot ổn định.", en: "Initially A owns 0 and 1, B owns 2 and 3, and C owns 4 and 5. Each key has a stable slot." },
      lines: [2], watch: { state: "A / B / C" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Chuyển hai slot", en: "Move two slots" }, kind: "step",
      body: { vi: "Thêm D và chuyển slot 1, 5. Key thuộc slot khác giữ nguyên owner.", en: "Add D and move slots 1 and 5. Keys in other slots retain their owners." },
      lines: [4], watch: { state: "D gets 1 + 5" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Xem chính xác key nào đi", en: "Inspect which keys move" }, kind: "answer",
      body: { vi: "item1 và item5 đổi owner; item0 và item4 giữ nguyên. Demo đối chiếu owner trước và sau.", en: "item1 and item5 change owners; item0 and item4 stay put. The model compares before and after ownership." },
      lines: [5], watch: { state: "2 moved" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Tách routing khỏi việc di chuyển", en: "Separate routing from migration" }, kind: "recap",
      body: { vi: "Đổi slot chuyển trong fixture. Khi làm thật, Cluster còn có trạng thái migration và Client xử lý redirect.", en: "Change which slots move in the fixture. Real clusters also manage migration state and clients handle redirects." },
      lines: [6], watch: { state: "Stable hashing" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "6 slots", w: 86, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "A / B / C", w: 106, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "D gets 1 + 5", w: 136, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "2 moved", w: 86, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Stable hashing", w: 156, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
