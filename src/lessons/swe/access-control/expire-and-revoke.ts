import type { Lesson } from "../../../lib/types";

// every step restates the clock, both rows and both results
const view = (now: string, rowA: string, rowB: string, a: boolean, b: boolean) => ({
  app: { cls: "is-active", text: now },
  rowA: { text: rowA }, rowB: { text: rowB },
  a: { sub: `check: ${a}` }, b: { sub: `check: ${b}` },
});
const draw = (cls: string, delay = 0) => ({ p: 1, from: { p: 0 }, delay, dur: 300, cls });
const send = (follow: string, delay = 0, cls = "is-active") => ({ follow, at: 0.5, from: { at: 0.14, o: 0 }, delay, dur: 320, o: 1, cls });
const A = "a · exp 60";
const B = "b · exp 60";
const GONE = "(deleted)";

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
  legend: [
    { cls: "acc", label: { vi: "đang kiểm tra", en: "checking" } },
    { cls: "ac", label: { vi: "phiên dùng được", en: "valid session" } },
    { cls: "wa", label: { vi: "bị từ chối", en: "rejected" } },
    { cls: "dim", label: { vi: "đã xóa / không xét", en: "deleted / idle" } },
  ],
  entrance: ["a", "b", "app", "rowA", "rowB"],
  steps: [
    {
      title: { vi: "Hai phiên cùng hạn", en: "Two sessions share an expiry" }, kind: "problem",
      body: { vi: "A và B có hạn ở thời điểm 60. Ở 0, cả hai phiên dùng được.", en: "A and B expire at time 60. Both are valid at time 0." },
      lines: [1, 6], watch: { state: "Sessions A / B" }, verdict: "run", fit: "all",
      scene: {
        ...view("now = 0", A, B, true, true),
        cA: draw("v-eq"), cB: draw("v-eq"),
        pA: send("cA"), pB: send("cB"),
        lA: draw("v-eq", 300), lB: draw("v-eq", 300),
        a: { cls: "is-good", sub: "check: true", delay: 640 },
        b: { cls: "is-good", sub: "check: true", delay: 640 },
        rowA: { cls: "is-good", text: A, delay: 560 },
        rowB: { cls: "is-good", text: B, delay: 560 },
      },
    },
    {
      title: { vi: "Thu hồi ngay phía server", en: "Revoke server-side immediately" }, kind: "concept",
      body: { vi: "Logout xóa A trong store. Lượt kiểm tra A ở 10 thất bại dù Client còn giữ ID.", en: "Logout removes A from the store. A fails at time 10 even if the client still has the ID." },
      lines: [7, 8], watch: { state: "Logout A" }, verdict: "run", fit: "all",
      scene: {
        ...view("now = 10", GONE, B, false, true),
        lA: draw("v-gt"),
        pDel: { follow: "lA", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300, cls: "is-warn" },
        rowA: { cls: "is-out", text: GONE, delay: 300 },
        cA: draw("v-gt", 400),
        pA: send("cA", 420, "is-warn"),
        a: { cls: "is-warn", sub: "check: false", delay: 800, fx: "shake" },
        cB: { p: 1, cls: "v-eq" }, lB: { p: 1, cls: "v-eq" },
        b: { cls: "is-good", sub: "check: true" },
      },
    },
    {
      title: { vi: "Phiên B còn hiệu lực", en: "B is still valid" }, kind: "step",
      body: { vi: "B không bị xóa và đến thời điểm 59 vẫn chưa hết hạn.", en: "B was not revoked and has not expired at time 59." },
      lines: [8, 9], watch: { state: "B at 59" }, verdict: "run", fit: "all",
      scene: {
        ...view("now = 59", GONE, B, false, true),
        a: { sub: "check: false", o: 0.55 },
        rowA: { cls: "is-out", text: GONE },
        cB: draw("v-eq"),
        pB: send("cB"),
        lB: draw("v-eq", 300),
        rowB: { cls: "is-good", text: B, delay: 560 },
        b: { cls: "is-good", sub: "check: true", delay: 800, fx: { type: "hop", amp: 0.24 } },
      },
    },
    {
      title: { vi: "Chặn đúng mốc hết hạn", en: "Enforce the expiry boundary" }, kind: "answer",
      body: { vi: "Điều kiện <code>now &lt; exp</code> từ chối B đúng ở thời điểm 60.", en: "The <code>now &lt; exp</code> check rejects B at exactly time 60." },
      lines: [3, 4, 9], watch: { state: "B at 60" }, verdict: "ac", fit: "all",
      scene: {
        ...view("60 < 60 ✗", GONE, B, false, false),
        a: { sub: "check: false", o: 0.55 },
        rowA: { cls: "is-out", text: GONE },
        cB: draw("v-gt"),
        pB: send("cB", 0, "is-warn"),
        lB: draw("v-gt", 300),
        rowB: { cls: "is-warn", text: B, delay: 560 },
        b: { cls: "is-warn", sub: "check: false", delay: 800, fx: "shake" },
      },
    },
    {
      title: { vi: "Kiểm tra chính sách logout", en: "Exercise the logout policy" }, kind: "recap",
      body: { vi: "Chạy ví dụ và đổi mốc giờ. Nếu logout phải đóng mọi phiên của user, lệnh thu hồi cần tác động đến mọi ID liên quan.", en: "Run the example and vary the clock. If logout must end every session for a user, revocation must cover all associated IDs." },
      lines: [2, 3, 4], watch: { state: "Session store" }, verdict: "ac", fit: "all",
      scene: {
        ...view("logout all", GONE, GONE, false, false),
        lA: draw("v-gt"), lB: draw("v-gt"),
        pDel: send("lA", 200, "is-warn"), pDelB: send("lB", 200, "is-warn"),
        rowA: { cls: "is-out", text: GONE, delay: 500 },
        rowB: { cls: "is-out", text: GONE, delay: 500 },
        a: { cls: "is-warn", sub: "check: false", delay: 800 },
        b: { cls: "is-warn", sub: "check: false", delay: 800 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("a", { shape: shapes.browser({ title: "CLIENT A", label: "sid=a", sub: "check: true" }), x: -4.6, y: 0, shadow: true });
  scene.add("b", { shape: shapes.browser({ title: "CLIENT B", label: "sid=b", sub: "check: true" }), x: -4.6, y: 5.5, shadow: true });
  scene.add("app", { shape: shapes.server({ title: "check()", label: "now = 0", w: 170 }), x: 0, y: 2.75, shadow: true });
  scene.add("rowA", { shape: shapes.doc({ title: "STORE ROW", label: "a · exp 60" }), x: 4.6, y: 0, shadow: true });
  scene.add("rowB", { shape: shapes.doc({ title: "STORE ROW", label: "b · exp 60" }), x: 4.6, y: 5.5, shadow: true });
  scene.link("cA", { from: "a", to: "app", anchor: "center", arrow: true, bend: 0 });
  scene.link("cB", { from: "b", to: "app", anchor: "center", arrow: true, bend: 0 });
  scene.link("lA", { from: "app", to: "rowA", anchor: "center", arrow: true, bend: 0 });
  scene.link("lB", { from: "app", to: "rowB", anchor: "center", arrow: true, bend: 0 });
  const packets = [["pA", "sid=a"], ["pB", "sid=b"], ["pDel", "DEL"], ["pDelB", "DEL"]];
  packets.forEach(([id, text]) => scene.add(id, { shape: shapes.packet({ text }), o: 0, at: 0.5 }));
}
