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
  steps: [
    {
      title: { vi: "Chốt lúc cần dự đoán", en: "Set the prediction time" }, kind: "problem",
      body: { vi: "App cần chuyển Ticket tới đúng nhóm khi khách vừa gửi yêu cầu. Dữ liệu lịch sử có cả thông tin lúc nhận và kết quả xử lý về sau.", en: "The app must route each ticket when it arrives. Historical records contain both intake data and the eventual resolution." },
      lines: [1, 2], watch: { focus: "Ticket 42" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Chọn dữ liệu lúc tiếp nhận", en: "Select intake features" }, kind: "concept",
      body: { vi: "Ticket 42 đến từ mobile với nội dung cannot pay. Cả channel và message có thể dùng làm Feature ngay lúc dự đoán.", en: "Ticket 42 arrives on mobile with the message cannot pay. Both channel and message are available features at prediction time." },
      lines: [2, 9], watch: { focus: "2 features" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Lấy Label từ kết quả", en: "Derive the label from the outcome" }, kind: "step",
      body: { vi: "Nhân viên phân tuyến ticket 42 về billing. Giá trị này trở thành Label khi chuẩn bị tập huấn luyện.", en: "An agent routes ticket 42 to billing. That value supplies the training label." },
      lines: [2, 10], watch: { focus: "billing" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Giữ hàng dữ liệu thẳng nhau", en: "Keep rows aligned" }, kind: "answer",
      body: { vi: "Tạo X và y từ cùng sáu dòng. ID chỉ để đối chiếu, nên X của ticket 42 chỉ còn channel và message.", en: "Derive X and y from the same six rows. IDs are for reconciliation, so X for ticket 42 contains only channel and message." },
      lines: [9, 10, 11], watch: { focus: "6 X / 6 y" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1 },
        e13: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Kiểm tra hợp đồng dữ liệu", en: "Verify the data contract" }, kind: "recap",
      body: { vi: "Thêm trường nhóm xử lý sau khi đóng ticket. Hãy kiểm tra code tạo Feature vẫn chỉ lấy trường sẵn tại lúc nhận.", en: "Add a field for the group that closed the ticket. Check that feature construction still uses only fields available at intake." },
      lines: [9, 10, 12], watch: { focus: "Prediction input" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "Ticket 42", w: 95, h: 40 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "2 features", w: 104, h: 40 }), x: 0, y: 2.35, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "billing", w: 77, h: 40 }), x: -1.65, y: 4.9, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "6 X / 6 y", w: 95, h: 40 }), x: 1.65, y: 4.9, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Prediction input", w: 158, h: 40 }), x: 0, y: 7.35, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
