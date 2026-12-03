import type { Lesson } from "../../../lib/types";

export const lesson: Lesson = {
  track: "swe", topic: "deployment", slug: "rolling-release",
  title: { vi: "Rolling Update và Rollback", en: "Rolling updates and rollback" },
  added: "2026-11-29",
  summary: { vi: "Dùng cluster lab. Deployment có ba Pod Nginx bản v1 và rollout hoàn tất.", en: "Use a lab cluster. The deployment has three v1 Nginx pods and a completed rollout." },
  level: "hard", minutes: 8, time: "Deployment", memory: "kubectl",
  goal: { vi: "Đối chiếu <code>Undo → v1</code>.", en: "Verify <code>Undo → v1</code>." },
  codeLang: "Shell",
  code: [
    "kubectl create deployment orders-rollout --image=nginx:1.28 --replicas=3",
    "kubectl rollout status deployment/orders-rollout --timeout=120s",
    "kubectl set image deployment/orders-rollout nginx=nginx:missing-demo-tag",
    "kubectl rollout status deployment/orders-rollout --timeout=20s",
    "kubectl get pods -l app=orders-rollout",
    "kubectl rollout undo deployment/orders-rollout",
    "kubectl rollout status deployment/orders-rollout --timeout=120s",
    "kubectl get deployment orders-rollout -o jsonpath='{.spec.template.spec.containers[0].image}'",
  ],
  watch: [{ key: "state", label: { vi: "Đang xét", en: "In focus" } }],
  practice: [
    { src: "Kubernetes", name: "Deployments", lv: "★☆☆", url: "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" },
  ],
  sceneOptions: { unit: 62 },
  steps: [
    {
      title: { vi: "Dựng bản đang chạy", en: "Start with a live revision" }, kind: "problem",
      body: { vi: "Dùng cluster lab. Deployment có ba Pod Nginx bản v1 và rollout hoàn tất.", en: "Use a lab cluster. The deployment has three v1 Nginx pods and a completed rollout." },
      lines: [1, 2], watch: { state: "v1 × 3" }, verdict: "run", fit: "all",
      scene: {
        n0: { cls: "is-active" },
        n1: { o: 0.58 },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
      },
    },
    {
      title: { vi: "Tạo revision mới", en: "Create a new revision" }, kind: "concept",
      body: { vi: "Đổi image sang tag thử nghiệm không tồn tại để tạo revision lỗi.", en: "Switch to a nonexistent demo image tag to create a failed revision." },
      lines: [3], watch: { state: "Start v2" }, verdict: "run", fit: "all",
      scene: {
        n1: { cls: "is-active" },
        n2: { o: 0.58 },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đọc tình trạng rollout", en: "Inspect rollout status" }, kind: "step",
      body: { vi: "Pod mới không Ready vì không pull được image. Lệnh status timeout, và get pods cho thấy tình trạng cụ thể.", en: "The new pod is not ready because its image cannot be pulled. The status command times out and get pods shows the state." },
      lines: [4, 5], watch: { state: "Pod not Ready" }, verdict: "run", fit: "all",
      scene: {
        n2: { cls: "is-active" },
        n3: { o: 0.58 },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Quay lại revision cũ", en: "Roll back the revision" }, kind: "answer",
      body: { vi: "rollout undo khôi phục Pod template trước. Chờ rollout status báo thành công.", en: "rollout undo restores the previous pod template. Wait for rollout status to report success." },
      lines: [6, 7], watch: { state: "Undo → v1" }, verdict: "ac", fit: "all",
      scene: {
        n3: { cls: "is-good" },
        n4: { o: 0.58 },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
    {
      title: { vi: "Đối chiếu image sau phục hồi", en: "Verify the restored image" }, kind: "recap",
      body: { vi: "Đọc image trong Deployment, kết quả cần là nginx:1.28. Chạy từng lệnh để bước timeout không bỏ qua lệnh rollback.", en: "Read the deployment image; it should be nginx:1.28. Run each command separately so the expected timeout does not skip rollback." },
      lines: [8], watch: { state: "Image check" }, verdict: "ac", fit: "all",
      scene: {
        n4: { cls: "is-good" },
        edge01: { p: 1 },
        edge12: { p: 1 },
        edge23: { p: 1 },
        edge34: { p: 1, from: { p: 0 }, dur: 450 },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("n0", { shape: shapes.block({ label: "v1 × 3", w: 76, h: 38 }), x: -1.58, y: 0, shadow: true });
  scene.add("n1", { shape: shapes.block({ label: "Start v2", w: 96, h: 38 }), x: 1.58, y: 0, shadow: true });
  scene.add("n2", { shape: shapes.block({ label: "Pod not Ready", w: 146, h: 38 }), x: 1.58, y: 2.55, shadow: true });
  scene.add("n3", { shape: shapes.block({ label: "Undo → v1", w: 106, h: 38 }), x: -1.58, y: 2.55, shadow: true });
  scene.add("n4", { shape: shapes.block({ label: "Image check", w: 126, h: 38 }), x: 0, y: 5.05, shadow: true });
  scene.link("edge01", { from: "n0", to: "n1", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge12", { from: "n1", to: "n2", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge23", { from: "n2", to: "n3", anchor: "center", arrow: true, bend: 0 });
  scene.link("edge34", { from: "n3", to: "n4", anchor: "center", arrow: true, bend: 0 });
}
