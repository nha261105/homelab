import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Giữ cùng ba mẫu Test", en: "Fix the same held-out examples" }, kind: "problem",
      body: { vi: "Dùng Adapter đã lưu ở bài trước. Ba vector Test khác bốn vector Train và có đủ ba nhãn.", en: "Use the adapter saved in the previous lab. The three test vectors differ from the four training vectors and cover all three labels." },
      lines: [5, 7, 8, 9, 10], watch: { focus: "Held-out 3" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Đo Base Model với Adapter tắt", en: "Measure the base without adaptation" }, kind: "concept",
      body: { vi: "Base dự đoán billing, delivery, billing. Model nhầm returns thành billing và Macro-F1 khoảng 0,556.", en: "The base predicts billing, delivery, billing. It mislabels returns as billing and macro-F1 is about 0.556." },
      lines: [7, 16, 18, 19, 22], watch: { focus: "Base 0, 1, 0" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Nạp Adapter trên cùng Base", en: "Load the adapter on the same base" }, kind: "step",
      body: { vi: "Adapter sửa ca returns trong fixture. Cùng Input và argmax, ba nhãn đều đúng nên Macro-F1 bằng 1.", en: "The adapter corrects the returns case in the fixture. With the same inputs and argmax rule, all three labels match and macro-F1 is one." },
      lines: [8, 16, 18, 19, 23], watch: { focus: "LoRA 0, 1, 2" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Xem lỗi từng nhãn và timing", en: "Inspect class errors and timings" }, kind: "answer",
      body: { vi: "Confusion Matrix cho biết ca nào đổi nhãn. Code in timing minh họa, còn đánh giá latency thật cần chạy nhiều lần và báo Percentile.", en: "The confusion matrix shows which label changed. The script prints an illustrative timing; real latency evaluation needs repeated runs and percentiles." },
      lines: [15, 17, 20, 21], watch: { focus: "F1 .556 → 1" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e02: { p: 1 },
        e13: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "So trước khi chọn Adapter", en: "Decide using representative evidence" }, kind: "recap",
      body: { vi: "Chạy hai file trong cùng thư mục. Thêm Test Set đại diện. Với LLM sinh văn bản, giữ cùng Prompt và Decoding khi đo Adapter bật/tắt.", en: "Run both files from the same directory. Add a representative test set. For a generative LLM, keep prompt and decoding unchanged when comparing adapter on and off." },
      lines: [20, 21, 22, 23], watch: { focus: "Release check" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        e01: { p: 1 },
        e02: { p: 1 },
        e13: { p: 1 },
        e24: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "Held-out 3", w: 104, h: 40 }), x: 0, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Base 0, 1, 0", w: 122, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "LoRA 0, 1, 2", w: 122, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "F1 .556 → 1", w: 113, h: 40 }), x: -1.65, y: 5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Release check", w: 131, h: 40 }), x: 1.65, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e02", { from: "n0", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e13", { from: "n1", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e24", { from: "n2", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
