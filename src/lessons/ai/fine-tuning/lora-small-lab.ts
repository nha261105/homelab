import type { Lesson } from "../../../lib/types";

// W is the frozen 3×3 base weight; B (3×1) and A (1×3) are the rank-1 adapter
const W = [["3", "0", "1"], ["0", "3", "0"], ["0", "0", "0"]];
const each = (ids: string[], e: object) => Object.fromEntries(ids.map((id) => [id, e]));
const baseIds = W.flatMap((row, r) => row.map((_, c) => `w${r}${c}`));
const loraIds = ["b0", "b1", "b2", "a0", "a1", "a2"];
const base = (e: object) => each(baseIds, e);
const lora = (e: object) => each([...loraIds, "hb", "ha", "times", "plus"], e);
const low = { ...each(loraIds, { cls: "is-active" }), ...each(["hb", "ha", "times", "plus"], {}) };

export const lesson: Lesson = {
  track: "ai", topic: "fine-tuning", slug: "lora-small-lab",
  title: { vi: "Thử LoRA trên model nhỏ", en: "A small LoRA lab" },
  added: "2026-11-29",
  summary: { vi: "Ba Feature cố định đi vào lớp Linear 3×3, với ba nhãn billing, delivery, returns. Lab có trọng số Base mẫu để nhìn rõ tác động của Adapter.", en: "Three fixed features feed a 3×3 linear layer for billing, delivery, and returns. Fixture base weights make the adapter effect easy to see." },
  level: "hard", minutes: 8, time: "Python", memory: "PyTorch CPU + PEFT",
  goal: { vi: "Đối chiếu số tham số được train và xác nhận Base Model giữ nguyên.", en: "Count trainable parameters and verify that the base model stays frozen." },
  codeLang: "Python",
  code: [
    "from pathlib import Path",
    "import torch",
    "from torch import nn",
    "from peft import LoraConfig, get_peft_model",
    "",
    "class TicketModel(nn.Module):",
    "    def __init__(self):",
    "        super().__init__()",
    "        self.proj = nn.Linear(3,3,bias=False)",
    "        with torch.no_grad():",
    "            self.proj.weight.copy_(torch.tensor([[3.,0.,1.],[0.,3.,0.],[0.,0.,0.]]))",
    "",
    "    def forward(self, features):",
    "        return self.proj(features)",
    "",
    "if __name__ == \"__main__\":",
    "    torch.manual_seed(7)",
    "    torch.set_num_threads(1)",
    "    config = LoraConfig(r=1,lora_alpha=1,target_modules=[\"proj\"])",
    "    model = get_peft_model(TicketModel(),config)",
    "    base = model.base_model.model.proj.base_layer.weight",
    "    frozen_before = base.detach().clone()",
    "    x = torch.tensor([[1.,.1,0.],[.1,1.,0.],[.1,0.,1.],[0.,.2,1.]])",
    "    y = torch.tensor([0,1,2,2])",
    "    trainable = [p for p in model.parameters() if p.requires_grad]",
    "    optimizer = torch.optim.Adam(trainable,lr=.05)",
    "    for _ in range(100):",
    "        optimizer.zero_grad()",
    "        loss = nn.functional.cross_entropy(model(x),y)",
    "        loss.backward()",
    "        optimizer.step()",
    "    assert torch.equal(frozen_before,base)",
    "    folder = Path(\"ticket-lora-lab\")",
    "    folder.mkdir()",
    "    model.save_pretrained(folder)",
    "    print(sum(p.numel() for p in trainable), \"trainable,\", base.numel(), \"frozen\")",
  ],
  watch: [{ key: "focus", label: { vi: "Đối chiếu", en: "Comparison" } }],
  practice: [
    { src: "Hugging Face", name: "PEFT Quicktour", lv: "★☆☆", url: "https://huggingface.co/docs/peft/en/quicktour" },
  ],
  sceneOptions: { unit: 62 },
  legend: [
    { cls: "acc", label: { vi: "đang train", en: "being trained" } },
    { cls: "ac", label: { vi: "đã xác nhận / đã lưu", en: "verified / saved" } },
    { cls: "dim", label: { vi: "đóng băng", en: "frozen" } },
  ],
  entrance: ["feat", "w00", "w11", "w22"],
  steps: [
    {
      title: { vi: "Dựng Base Model nhỏ trên CPU", en: "Set up a tiny CPU base model" }, kind: "problem",
      body: { vi: "Ba Feature cố định đi vào lớp Linear 3×3, với ba nhãn billing, delivery, returns. Lab có trọng số Base mẫu để nhìn rõ tác động của Adapter.", en: "Three fixed features feed a 3×3 linear layer for billing, delivery, and returns. Fixture base weights make the adapter effect easy to see." },
      lines: [6, 7, 8, 9, 10, 11, 12, 13, 14], watch: { focus: "3-class model" }, verdict: "run", fit: "all",
      scene: {
        ...base({ cls: "is-active" }), ...lora({ o: 0 }), feat: { cls: "is-active" }, in: { p: 1, from: { p: 0 }, delay: 280 },
        frozen: { text: "9 weights", delay: 640 }, count: { o: 0, text: "6 params" },
      },
    },
    {
      title: { vi: "Gắn hai ma trận hạng thấp", en: "Add a low-rank update" }, kind: "concept",
      body: { vi: "PEFT gắn LoRA rank 1 vào proj. Hai ma trận 1×3 và 3×1 có tổng sáu tham số.", en: "PEFT attaches rank-one LoRA to proj. The 1×3 and 3×1 factors contain six parameters in total." },
      lines: [17, 19, 20], watch: { focus: "Rank 1" }, verdict: "run", fit: "all",
      scene: {
        ...base({}), ...low, ...each(loraIds, { cls: "is-active", from: { z: 1, o: 0 }, ease: "drop", land: true, delay: 280 }), feat: {}, in: { p: 1 },
        frozen: { text: "9 weights" }, count: { o: 1, text: "6 params", cls: "is-active", from: { o: 0 }, delay: 900 },
      },
    },
    {
      title: { vi: "Chỉ tối ưu Adapter", en: "Optimize the adapter only" }, kind: "step",
      body: { vi: "Seed 7 và bốn vector giả dùng cho Train. Optimizer cập nhật các tham số có requires_grad.", en: "Seed 7 and four synthetic vectors are used for training. The optimizer updates only parameters with requires_grad." },
      lines: [23, 24, 25, 26, 27, 28, 29, 30, 31], watch: { focus: "4 train rows" }, verdict: "run", fit: "all",
      scene: {
        ...base({ cls: "is-out" }), ...low, feat: {}, in: { p: 1 }, frozen: { text: "no grad", cls: "is-out" }, count: { o: 0, text: "6 params" },
        data: { o: 1 }, adam: { o: 1, cls: "is-active" }, d2o: { p: 1, from: { p: 0 } },
        batch: { o: 1, at: 0.55, from: { at: 0.12, o: 0 }, delay: 280 },
        gb: { p: 1, from: { p: 0 }, cls: "v-lt", delay: 640 }, ga: { p: 1, from: { p: 0 }, cls: "v-lt", delay: 640 },
      },
    },
    {
      title: { vi: "Xác nhận Base giữ nguyên", en: "Verify the base stays frozen" }, kind: "answer",
      body: { vi: "Assertion so chín trọng số Base trước và sau cập nhật. Code in sáu tham số trainable và chín frozen.", en: "The assertion compares the nine base weights before and after training. The script prints six trainable and nine frozen parameters." },
      lines: [21, 22, 32, 36], watch: { focus: "6 trainable" }, verdict: "ac", fit: "all",
      scene: {
        ...base({ cls: "is-good", delay: 280 }), ...low, feat: {}, in: { p: 1 },
        frozen: { text: "9 frozen = before", cls: "is-good", delay: 640 }, count: { o: 1, text: "6 trainable", cls: "is-active", delay: 900 },
      },
    },
    {
      title: { vi: "Lưu artifact để đánh giá tiếp", en: "Save the artifact for evaluation" }, kind: "recap",
      body: { vi: "Lưu thành <code>train_ticket_lora.py</code> và chạy trong thư mục lab mới. Ghi seed, rank, số bước và phiên bản thư viện cùng Adapter để tái hiện.", en: "Save as <code>train_ticket_lora.py</code> and run in a fresh lab directory. Record the seed, rank, step count, and library versions alongside the adapter." },
      lines: [33, 34, 35, 36], watch: { focus: "Saved adapter" }, verdict: "ac", fit: "all",
      scene: {
        ...base({ o: 0.55 }), ...low, feat: { o: 0.55 }, in: { p: 1 }, frozen: { text: "not in adapter", cls: "is-out" }, count: { o: 0, text: "6 trainable" },
        saved: { o: 1, cls: "is-good", delay: 640, from: { o: 0 } }, run: { o: 1, delay: 900, from: { o: 0 } },
        sb: { p: 1, from: { p: 0 }, delay: 280 }, sa: { p: 1, from: { p: 0 }, delay: 280 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  const cell = (id: string, label: string, x: number, y: number) =>
    scene.add(id, { shape: shapes.block({ label, w: 50, h: 40 }), x, y, shadow: true });
  W.forEach((row, r) => row.forEach((v, c) => cell(`w${r}${c}`, v, c, r * 1.7)));
  for (let i = 0; i < 3; i++) {
    cell(`b${i}`, `b${i + 1}`, 4.9, i * 1.7);
    cell(`a${i}`, `a${i + 1}`, 6.4 + i, 1.7);
  }
  scene.add("feat", { shape: shapes.tile({ icon: "vector", label: "3 features" }), x: -1.8, y: 2.6, shadow: true });
  ["billing", "delivery", "returns"].forEach((text, r) => scene.add(`y${r}`, { shape: shapes.pill({ text }), x: 3.2, y: r * 1.7 - 0.3 }));
  scene.add("hw", { shape: shapes.pill({ text: "W 3×3" }), x: 1, y: -1.8 });
  scene.add("hb", { shape: shapes.pill({ text: "B 3×1" }), x: 4.9, y: -1.8 });
  scene.add("ha", { shape: shapes.pill({ text: "A 1×3" }), x: 7.4, y: -0.6 });
  scene.add("plus", { shape: shapes.pill({ text: "+" }), x: 4.2, y: -1.8 });
  scene.add("times", { shape: shapes.pill({ text: "×" }), x: 5.65, y: 1.4 });
  scene.add("frozen", { shape: shapes.pill({ text: "9 weights" }), x: 1, y: 5.2 });
  scene.add("count", { shape: shapes.pill({ text: "6 params" }), x: 6.4, y: 5.2, o: 0 });
  scene.add("data", { shape: shapes.doc({ title: "TRAIN", label: "4 rows" }), x: 1, y: 8.5, o: 0, shadow: true });
  scene.add("adam", { shape: shapes.entity({ icon: "retry", title: "ADAM", label: "100 steps", w: 170 }), x: 6.2, y: 8.5, o: 0, shadow: true });
  scene.add("saved", { shape: shapes.doc({ title: "ADAPTER", label: "ticket-lora-lab", w: 170 }), x: 6.2, y: 8.5, o: 0, shadow: true });
  scene.add("run", { shape: shapes.pill({ text: "seed 7 · rank 1 · 100 steps" }), x: 1, y: 7.8, o: 0 });
  scene.add("batch", { shape: shapes.packet({ text: "batch" }), o: 0, at: 0.55, follow: "d2o" });
  scene.link("in", { from: "feat", to: "w10", anchor: "center", arrow: true, bend: 0 });
  scene.link("d2o", { from: "data", to: "adam", anchor: "center", arrow: true, bend: 0 });
  scene.link("gb", { from: "adam", to: "b2", anchor: "center", arrow: true, bend: 0 });
  scene.link("ga", { from: "adam", to: "a1", anchor: "center", arrow: true, bend: 0 });
  scene.link("sb", { from: "b2", to: "saved", anchor: "center", arrow: true, bend: 0 });
  scene.link("sa", { from: "a1", to: "saved", anchor: "center", arrow: true, bend: 0 });
}
