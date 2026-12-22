import type { Lesson } from "../../../lib/types";

// Logits 2, 1, 0 and their softmax at T=0.5 and T=2.0; bar width is proportional to the value.
const logits: [string, number][] = [["delivered 2", 220], ["pending 1", 110], ["eos 0", 4]];
const cold: [string, number][] = [["delivered .867", 191], ["pending .117", 26], ["eos .016", 4]];
const warm: [string, number][] = [["delivered .506", 111], ["pending .307", 68], ["eos .186", 41]];

export const lesson: Lesson = {
  track: "ai", topic: "attention", slug: "next-token-and-decoding",
  title: { vi: "Next-Token Prediction và Decoding", en: "Next-token prediction and decoding" },
  added: "2026-11-29",
  summary: { vi: "Fixture cố định Logits 2, 1, 0 cho delivered, pending và EOS để tách riêng bước Decoding.", en: "The fixture fixes logits at 2, 1, and 0 for delivered, pending, and EOS to isolate decoding." },
  level: "medium", minutes: 8, time: "Python", memory: "Seeded Sampling",
  goal: { vi: "Theo dõi Sample 4 max.", en: "Follow Sample 4 max." },
  codeLang: "Python",
  code: [
    "import numpy as np",
    "labels = [\"delivered\", \"pending\", \"&lt;eos&gt;\"]",
    "logits = np.array([2.,1.,0.])",
    "def probabilities(temperature):",
    "    z=(logits-logits.max())/temperature",
    "    weight=np.exp(z)",
    "    return weight/weight.sum()",
    "for t in (.5,2.0):",
    "    print(t, probabilities(t).round(3).tolist())",
    "rng = np.random.default_rng(7)",
    "tokens = [\"order\",\"is\"]",
    "for _ in range(4):",
    "    token = rng.choice(labels,p=probabilities(2.0))",
    "    if token == \"&lt;eos&gt;\": break",
    "    tokens.append(str(token))",
    "print(\"greedy:\",labels[int(logits.argmax())], \"sample:\",tokens)",
  ],
  watch: [{ key: "focus", label: { vi: "Tensor / State", en: "Tensor / state" } }],
  practice: [
    { src: "Hugging Face", name: "LLM Course: Introduction", lv: "★☆☆", url: "https://huggingface.co/learn/llm-course/chapter1/1" },
  ],
  sceneOptions: { unit: 62 },
  entrance: ["ctx", "model", "bDel", "bPen", "bEos", "decoder", "draws"],
  legend: [
    { cls: "acc", label: { vi: "đang tính / đang chọn", en: "computing / picking" } },
    { cls: "ac", label: { vi: "token được chọn", en: "picked token" } },
    { cls: "wa", label: { vi: "EOS: dừng", en: "EOS: stop" } },
  ],
  steps: [
    {
      title: { vi: "Nhìn phân phối Token kế tiếp", en: "Inspect next-token scores" }, kind: "problem",
      body: { vi: "Fixture cố định Logits 2, 1, 0 cho delivered, pending và EOS để tách riêng bước Decoding.", en: "The fixture fixes logits at 2, 1, and 0 for delivered, pending, and EOS to isolate decoding." },
      lines: [2, 3], watch: { focus: "3 logits" }, verdict: "run", fit: "all",
      scene: {
        ...state("order is", "3 logits", "—", logits, "0 / 4"),
        ctx: { text: "order is", cls: "is-active" },
        model: { text: "3 logits", cls: "is-active" },
        decoder: { text: "—", o: 0.55 },
        draws: { text: "0 / 4", o: 0.55 },
        feed: { p: 1, from: { p: 0 }, dur: 280 },
        emit: { p: 1, from: { p: 0 }, delay: 380, dur: 280 },
        pTok: { follow: "feed", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 },
        pLogit: { follow: "emit", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 380, dur: 300 },
      },
    },
    {
      title: { vi: "Dồn xác suất với nhiệt độ thấp", en: "Concentrate probability at low temperature" }, kind: "concept",
      body: { vi: "Temperature 0,5 tăng chênh lệch sau chia, nên Token đầu chiếm tỷ lệ lớn hơn.", en: "Temperature 0.5 widens the scaled gaps, concentrating more probability on the first token." },
      lines: [4, 5, 6, 8, 9], watch: { focus: "T=0.5" }, verdict: "run", fit: "all",
      scene: {
        ...state("order is", "3 logits", "T = 0.5", cold, "0 / 4"),
        decoder: { text: "T = 0.5", cls: "is-active" },
        bDel: { text: "delivered .867", w: 191, cls: "is-active", delay: 380, dur: 600 },
        draws: { text: "0 / 4", o: 0.55 },
        feed: { p: 1 }, emit: { p: 1 },
        pick: { p: 1, from: { p: 0 }, dur: 280 },
      },
    },
    {
      title: { vi: "Làm phân phối phẳng hơn", en: "Flatten the distribution" }, kind: "step",
      body: { vi: "Temperature 2,0 cho phân phối phẳng hơn. Thứ tự điểm không đổi, nên Greedy vẫn chọn delivered.", en: "Temperature 2.0 flattens the probabilities. Score ordering stays the same, so greedy decoding still picks delivered." },
      lines: [5, 9, 16], watch: { focus: "T=2.0" }, verdict: "run", fit: "all",
      scene: {
        ...state("order is", "3 logits", "T = 2.0", warm, "0 / 4"),
        decoder: { text: "T = 2.0", cls: "is-active" },
        bDel: { text: "delivered .506", w: 111, cls: "is-good", dur: 600, delay: 0 },
        draws: { text: "0 / 4", o: 0.55 },
        feed: { p: 1 }, emit: { p: 1 }, pick: { p: 1, cls: "v-eq" },
        pPick: { follow: "pick", at: 0.55, from: { at: 0.1, o: 0 }, o: 1, delay: 640, dur: 340, cls: "is-good" },
      },
    },
    {
      title: { vi: "Lấy mẫu và xét điều kiện dừng", en: "Sample and apply stop conditions" }, kind: "answer",
      body: { vi: "Seed 7 giúp tái hiện lượt lấy mẫu. Dừng ở EOS hoặc sau tối đa bốn lượt.", en: "Seed 7 makes sampling reproducible. Stop at EOS or after at most four draws." },
      lines: [10, 12, 13, 14], watch: { focus: "Sample 4 max" }, verdict: "ac", fit: "all",
      scene: {
        ...state("order is", "3 logits", "seed 7", warm, "pending · eos"),
        decoder: { text: "seed 7", cls: "is-active" },
        bPen: { text: "pending .307", w: 68, cls: "is-good", delay: 280 },
        bEos: { text: "eos .186", w: 41, cls: "is-warn", delay: 640 },
        draws: { text: "pending · eos", cls: "is-warn", delay: 640 },
        feed: { p: 1 }, emit: { p: 1 }, pick: { p: 1 },
        toDraws: { p: 1, from: { p: 0 }, delay: 280, dur: 280, cls: "v-lt" },
        pEos: { follow: "toDraws", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 640, dur: 300, cls: "is-warn" },
      },
    },
    {
      title: { vi: "Nối Token vào Context", en: "Append tokens to context" }, kind: "recap",
      body: { vi: "Code giữ Logits cố định để học Decoding. Runtime thật tính Logits mới dựa trên Context đã nối Token.", en: "The code holds logits fixed to teach decoding. A live model computes new logits from the expanded context." },
      lines: [11, 14, 15], watch: { focus: "Context grows" }, verdict: "ac", fit: "all",
      scene: {
        ...state("order is pending", "rescore", "append", warm, "pending · eos"),
        ctx: { text: "order is pending", cls: "is-good", delay: 380 },
        model: { text: "rescore", cls: "is-active", delay: 900 },
        decoder: { text: "append", cls: "is-active" },
        bPen: { text: "pending .307", w: 68, cls: "is-good" },
        draws: { text: "pending · eos" },
        emit: { p: 1 }, pick: { p: 1 }, toDraws: { p: 1 },
        append: { p: 1, from: { p: 0 }, dur: 280, cls: "v-eq" },
        feed: { p: 1 },
        pNew: { follow: "append", at: 0.5, from: { at: 0.1, o: 1 }, o: 1, dur: 500, cls: "is-good" },
        pBack: { follow: "feed", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 640, dur: 300 },
      },
    },
  ],
};

