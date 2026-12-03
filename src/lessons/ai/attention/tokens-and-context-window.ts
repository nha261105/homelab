import type { Lesson } from "../../../lib/types";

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
  steps: [
    {
      title: { vi: "Đếm theo Tokenizer", en: "Count with the tokenizer" }, kind: "problem",
      body: { vi: "Hai cụm đều có hai từ. BPE fixture học sẵn một số phép ghép ký tự để tìm Token.", en: "Both phrases have two words. The BPE fixture uses a fixed table of character merges to produce tokens." },
      lines: [1, 2, 3], watch: { focus: "2 words each" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Hai từ thành hai Token", en: "Encode the first phrase" }, kind: "concept",
      body: { vi: "\"red blue\" được mã hóa thành red và blue vì cả hai có trong bộ Token.", en: "\"red blue\" encodes as red and blue because both have complete merges." },
      lines: [4, 7, 8, 10, 11], watch: { focus: "red + blue" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Một từ tách thành hai mảnh", en: "Split a word into two pieces" }, kind: "step",
      body: { vi: "\"unopened red\" cho un, opened, red. Cùng số từ nhưng có ba Token.", en: "\"unopened red\" yields un, opened, and red. The word count is unchanged, but there are three tokens." },
      lines: [5, 10, 11], watch: { focus: "un + opened" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Để chỗ cho output", en: "Reserve space for output" }, kind: "answer",
      body: { vi: "Với cửa sổ giả định 12 và giữ ba Token cho output, tối đa còn chín cho prompt, lịch sử và đoạn truy hồi.", en: "In a 12-token fixture window, reserving three for generation leaves nine for the prompt, history, and retrieved context." },
      lines: [12, 13], watch: { focus: "9 input tokens" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        e01: { p: 1 },
        e12: { p: 1 },
        e23: { p: 1, from: { p: 0 }, dur: 500 },
      },
    },
    {
      title: { vi: "Đo bằng tokenizer đúng model", en: "Measure with the actual model tokenizer" }, kind: "recap",
      body: { vi: "Chạy BPE mẫu rồi thử Tokenizer của model bạn dùng. Đếm cả template đóng gói Message nếu model sử dụng.", en: "Run the BPE fixture and try the tokenizer for your own model. Include the message template in the count if the model uses one." },
      lines: [8, 9, 11, 13], watch: { focus: "Budget audit" }, verdict: "ac", fit: "all",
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
  scene.add("n0", { shape: shapes.block({ label: "2 words each", w: 122, h: 40 }), x: -1.65, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "red + blue", w: 104, h: 40 }), x: 1.65, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "un + opened", w: 113, h: 40 }), x: 1.65, y: 2.5, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "9 input tokens", w: 140, h: 40 }), x: -1.65, y: 2.5, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Budget audit", w: 122, h: 40 }), x: 0, y: 5, shadow: true });
  scene.link("e01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("e12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("e23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("e34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
