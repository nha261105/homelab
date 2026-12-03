import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Dựng Base Model nhỏ trên CPU", en: "Set up a tiny CPU base model" }, kind: "problem",
      body: { vi: "Ba Feature cố định đi vào lớp Linear 3×3, với ba nhãn billing, delivery, returns. Lab có trọng số Base mẫu để nhìn rõ tác động của Adapter.", en: "Three fixed features feed a 3×3 linear layer for billing, delivery, and returns. Fixture base weights make the adapter effect easy to see." },
      lines: [6, 7, 8, 9, 10, 11, 12, 13, 14], watch: { focus: "3-class model" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Gắn hai ma trận hạng thấp", en: "Add a low-rank update" }, kind: "concept",
      body: { vi: "PEFT gắn LoRA rank 1 vào proj. Hai ma trận 1×3 và 3×1 có tổng sáu tham số.", en: "PEFT attaches rank-one LoRA to proj. The 1×3 and 3×1 factors contain six parameters in total." },
      lines: [17, 19, 20], watch: { focus: "Rank 1" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Chỉ tối ưu Adapter", en: "Optimize the adapter only" }, kind: "step",
      body: { vi: "Seed 7 và bốn vector giả dùng cho Train. Optimizer cập nhật các tham số có requires_grad.", en: "Seed 7 and four synthetic vectors are used for training. The optimizer updates only parameters with requires_grad." },
      lines: [23, 24, 25, 26, 27, 28, 29, 30, 31], watch: { focus: "4 train rows" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Xác nhận Base giữ nguyên", en: "Verify the base stays frozen" }, kind: "answer",
      body: { vi: "Assertion so chín trọng số Base trước và sau cập nhật. Code in sáu tham số trainable và chín frozen.", en: "The assertion compares the nine base weights before and after training. The script prints six trainable and nine frozen parameters." },
      lines: [21, 22, 32, 36], watch: { focus: "6 trainable" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1 },
        e23: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Lưu artifact để đánh giá tiếp", en: "Save the artifact for evaluation" }, kind: "recap",
      body: { vi: "Lưu thành <code>train_ticket_lora.py</code> và chạy trong thư mục lab mới. Ghi seed, rank, số bước và phiên bản thư viện cùng Adapter để tái hiện.", en: "Save as <code>train_ticket_lora.py</code> and run in a fresh lab directory. Record the seed, rank, step count, and library versions alongside the adapter." },
      lines: [33, 34, 35, 36], watch: { focus: "Saved adapter" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        e01: { p: 1 },
        e12: { p: 1 },
        e23: { p: 1 },
        e34: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "3-class model", w: 131, h: 40 }), x: -1.65, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Rank 1", w: 68, h: 40 }), x: 1.65, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "4 train rows", w: 122, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "6 trainable", w: 113, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Saved adapter", w: 131, h: 40 }), x: 0, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
