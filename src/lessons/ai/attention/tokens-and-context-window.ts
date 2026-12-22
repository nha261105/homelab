import type { Lesson } from "../../../lib/types";

const empty = ["·", "·", "·", "·", "·", "·", "·", "·", "·", "·", "·", "·"];

export const lesson: Lesson = {
  track: "ai", topic: "attention", slug: "tokens-and-context-window",
  title: { vi: "Tokenization và Context Window", en: "Tokenization and context windows" },
  added: "2026-11-29",
  summary: { vi: "Hai cụm đều có hai từ. BPE fixture học sẵn một số phép ghép ký tự để tìm Token.", en: "Both phrases have two words. The BPE fixture uses a fixed table of character merges to produce tokens." },
  level: "medium", minutes: 8, time: "Python", memory: "Hugging Face Tokenizers",
  goal: { vi: "Theo dõi 9 input tokens.", en: "Follow 9 input tokens." },
  codeLang: "Python",
  code: [
    "from tokenizers import Tokenizer",
    "from tokenizers.models import BPE",
    "from tokenizers.pre_tokenizers import Whitespace",
    "merges = [(\"r\",\"e\"),(\"re\",\"d\"),(\"b\",\"l\"),(\"bl\",\"u\"),(\"blu\",\"e\"),",
    "          (\"u\",\"n\"),(\"o\",\"p\"),(\"op\",\"e\"),(\"ope\",\"n\"),(\"open\",\"e\"),(\"opene\",\"d\")]",
    "pieces = sorted(set(\"redblunop\") | {a+b for a,b in merges})",
    "vocab = {piece:i for i,piece in enumerate([\"[UNK]\"]+pieces)}",
    "tokenizer = Tokenizer(BPE(vocab=vocab, merges=merges, unk_token=\"[UNK]\"))",
    "tokenizer.pre_tokenizer = Whitespace()",
    "for text in [\"red blue\",\"unopened red\"]:",
    "    print(tokenizer.encode(text).tokens)",
    "context, output_reserve = 12,3",
    "print(\"input budget\",context-output_reserve)",
  ],
  watch: [{ key: "focus", label: { vi: "Tensor / State", en: "Tensor / state" } }],
  practice: [
    { src: "Hugging Face", name: "LLM Course: Introduction", lv: "★☆☆", url: "https://huggingface.co/learn/llm-course/chapter1/1" },
  ],
  sceneOptions: { unit: 62 },
  entrance: ["docA", "docB", "bpe", "tok0", "tok1", "tok2", "c0", "c11", "budget"],
  legend: [
    { cls: "acc", label: { vi: "đang mã hóa / phần input", en: "encoding / input side" } },
    { cls: "wa", label: { vi: "chỗ bị chiếm thêm", en: "slots taken away" } },
    { cls: "dim", label: { vi: "chưa dùng", en: "not used yet" } },
  ],
  steps: [
    {
      title: { vi: "Đếm theo Tokenizer", en: "Count with the tokenizer" }, kind: "problem",
      body: { vi: "Hai cụm đều có hai từ. BPE fixture học sẵn một số phép ghép ký tự để tìm Token.", en: "Both phrases have two words. The BPE fixture uses a fixed table of character merges to produce tokens." },
      lines: [1, 2, 3], watch: { focus: "2 words each" }, verdict: "run", fit: "all",
      scene: {
        ...state("BPE merges", ["?", "?", "?"], empty, "window = 12"),
        docA: { cls: "is-active" }, docB: { cls: "is-active" },
        bpe: { text: "BPE merges", cls: "is-active", delay: 380 },
        tok0: { text: "?", o: 0.55 }, tok1: { text: "?", o: 0.55 }, tok2: { text: "?", o: 0.55 },
      },
    },
    {
      title: { vi: "Hai từ thành hai Token", en: "Encode the first phrase" }, kind: "concept",
      body: { vi: "\"red blue\" được mã hóa thành red và blue vì cả hai có trong bộ Token.", en: "\"red blue\" encodes as red and blue because both have complete merges." },
      lines: [4, 7, 8, 10, 11], watch: { focus: "red + blue" }, verdict: "run", fit: "all",
      scene: {
        ...state("BPE merges", ["red", "blue", "·"], empty, "window = 12"),
        docA: { cls: "is-active" },
        bpe: { text: "BPE merges", cls: "is-active" },
        inA: { p: 1, from: { p: 0 }, dur: 280 },
        pA: { follow: "inA", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 },
        out0: { p: 1, from: { p: 0 }, delay: 380, dur: 280 }, out1: { p: 1, from: { p: 0 }, delay: 380, dur: 280 },
        tok0: { text: "red", cls: "is-active", delay: 640 }, tok1: { text: "blue", cls: "is-active", delay: 760 },
        tok2: { text: "·", o: 0.55 },
      },
    },
    {
      title: { vi: "Một từ tách thành hai mảnh", en: "Split a word into two pieces" }, kind: "step",
      body: { vi: "\"unopened red\" cho un, opened, red. Cùng số từ nhưng có ba Token.", en: "\"unopened red\" yields un, opened, and red. The word count is unchanged, but there are three tokens." },
      lines: [5, 10, 11], watch: { focus: "un + opened" }, verdict: "run", fit: "all",
      scene: {
        ...state("BPE merges", ["un", "opened", "red"], empty, "window = 12"),
        docB: { cls: "is-active" },
        bpe: { text: "BPE merges", cls: "is-active" },
        inB: { p: 1, from: { p: 0 }, dur: 280 },
        pB: { follow: "inB", at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300 },
        out0: { p: 1, from: { p: 0 }, delay: 380, dur: 280 }, out1: { p: 1, from: { p: 0 }, delay: 380, dur: 280 }, out2: { p: 1, from: { p: 0 }, delay: 380, dur: 280 },
        tok0: { text: "un", cls: "is-active", delay: 640 }, tok1: { text: "opened", cls: "is-active", delay: 760 }, tok2: { text: "red", cls: "is-active", delay: 880 },
      },
    },
    {
      title: { vi: "Để chỗ cho output", en: "Reserve space for output" }, kind: "answer",
      body: { vi: "Với cửa sổ giả định 12 và giữ ba Token cho output, tối đa còn chín cho prompt, lịch sử và đoạn truy hồi.", en: "In a 12-token fixture window, reserving three for generation leaves nine for the prompt, history, and retrieved context." },
      lines: [12, 13], watch: { focus: "9 input tokens" }, verdict: "ac", fit: "all",
      scene: {
        ...state("BPE merges", ["un", "opened", "red"], ["un", "opened", "red", "·", "·", "·", "·", "·", "·", "out", "out", "out"], "12 − 3 = 9 input"),
        out0: { p: 1 }, out1: { p: 1 }, out2: { p: 1 },
        fill: { p: 1, from: { p: 0 }, dur: 280 },
        pFill: { follow: "fill", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 280, dur: 340 },
        ...slots(0, ["un", "opened", "red", "·", "·", "·", "·", "·", "·"], "is-active", 380, 40),
        ...slots(9, ["out", "out", "out"], "is-warn", 900, 60),
        budget: { text: "12 − 3 = 9 input", cls: "v-eq", delay: 900 },
      },
    },
    {
      title: { vi: "Đo bằng tokenizer đúng model", en: "Measure with the actual model tokenizer" }, kind: "recap",
      body: { vi: "Chạy BPE mẫu rồi thử Tokenizer của model bạn dùng. Đếm cả template đóng gói Message nếu model sử dụng.", en: "Run the BPE fixture and try the tokenizer for your own model. Include the message template in the count if the model uses one." },
      lines: [8, 9, 11, 13], watch: { focus: "Budget audit" }, verdict: "ac", fit: "all",
      scene: {
        ...state("your model", ["un", "opened", "red"], ["tmpl", "un", "opened", "red", "·", "·", "·", "·", "·", "out", "out", "out"], "count template too"),
        bpe: { text: "your model", cls: "is-active" },
        out0: { p: 1 }, out1: { p: 1 }, out2: { p: 1 }, fill: { p: 1 },
        pTmpl: { follow: "fill", at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay: 280, dur: 340, cls: "is-warn" },
        ...slots(1, ["un", "opened", "red", "·", "·", "·", "·", "·"], "is-active", 640, 0),
        c0: { text: "tmpl", cls: "is-warn", delay: 640, fx: { type: "pulse", delay: 0 } },
        ...slots(9, ["out", "out", "out"], "is-warn", 0, 0),
        budget: { text: "count template too", cls: "v-gt", delay: 900 },
      },
    },
  ],
};

