import type { Lesson } from "../../../lib/types";

// predictions and confusion matrices (rows = gold, cols = predicted) from the lesson's fixture
const each = (ids: string[], e: object) => Object.fromEntries(ids.map((id) => [id, e]));
const cms = { cb: [[1, 0, 0], [0, 1, 0], [1, 0, 0]], cl: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] };
const goldIds = ["g0", "g1", "g2", "hg"];
const row = (p: string, delay = -1) => Object.fromEntries([0, 1, 2].map((i) => {
  const cls = p === "b" && i === 2 ? "is-bad" : "is-good";
  return [`${p}${i}`, delay < 0 ? { o: 1, cls } : { o: 1, cls, from: { o: 0 }, delay: delay + i * 80 }];
}));
const hidden = (p: string) => each([`${p}0`, `${p}1`, `${p}2`], { o: 0 });
const matrix = (show: boolean) => Object.fromEntries(Object.entries(cms).flatMap(([p, m]) => m.flatMap((line, r) => line.map((v, c) =>
  [`${p}${r}${c}`, !show ? { o: 0 } : { o: 1, cls: v ? (r === c ? "is-good" : "is-bad") : "", from: { o: 0 }, delay: r * 120 }]))));
const heads = (o: number) => each(["hcb", "hcl", "axes", "timing"], { o });

