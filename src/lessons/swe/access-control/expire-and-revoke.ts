import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "access-control", slug: "expire-and-revoke",
  title: { vi: "Session Expiration và Revocation", en: "Session expiration and revocation" },
  added: "2026-11-29",
  summary: { vi: "A và B có hạn ở thời điểm 60. Ở 0, cả hai phiên dùng được.", en: "A and B expire at time 60. Both are valid at time 0." },
  level: "medium", minutes: 8, time: "HTTP", memory: "Fake Clock",
  goal: { vi: "Đối chiếu <code>B at 60</code>.", en: "Verify <code>B at 60</code>." },
  codeLang: "TypeScript",
  code: [
    "const sessions = new Map([[\"a\",{exp:60}],[\"b\",{exp:60}]]);",
    "function check(id: string, now: number) {",
    "  const row = sessions.get(id);",
    "  return Boolean(row &amp;&amp; now &lt; row.exp);",
    "}",
    "console.log(check(\"a\",0),check(\"b\",0));",
    "sessions.delete(\"a\");",
    "console.log(check(\"a\",10),check(\"b\",10));",
    "console.log(check(\"b\",59),check(\"b\",60));",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "OWASP", name: "Session Management Cheat Sheet", lv: "★☆☆", url: "https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Hai phiên cùng hạn", en: "Two sessions share an expiry" }, kind: "problem",
      body: { vi: "A và B có hạn ở thời điểm 60. Ở 0, cả hai phiên dùng được.", en: "A and B expire at time 60. Both are valid at time 0." },
      lines: [1, 6], watch: { state: "Sessions A / B" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Thu hồi ngay phía server", en: "Revoke server-side immediately" }, kind: "concept",
      body: { vi: "Logout xóa A trong store. Lượt kiểm tra A ở 10 thất bại dù Client còn giữ ID.", en: "Logout removes A from the store. A fails at time 10 even if the client still has the ID." },
      lines: [7, 8], watch: { state: "Logout A" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Phiên B còn hiệu lực", en: "B is still valid" }, kind: "step",
      body: { vi: "B không bị xóa và đến thời điểm 59 vẫn chưa hết hạn.", en: "B was not revoked and has not expired at time 59." },
      lines: [8, 9], watch: { state: "B at 59" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Chặn đúng mốc hết hạn", en: "Enforce the expiry boundary" }, kind: "answer",
      body: { vi: "Điều kiện <code>now &lt; exp</code> từ chối B đúng ở thời điểm 60.", en: "The <code>now &lt; exp</code> check rejects B at exactly time 60." },
      lines: [3, 4, 9], watch: { state: "B at 60" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Kiểm tra chính sách logout", en: "Exercise the logout policy" }, kind: "recap",
      body: { vi: "Chạy ví dụ và đổi mốc giờ. Nếu logout phải đóng mọi phiên của user, lệnh thu hồi cần tác động đến mọi ID liên quan.", en: "Run the example and vary the clock. If logout must end every session for a user, revocation must cover all associated IDs." },
      lines: [2, 3, 4], watch: { state: "Session store" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Sessions A / B", w: 156, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Logout A", w: 96, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "B at 59", w: 86, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "B at 60", w: 86, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Session store", w: 146, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