// Every step sets every changing text; a step then overrides only what it highlights.
function state(ctx: string, model: string, decoder: string, bars: [string, number][], draws: string) {
  const bar = ([text, w]: [string, number]) => ({ text, w, dur: 600 });
  return {
    ctx: { text: ctx }, model: { text: model }, decoder: { text: decoder },
    bDel: bar(bars[0]), bPen: bar(bars[1]), bEos: bar(bars[2]), draws: { text: draws },
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("ctx", { shape: shapes.doc({ title: "CONTEXT", label: "order is", w: 160 }), x: -4.6, y: 0, shadow: true });
  scene.add("model", { shape: shapes.model({ label: "3 logits", w: 160 }), x: 0, y: 0, shadow: true });
  scene.add("decoder", { shape: shapes.entity({ icon: "filter", title: "DECODER", label: "—", w: 160 }), x: 4.6, y: 0, shadow: true });
  scene.add("bDel", { shape: shapes.bar({ maxW: 220, h: 28, label: "delivered 2" }), x: 0, y: 4.5, w: 220 });
  scene.add("bPen", { shape: shapes.bar({ maxW: 220, h: 28, label: "pending 1" }), x: 0, y: 6, w: 110 });
  scene.add("bEos", { shape: shapes.bar({ maxW: 220, h: 28, label: "eos 0" }), x: 0, y: 7.5, w: 4 });
  scene.add("draws", { shape: shapes.queue({ title: "DRAWS ≤ 4", label: "0 / 4", slots: 4, w: 176 }), x: 4.6, y: 6, shadow: true });
  scene.link("feed", { from: "ctx", to: "model", anchor: "center", arrow: true, bend: 0 });
  scene.link("emit", { from: "model", to: "bDel", anchor: "center", arrow: true, bend: 0 });
  scene.link("pick", { from: "bDel", to: "decoder", anchor: "center", arrow: true, bend: 0 });
  scene.link("toDraws", { from: "decoder", to: "draws", anchor: "center", arrow: true, bend: 0 });
  scene.link("append", { from: "decoder", to: "ctx", anchor: "center", arrow: true, bend: 1.2 });
  scene.add("pTok", { shape: shapes.packet({ text: "is" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("pLogit", { shape: shapes.packet({ text: "logits" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("pPick", { shape: shapes.packet({ text: "delivered" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("pEos", { shape: shapes.packet({ text: "eos" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("pNew", { shape: shapes.packet({ text: "pending" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("pBack", { shape: shapes.packet({ text: "pending" }), x: 0, y: 0, o: 0, at: 0.5 });
}