// Highlight consecutive window slots, starting at slot `from`.
function slots(from: number, texts: string[], cls: string, delay: number, stagger: number) {
  return Object.fromEntries(texts.map((text, i) => [`c${from + i}`, { text, cls, delay: delay + i * stagger }]));
}

// Every changing text of a step: tokenizer, the three token tiles, the 12 window slots and the budget line.
function state(bpe: string, tokens: string[], cells: string[], budget: string) {
  const out: Record<string, { text: string }> = { bpe: { text: bpe }, budget: { text: budget } };
  tokens.forEach((text, i) => (out[`tok${i}`] = { text }));
  cells.forEach((text, i) => (out[`c${i}`] = { text }));
  return out;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("docA", { shape: shapes.doc({ title: "2 WORDS", label: "red blue", w: 160 }), x: -2.6, y: 0, shadow: true });
  scene.add("docB", { shape: shapes.doc({ title: "2 WORDS", label: "unopened red", w: 160 }), x: -2.6, y: 4.5, shadow: true });
  scene.add("bpe", { shape: shapes.entity({ icon: "table", title: "TOKENIZER", label: "BPE merges", w: 174 }), x: 2.6, y: 0, shadow: true });
  [1, 2.6, 4.2].forEach((x, i) => scene.add(`tok${i}`, { shape: shapes.tile({ icon: "token", label: "?" }), x, y: 5, shadow: true }));
  empty.forEach((label, i) => scene.add(`c${i}`, { shape: shapes.block({ label, w: 72, h: 34 }), x: ((i % 6) - 2.5) * 1.3, y: i < 6 ? 8.5 : 10.2, shadow: true }));
  scene.add("budget", { shape: shapes.pill({ text: "window = 12" }), x: 0, y: 11.6 });
  scene.link("inA", { from: "docA", to: "bpe", anchor: "center", arrow: true, bend: 0 });
  scene.link("inB", { from: "docB", to: "bpe", anchor: "center", arrow: true, bend: 0 });
  [0, 1, 2].forEach((i) => scene.link(`out${i}`, { from: "bpe", to: `tok${i}`, anchor: "center", arrow: true, bend: 0 }));
  scene.link("fill", { from: "tok0", to: "c1", anchor: "center", arrow: true, bend: 0 });
  scene.add("pA", { shape: shapes.packet({ text: "text" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("pB", { shape: shapes.packet({ text: "text" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("pFill", { shape: shapes.packet({ text: "tokens" }), x: 0, y: 0, o: 0, at: 0.5 });
  scene.add("pTmpl", { shape: shapes.packet({ text: "tmpl" }), x: 0, y: 0, o: 0, at: 0.5 });
}