export const lesson: Lesson = {
  track: "ai", topic: "fine-tuning", slug: "fine-tuning-eval",
  title: { vi: "Đánh giá trước và sau Fine-tuning", en: "Evaluation before and after fine-tuning" },
  added: "2026-11-29",
  summary: { vi: "Dùng Adapter đã lưu ở bài trước. Ba vector Test khác bốn vector Train và có đủ ba nhãn.", en: "Use the adapter saved in the previous lab. The three test vectors differ from the four training vectors and cover all three labels." },
  level: "hard", minutes: 8, time: "Python", memory: "Held-out LoRA Evaluation",
  goal: { vi: "So Macro-F1 và lỗi theo nhãn trên cùng Test Set.", en: "Compare macro-F1 and class errors on the same test set." },
  codeLang: "Python",
  code: [
    "import torch",
    "from peft import PeftModel",
    "from sklearn.metrics import f1_score, confusion_matrix",
    "from time import perf_counter",
    "from train_ticket_lora import TicketModel",
    "",
    "base = TicketModel()",
    "adapted = PeftModel.from_pretrained(TicketModel(),\"ticket-lora-lab\")",
    "x = torch.tensor([[.8,0.,.1],[0.,.8,.05],[.05,.05,.9]])",
    "gold = [0,1,2]",
    "def predict(model):",
    "    model.eval()",
    "    with torch.inference_mode():",
    "        model(x)  # warm-up",
    "        start=perf_counter()",
    "        labels=model(x).argmax(1).tolist()",
    "        return labels,(perf_counter()-start)*1000",
    "for model in (base,adapted):",
    "    labels,ms=predict(model)",
    "    print(labels,round(f1_score(gold,labels,average=\"macro\"),3),round(ms,3))",
    "    print(confusion_matrix(gold,labels).tolist())",
    "assert predict(base)[0] == [0,1,0]",
    "assert predict(adapted)[0] == gold",
  ],
  watch: [{ key: "focus", label: { vi: "Đối chiếu", en: "Comparison" } }],
  practice: [
    { src: "scikit-learn", name: "Metrics and scoring", lv: "★☆☆", url: "https://scikit-learn.org/stable/modules/model_evaluation.html" },
    { src: "Hugging Face", name: "PEFT Quicktour", lv: "★☆☆", url: "https://huggingface.co/docs/peft/en/quicktour" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang chạy", en: "running" } },
    { cls: "ac", label: { vi: "đúng", en: "correct" } },
    { cls: "wa", label: { vi: "sai", en: "wrong" } },
    { cls: "tle", label: { vi: "cần thêm bằng chứng", en: "needs more evidence" } },
  ],
  entrance: ["test", "base", "lora"],
  steps: [
    {
      title: { vi: "Giữ cùng ba mẫu Test", en: "Fix the same held-out examples" }, kind: "problem",
      body: { vi: "Dùng Adapter đã lưu ở bài trước. Ba vector Test khác bốn vector Train và có đủ ba nhãn.", en: "Use the adapter saved in the previous lab. The three test vectors differ from the four training vectors and cover all three labels." },
      lines: [5, 7, 8, 9, 10], watch: { focus: "Held-out 3" }, verdict: "run", fit: "all",
      scene: {
        test: { cls: "is-active", text: "3 vectors" }, base: { o: 0.55 }, lora: { o: 0.55 }, ...each(goldIds, { o: 1 }),
        ...hidden("b"), ...hidden("l"), ...matrix(false), ...heads(0), names: {}, fb: { o: 0 }, fl: { o: 0 },
      },
    },
    {
      title: { vi: "Đo Base Model với Adapter tắt", en: "Measure the base without adaptation" }, kind: "concept",
      body: { vi: "Base dự đoán billing, delivery, billing. Model nhầm returns thành billing và Macro-F1 khoảng 0,556.", en: "The base predicts billing, delivery, billing. It mislabels returns as billing and macro-F1 is about 0.556." },
      lines: [7, 16, 18, 19, 22], watch: { focus: "Base 0, 1, 0" }, verdict: "run", fit: "all",
      scene: {
        test: { text: "3 vectors" }, base: { cls: "is-active" }, lora: { o: 0.55 }, ...each(goldIds, { o: 1 }),
        tb: { p: 1, from: { p: 0 } }, xb: { o: 1, at: 0.55, from: { at: 0.12, o: 0 }, delay: 200 }, ob: { p: 1, from: { p: 0 }, delay: 500 },
        ...row("b", 640), ...hidden("l"), ...matrix(false), ...heads(0), names: {}, fb: { o: 0 }, fl: { o: 0 },
      },
    },
    {
      title: { vi: "Nạp Adapter trên cùng Base", en: "Load the adapter on the same base" }, kind: "step",
      body: { vi: "Adapter sửa ca returns trong fixture. Cùng Input và argmax, ba nhãn đều đúng nên Macro-F1 bằng 1.", en: "The adapter corrects the returns case in the fixture. With the same inputs and argmax rule, all three labels match and macro-F1 is one." },
      lines: [8, 16, 18, 19, 23], watch: { focus: "LoRA 0, 1, 2" }, verdict: "run", fit: "all",
      scene: {
        test: { text: "3 vectors" }, base: {}, lora: { cls: "is-active" }, ...each(goldIds, { o: 1 }),
        tb: { p: 1 }, ob: { p: 1 }, tl: { p: 1, from: { p: 0 } }, xl: { o: 1, at: 0.55, from: { at: 0.12, o: 0 }, delay: 200 }, ol: { p: 1, from: { p: 0 }, delay: 500 },
        ...row("b"), ...row("l", 640), ...matrix(false), ...heads(0), names: {}, fb: { o: 0 }, fl: { o: 0 },
      },
    },
    {
      title: { vi: "Xem lỗi từng nhãn và timing", en: "Inspect class errors and timings" }, kind: "answer",
      body: { vi: "Confusion Matrix cho biết ca nào đổi nhãn. Code in timing minh họa, còn đánh giá latency thật cần chạy nhiều lần và báo Percentile.", en: "The confusion matrix shows which label changed. The script prints an illustrative timing; real latency evaluation needs repeated runs and percentiles." },
      lines: [15, 17, 20, 21], watch: { focus: "F1 .556 → 1" }, verdict: "ac", fit: "all",
      scene: {
        test: { o: 0, text: "3 vectors" }, base: { o: 0 }, lora: { o: 0 }, ...each(goldIds, { o: 0 }), ...hidden("b"), ...hidden("l"), names: { o: 0 },
        ...matrix(true), ...heads(1), timing: { o: 1, cls: "is-warn", delay: 900 },
        fb: { o: 1, w: 100, cls: "is-warn", from: { w: 0 }, delay: 500 }, fl: { o: 1, w: 180, cls: "is-good", from: { w: 0 }, delay: 640 },
      },
    },
    {
      title: { vi: "So trước khi chọn Adapter", en: "Decide using representative evidence" }, kind: "recap",
      body: { vi: "Chạy hai file trong cùng thư mục. Thêm Test Set đại diện. Với LLM sinh văn bản, giữ cùng Prompt và Decoding khi đo Adapter bật/tắt.", en: "Run both files from the same directory. Add a representative test set. For a generative LLM, keep prompt and decoding unchanged when comparing adapter on and off." },
      lines: [20, 21, 22, 23], watch: { focus: "Release check" }, verdict: "ac", fit: "all",
      scene: {
        test: { cls: "is-active", text: "+ real cases" }, base: {}, lora: {}, ...each(goldIds, { o: 0 }), ...hidden("b"), ...hidden("l"), names: { o: 0 },
        ...matrix(false), ...heads(0), tb: { p: 1 }, tl: { p: 1 },
        fb: { x: 3.9, y: -0.7, o: 1, w: 100, cls: "is-warn" }, fl: { x: 3.9, y: 5.3, o: 1, w: 180, cls: "is-good" },
        gate: { o: 1, cls: "is-warn", from: { o: 0 }, delay: 640 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("test", { shape: shapes.doc({ title: "TEST", label: "3 vectors" }), x: -4.2, y: 3, shadow: true });
  scene.add("base", { shape: shapes.entity({ icon: "brain", title: "BASE", label: "Linear 3×3", w: 170 }), x: 0, y: 0, shadow: true });
  scene.add("lora", { shape: shapes.entity({ icon: "layers", title: "BASE + LoRA", label: "rank 1", w: 170 }), x: 0, y: 6, shadow: true });
  const cell = (id: string, label: string, x: number, y: number) =>
    scene.add(id, { shape: shapes.block({ label, w: 50, h: 40 }), x, y, o: 0, shadow: true });
  [["g", -3.4, ["0", "1", "2"]], ["b", 0, ["0", "1", "0"]], ["l", 6, ["0", "1", "2"]]].forEach(([p, y, values]: any) =>
    values.forEach((v: string, i: number) => cell(`${p}${i}`, v, 3.9 + i, y)));
  scene.add("hg", { shape: shapes.pill({ text: "gold" }), x: 2.6, y: -3.6, o: 0 });
  scene.add("names", { shape: shapes.pill({ text: "0 billing · 1 delivery · 2 returns" }), x: 4.4, y: 8.4 });
  Object.entries(cms).forEach(([p, m], side) => m.forEach((line, r) => line.forEach((v, c) => cell(`${p}${r}${c}`, `${v}`, side * 5 - 3 + c, r * 1.7))));
  scene.add("hcb", { shape: shapes.pill({ text: "base" }), x: -2, y: -1.8, o: 0 });
  scene.add("hcl", { shape: shapes.pill({ text: "base + LoRA" }), x: 3, y: -1.8, o: 0 });
  scene.add("fb", { shape: shapes.bar({ maxW: 180, label: "", sub: "F1 .556" }), x: -2, y: 5.6, w: 100, o: 0 });
  scene.add("fl", { shape: shapes.bar({ maxW: 180, label: "", sub: "F1 1.000" }), x: 3, y: 5.6, w: 180, o: 0 });
  scene.add("axes", { shape: shapes.pill({ text: "row = gold · col = predicted" }), x: 0.5, y: 7.4, o: 0 });
  scene.add("timing", { shape: shapes.pill({ text: "1 timing ≠ percentile" }), x: 0.5, y: 8.8, o: 0 });
  scene.add("gate", { shape: shapes.pill({ text: "3 samples: not a release test" }), x: 0, y: 8.8, o: 0 });
  for (const [id, link] of [["xb", "tb"], ["xl", "tl"]])
    scene.add(id, { shape: shapes.packet({ text: "x" }), o: 0, at: 0.55, follow: link });
  scene.link("tb", { from: "test", to: "base", anchor: "center", arrow: true, bend: 0 });
  scene.link("tl", { from: "test", to: "lora", anchor: "center", arrow: true, bend: 0 });
  scene.link("ob", { from: "base", to: "b0", anchor: "center", arrow: true, bend: 0 });
  scene.link("ol", { from: "lora", to: "l0", anchor: "center", arrow: true, bend: 0 });
}
