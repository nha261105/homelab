import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "ai", topic: "data-fundamentals", slug: "features-and-labels",
  title: { vi: "Feature và Label trong bài toán dự đoán", en: "Features and labels in prediction" },
  added: "2026-11-29",
  summary: { vi: "App cần chuyển Ticket tới đúng nhóm khi khách vừa gửi yêu cầu. Dữ liệu lịch sử có cả thông tin lúc nhận và kết quả xử lý về sau.", en: "The app must route each ticket when it arrives. Historical records contain both intake data and the eventual resolution." },
  level: "basic", minutes: 8, time: "Python", memory: "Data Contract",
  goal: { vi: "Theo dõi 6 X / 6 y.", en: "Follow 6 X / 6 y." },
  codeLang: "Python",
  code: [
    "tickets = [",
    "    (42, \"mobile\", \"cannot pay\", \"billing\"),",
    "    (43, \"web\", \"where is my order\", \"delivery\"),",
    "    (44, \"web\", \"return this item\", \"returns\"),",
    "    (45, \"mobile\", \"card declined\", \"billing\"),",
    "    (46, \"web\", \"late parcel\", \"delivery\"),",
    "    (47, \"mobile\", \"refund requested\", \"returns\"),",
    "]",
    "x = [{\"channel\": c, \"message\": m} for _, c, m, _ in tickets]",
    "y = [label for *_, label in tickets]",
    "assert len(x) == len(y) == 6",
    "print(x[0], y[0])",
  ],
  watch: [{ key: "focus", label: { vi: "Dữ liệu", en: "Data" } }],
  practice: [
    { src: "Google", name: "Machine Learning Crash Course", lv: "★☆☆", url: "https://developers.google.com/machine-learning/crash-course" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang dùng", en: "in use" } },
    { cls: "ac", label: { vi: "hợp lệ", en: "valid" } },
    { cls: "tle", label: { vi: "chưa biết", en: "unknown" } },
    { cls: "wa", label: { vi: "chỉ có về sau", en: "only known later" } },
  ],
  entrance: ["app", "x", "router", "agent", "data"],
  steps: [
    {
      title: { vi: "Chốt lúc cần dự đoán", en: "Set the prediction time" }, kind: "problem",
      body: { vi: "App cần chuyển Ticket tới đúng nhóm khi khách vừa gửi yêu cầu. Dữ liệu lịch sử có cả thông tin lúc nhận và kết quả xử lý về sau.", en: "The app must route each ticket when it arrives. Historical records contain both intake data and the eventual resolution." },
      lines: [1, 2], watch: { focus: "Ticket 42" }, verdict: "run", fit: "all",
      scene: {
        app: { cls: "is-active" },
        x: { text: "—", o: 0.58 },
        router: { text: "team ?", cls: "is-warn", delay: 500 },
        agent: { text: "—", o: 0.58 },
        data: { text: "history", o: 0.58 },
        in: { p: 1, from: { p: 0 }, dur: 380 },
        t42: { follow: "in", at: 0.5, from: { at: 0.14, o: 0 }, o: 1, delay: 280, dur: 420 },
      },
    },
    {
      title: { vi: "Chọn dữ liệu lúc tiếp nhận", en: "Select intake features" }, kind: "concept",
      body: { vi: "Ticket 42 đến từ mobile với nội dung cannot pay. Cả channel và message có thể dùng làm Feature ngay lúc dự đoán.", en: "Ticket 42 arrives on mobile with the message cannot pay. Both channel and message are available features at prediction time." },
      lines: [2, 9], watch: { focus: "2 features" }, verdict: "run", fit: "all",
      scene: {
        app: { cls: "is-active" },
        x: { text: "mobile · cannot pay", cls: "is-active", delay: 280 },
        router: { text: "team ?", cls: "is-active", delay: 700 },
        agent: { text: "—", o: 0.58 },
        data: { text: "history", o: 0.58 },
        in: { p: 1 },
        pred: { p: 1, from: { p: 0 }, delay: 320, dur: 400 },
        feat: { follow: "pred", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-active", delay: 480, dur: 420 },
      },
    },
    {
      title: { vi: "Lấy Label từ kết quả", en: "Derive the label from the outcome" }, kind: "step",
      body: { vi: "Nhân viên phân tuyến ticket 42 về billing. Giá trị này trở thành Label khi chuẩn bị tập huấn luyện.", en: "An agent routes ticket 42 to billing. That value supplies the training label." },
      lines: [2, 10], watch: { focus: "billing" }, verdict: "run", fit: "all",
      scene: {
        x: { text: "mobile · cannot pay" },
        router: { text: "team ?", o: 0.58 },
        agent: { text: "billing", cls: "is-active", delay: 300 },
        data: { text: "y: billing", cls: "is-active", delay: 900 },
        later: { p: 1, from: { p: 0 }, dur: 380 },
        lab: { p: 1, from: { p: 0 }, delay: 400, dur: 400 },
        bill: { follow: "lab", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-active", delay: 560, dur: 420 },
      },
    },
    {
      title: { vi: "Giữ hàng dữ liệu thẳng nhau", en: "Keep rows aligned" }, kind: "answer",
      body: { vi: "Tạo X và y từ cùng sáu dòng. ID chỉ để đối chiếu, nên X của ticket 42 chỉ còn channel và message.", en: "Derive X and y from the same six rows. IDs are for reconciliation, so X for ticket 42 contains only channel and message." },
      lines: [9, 10, 11], watch: { focus: "6 X / 6 y" }, verdict: "ac", fit: "all",
      scene: {
        x: { text: "mobile · cannot pay", cls: "is-active" },
        router: { text: "team ?", o: 0.58 },
        agent: { text: "billing", cls: "is-active" },
        data: { text: "6 X / 6 y", cls: "is-good", delay: 800, fx: "hop" },
        later: { p: 1 },
        keep: { p: 1, from: { p: 0 }, dur: 380, cls: "v-eq" },
        lab: { p: 1, from: { p: 0 }, delay: 140, dur: 380, cls: "v-eq" },
        xrow: { follow: "keep", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-good", delay: 280, dur: 420 },
        bill: { follow: "lab", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, cls: "is-good", delay: 420, dur: 420 },
      },
    },
    {
      title: { vi: "Kiểm tra hợp đồng dữ liệu", en: "Verify the data contract" }, kind: "recap",
      body: { vi: "Thêm trường nhóm xử lý sau khi đóng ticket. Hãy kiểm tra code tạo Feature vẫn chỉ lấy trường sẵn tại lúc nhận.", en: "Add a field for the group that closed the ticket. Check that feature construction still uses only fields available at intake." },
      lines: [9, 10, 12], watch: { focus: "Prediction input" }, verdict: "ac", fit: "all",
      scene: {
        x: { text: "mobile · cannot pay", cls: "is-good", delay: 640 },
        router: { text: "X only", cls: "is-good", delay: 900, fx: "hop" },
        agent: { text: "billing", o: 0.58 },
        data: { text: "6 X / 6 y" },
        closed: { o: 1, from: { o: 0 }, cls: "is-bad", delay: 100, dur: 360 },
        pred: { p: 1, cls: "v-eq" },
        leak: { p: 1, from: { p: 0 }, delay: 320, dur: 400, cls: "v-gt" },
        late: { follow: "leak", at: 0.5, from: { at: 0.14, o: 0 }, o: 1, cls: "is-bad", delay: 480, dur: 420 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("app", { shape: shapes.browser({ label: "ticket 42" }), x: -4.8, y: 0, shadow: true });
  scene.add("x", { shape: shapes.doc({ title: "X · INTAKE", label: "—", w: 184 }), x: 0, y: 0, shadow: true });
  scene.add("router", { shape: shapes.model({ title: "ROUTER", label: "team ?", w: 160 }), x: 4.8, y: 0, shadow: true });
  scene.add("agent", { shape: shapes.entity({ icon: "user", title: "AGENT", label: "—", w: 160 }), x: -4.8, y: 6.5, shadow: true });
  scene.add("data", { shape: shapes.db({ title: "DATASET", label: "history" }), x: 0, y: 6.5, shadow: true });
  scene.add("closed", { shape: shapes.doc({ title: "FIELD", label: "closed_group", sub: "after close" }), x: 4.8, y: 6.5, o: 0, shadow: true });
  scene.link("in", { from: "app", to: "x", anchor: "center", arrow: true, bend: 0 });
  scene.link("pred", { from: "x", to: "router", anchor: "center", arrow: true, bend: 0 });
  scene.link("later", { from: "app", to: "agent", anchor: "center", arrow: true, bend: 0 });
  scene.link("lab", { from: "agent", to: "data", anchor: "center", arrow: true, bend: 0 });
  scene.link("keep", { from: "x", to: "data", anchor: "center", arrow: true, bend: 0 });
  scene.link("leak", { from: "closed", to: "router", anchor: "center", arrow: true, bend: 0 });
  for (const [id, text] of [["t42", "#42"], ["feat", "X"], ["bill", "billing"], ["xrow", "X"], ["late", "late"]])
    scene.add(id, { shape: shapes.packet({ text }), o: 0, at: 0.5 });
}
