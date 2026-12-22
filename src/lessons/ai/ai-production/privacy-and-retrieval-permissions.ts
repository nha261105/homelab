import type { Lesson } from "../../../lib/types";

// a packet travels along a link and stays in the middle of it
const send = (follow: string, cls = "is-active", delay = 280) => ({ follow, at: 0.55, from: { at: 0.15, o: 0 }, o: 1, cls, delay, dur: 420 });
const draw = (cls = "", delay = 0) => ({ p: 1, from: { p: 0 }, cls, delay, dur: 380 });

// every step states who is asking and what the filtered context holds
const view = (client: string, ctx: string) => ({ client: { text: client }, ctx: { text: ctx } });

export const lesson: Lesson = {
  track: "ai", topic: "ai-production", slug: "privacy-and-retrieval-permissions",
  title: { vi: "Privacy và quyền truy cập trong Retrieval", en: "Privacy and access control in retrieval" },
  added: "2026-11-29",
  summary: { vi: "Một văn bản đổi trả công khai, một văn bản dành cho Staff. App đã có role từ nơi xác thực đáng tin.", en: "One returns document is public and one is staff-only. The app already has a role from a trusted identity provider." },
  level: "hard", minutes: 8, time: "Python", memory: "Retrieval Access Test",
  goal: { vi: "Theo dõi Staff view.", en: "Follow Staff view." },
  codeLang: "Python",
  code: [
    "docs=[",
    "    {\"id\":\"public-returns\",\"role\":\"public\",\"terms\":{\"returns\",\"window\"}},",
    "    {\"id\":\"internal-returns\",\"role\":\"staff\",\"terms\":{\"returns\",\"exception\"}},",
    "]",
    "def retrieve(trusted_role, query):",
    "    allowed=[doc for doc in docs if doc[\"role\"] in {\"public\",trusted_role}]",
    "    return [doc[\"id\"] for doc in allowed if query in doc[\"terms\"]]",
    "customer=retrieve(\"customer\",\"returns\")",
    "staff=retrieve(\"staff\",\"returns\")",
    "assert customer == [\"public-returns\"]",
    "assert staff == [\"public-returns\",\"internal-returns\"]",
    "print(customer,staff)",
  ],
  watch: [{ key: "focus", label: { vi: "Tín hiệu", en: "Signal" } }],
  practice: [
    { src: "Microsoft Learn", name: "RAG and Generative AI", lv: "★☆☆", url: "https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview" },
    { src: "NIST", name: "AI Risk Management Framework", lv: "★☆☆", url: "https://www.nist.gov/itl/ai-risk-management-framework" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang xét", en: "in focus" } },
    { cls: "ac", label: { vi: "được phép", en: "allowed" } },
    { cls: "wa", label: { vi: "chỉ dành cho Staff", en: "staff only" } },
    { cls: "dim", label: { vi: "bị lọc ra", en: "filtered out" } },
  ],
  steps: [
    {
      title: { vi: "Xác định quyền theo nguồn", en: "Establish source permissions" }, kind: "problem",
      body: { vi: "Một văn bản đổi trả công khai, một văn bản dành cho Staff. App đã có role từ nơi xác thực đáng tin.", en: "One returns document is public and one is staff-only. The app already has a role from a trusted identity provider." },
      lines: [1, 2, 3], watch: { focus: "Two documents" }, verdict: "run", fit: "all",
      scene: {
        client: { text: "query", o: 0.55 }, ctx: { text: "—" },
        pub: { cls: "is-active" }, intd: { cls: "is-active" },
        idp: { cls: "is-active" }, i2a: draw("v-eq", 280), role: send("i2a", "is-active", 400),
      },
    },
    {
      title: { vi: "Lọc quyền trước khi tìm", en: "Filter access before retrieval" }, kind: "concept",
      body: { vi: "Chỉ đưa tài liệu đủ quyền vào danh sách ứng viên. Scope cần do server xác định tại mỗi lượt.", en: "Only documents the user can access enter the candidate set. The server determines scope for each request." },
      lines: [5, 6, 7], watch: { focus: "Filter scope" }, verdict: "run", fit: "all",
      scene: {
        ...view("query", "—"),
        app: { cls: "is-active" }, i2a: { p: 1 }, c2a: draw(), query: send("c2a"),
        a2p: draw("", 500), a2i: draw("", 640), intd: { cls: "is-warn", delay: 900 },
      },
    },
    {
      title: { vi: "Xác minh Context của khách", en: "Check the customer context" }, kind: "step",
      body: { vi: "Customer chỉ thấy public-returns. Citation phải được tạo từ ID thật sự có trong Context đã lọc.", en: "The customer sees only public-returns. Citations must be bound to IDs inside the filtered context." },
      lines: [8, 10], watch: { focus: "Customer view" }, verdict: "run", fit: "all",
      scene: {
        ...view("customer", "public-returns"),
        client: { text: "customer", cls: "is-active" }, app: { cls: "is-active" },
        pub: { cls: "is-good", delay: 280 }, intd: { cls: "is-out", o: 0.55 },
        i2a: { p: 1 }, c2a: draw(), query: send("c2a", "is-active", 200), a2p: draw("v-eq", 280),
        ctx: { o: 1, text: "public-returns", cls: "is-good", delay: 640 }, p2x: draw("v-eq", 500), hit1: send("p2x", "is-good", 640),
      },
    },
    {
      title: { vi: "Kiểm tra đường Staff hợp lệ", en: "Check legitimate staff access" }, kind: "answer",
      body: { vi: "Staff thấy hai ID vì được phép đọc cả nguồn nội bộ. Test xác nhận đúng danh sách cho mỗi vai trò.", en: "Staff sees both IDs because they have access to the internal source. Tests verify the exact list for each role." },
      lines: [9, 11, 12], watch: { focus: "Staff view" }, verdict: "ac", fit: "all",
      scene: {
        ...view("staff", "public + internal"),
        client: { text: "staff", cls: "is-active" }, app: { cls: "is-active" },
        pub: { cls: "is-good", delay: 280 }, intd: { cls: "is-good", delay: 280 },
        i2a: { p: 1 }, c2a: draw(), query: send("c2a", "is-active", 200), a2p: draw("v-eq", 280), a2i: draw("v-eq", 280),
        ctx: { o: 1, text: "public + internal", cls: "is-good", delay: 800 },
        p2x: draw("v-eq", 500), x2x: draw("v-eq", 500), hit1: send("p2x", "is-good", 640), hit2: send("x2x", "is-good", 640),
      },
    },
    {
      title: { vi: "Giới hạn dữ liệu vào log", en: "Limit what is written to logs" }, kind: "recap",
      body: { vi: "Thử quyền khác rồi kiểm tra Context và Citation. Log dùng ID request và bộ đếm, tránh lưu văn bản nhạy cảm không cần thiết.", en: "Try another role and inspect context and citations. Log request IDs and counters, avoiding unnecessary sensitive text." },
      lines: [6, 7, 10, 11], watch: { focus: "Log allowlist" }, verdict: "ac", fit: "all",
      scene: {
        ...view("staff", "public + internal"),
        i2a: { p: 1 }, c2a: { p: 1 }, a2p: { p: 1 }, a2i: { p: 1 }, p2x: { p: 1 }, x2x: { p: 1 },
        ctx: { o: 1, text: "public + internal" },
        log: { o: 1, cls: "is-good", delay: 900 }, x2l: draw("v-eq", 280), ids: send("x2l", "is-good", 440),
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("client", { shape: shapes.browser({ label: "query" }), x: -5, y: 0, shadow: true });
  scene.add("app", { shape: shapes.shield({ title: "APP FILTER", label: "allowed(role)", w: 184 }), x: 0, y: 0, shadow: true });
  scene.add("idp", { shape: shapes.entity({ icon: "key", title: "IDENTITY", label: "trusted role", w: 176 }), x: 5, y: 0, shadow: true });
  scene.add("pub", { shape: shapes.doc({ title: "PUBLIC", label: "public-returns", w: 168 }), x: -3, y: 5.6, shadow: true });
  scene.add("intd", { shape: shapes.doc({ title: "STAFF", label: "internal-returns", w: 172 }), x: 3, y: 5.6, shadow: true });
  scene.add("ctx", { shape: shapes.doc({ title: "CONTEXT", label: "—", w: 184 }), x: -1.5, y: 11.4, o: 0, shadow: true });
  scene.add("log", { shape: shapes.doc({ title: "LOG", label: "id + counts" }), x: 3.8, y: 11.4, o: 0, shadow: true });
  for (const [id, text] of [["role", "role"], ["query", "returns"], ["hit1", "public"], ["hit2", "staff"], ["ids", "id"]])
    scene.add(id, { shape: shapes.packet({ text }), o: 0, at: 0.5 });
  scene.link("c2a", { from: "client", to: "app", anchor: "center", arrow: true, bend: 0 });
  scene.link("i2a", { from: "idp", to: "app", anchor: "center", arrow: true, bend: 0 });
  scene.link("a2p", { from: "app", to: "pub", anchor: "center", arrow: true, bend: 0 });
  scene.link("a2i", { from: "app", to: "intd", anchor: "center", arrow: true, bend: 0 });
  scene.link("p2x", { from: "pub", to: "ctx", anchor: "center", arrow: true, bend: 0 });
  scene.link("x2x", { from: "intd", to: "ctx", anchor: "center", arrow: true, bend: 0 });
  scene.link("x2l", { from: "ctx", to: "log", anchor: "center", arrow: true, bend: 0 });
}
