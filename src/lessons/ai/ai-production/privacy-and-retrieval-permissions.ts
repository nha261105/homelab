import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Xác định quyền theo nguồn", en: "Establish source permissions" }, kind: "problem",
      body: { vi: "Một văn bản đổi trả công khai, một văn bản dành cho Staff. App đã có role từ nơi xác thực đáng tin.", en: "One returns document is public and one is staff-only. The app already has a role from a trusted identity provider." },
      lines: [1, 2, 3], watch: { focus: "Two documents" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Lọc quyền trước khi tìm", en: "Filter access before retrieval" }, kind: "concept",
      body: { vi: "Chỉ đưa tài liệu đủ quyền vào danh sách ứng viên. Scope cần do server xác định tại mỗi lượt.", en: "Only documents the user can access enter the candidate set. The server determines scope for each request." },
      lines: [5, 6, 7], watch: { focus: "Filter scope" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Xác minh Context của khách", en: "Check the customer context" }, kind: "step",
      body: { vi: "Customer chỉ thấy public-returns. Citation phải được tạo từ ID thật sự có trong Context đã lọc.", en: "The customer sees only public-returns. Citations must be bound to IDs inside the filtered context." },
      lines: [8, 10], watch: { focus: "Customer view" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Kiểm tra đường Staff hợp lệ", en: "Check legitimate staff access" }, kind: "answer",
      body: { vi: "Staff thấy hai ID vì được phép đọc cả nguồn nội bộ. Test xác nhận đúng danh sách cho mỗi vai trò.", en: "Staff sees both IDs because they have access to the internal source. Tests verify the exact list for each role." },
      lines: [9, 11, 12], watch: { focus: "Staff view" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1 },
        e13: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Giới hạn dữ liệu vào log", en: "Limit what is written to logs" }, kind: "recap",
      body: { vi: "Thử quyền khác rồi kiểm tra Context và Citation. Log dùng ID request và bộ đếm, tránh lưu văn bản nhạy cảm không cần thiết.", en: "Try another role and inspect context and citations. Log request IDs and counters, avoiding unnecessary sensitive text." },
      lines: [6, 7, 10, 11], watch: { focus: "Log allowlist" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        e01: { p: 1 },
        e12: { p: 1 },
        e13: { p: 1 },
        e34: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "Two documents", w: 131, h: 40 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Filter scope", w: 122, h: 40 }), x: 0, y: 2.35, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Customer view", w: 131, h: 40 }), x: -1.65, y: 4.9, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Staff view", w: 104, h: 40 }), x: 1.65, y: 4.9, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Log allowlist", w: 131, h: 40 }), x: 0, y: 7.35, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
