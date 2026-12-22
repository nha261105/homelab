import type { Lesson } from "../../../lib/types";

const draw = (delay = 0, cls = "") => ({ p: 1, from: { p: 0 }, delay, dur: 420, cls });
const go = (follow: string, cls: string, delay = 0) => ({ follow, at: 0.55, from: { at: 0.14, o: 0 }, o: 1, delay, dur: 420, cls });
const send = (follow: string, cls = "is-active") => ({ follow, at: 0.95, from: { at: 0.14, o: 1 }, o: 0, dur: 300, cls });
// the three v1 pods never change: they keep serving through the failed rollout and the undo
const v1 = () => ({
  p1: { cls: "is-good", sub: "Ready" }, p2: { cls: "is-good", sub: "Ready" }, p3: { cls: "is-good", sub: "Ready" },
  own1: { p: 1 }, own2: { p: 1 }, own3: { p: 1 },
});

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
        ...v1(),
        kubectl: { cls: "is-active", text: "create" },
        deploy: { text: "nginx:1.28" },
        p4: { o: 0, sub: "" },
        registry: { o: 0.58 },
        cmd: draw(),
        pCmd: { ...go("cmd", "is-active", 200), text: "× 3" },
      },
    },
    {
      title: { vi: "Tạo revision mới", en: "Create a new revision" }, kind: "concept",
      body: { vi: "Đổi image sang tag thử nghiệm không tồn tại để tạo revision lỗi.", en: "Switch to a nonexistent demo image tag to create a failed revision." },
      lines: [3], watch: { state: "Start v2" }, verdict: "run", fit: "all",
      scene: {
        ...v1(),
        kubectl: { cls: "is-active", text: "set image" },
        deploy: { cls: "is-active", text: "nginx:missing", delay: 420 },
        p4: { cls: "is-active", sub: "creating", o: 1, from: { o: 0, z: 1 }, delay: 640, dur: 380, ease: "drop", land: true },
        cmd: { p: 1 },
        pCmd: { ...go("cmd", "is-active"), text: "v2" },
        own4: draw(560),
      },
    },
    {
      title: { vi: "Đọc tình trạng rollout", en: "Inspect rollout status" }, kind: "step",
      body: { vi: "Pod mới không Ready vì không pull được image. Lệnh status timeout, và get pods cho thấy tình trạng cụ thể.", en: "The new pod is not ready because its image cannot be pulled. The status command times out and get pods shows the state." },
      lines: [4, 5], watch: { state: "Pod not Ready" }, verdict: "run", fit: "all",
      scene: {
        ...v1(),
        kubectl: { cls: "is-warn", text: "get pods", delay: 900 },
        deploy: { cls: "is-warn", text: "nginx:missing" },
        p4: { cls: "is-bad", sub: "ImagePullBackOff", o: 1, delay: 640, fx: "shake" },
        registry: { cls: "is-warn", delay: 300 },
        own4: { p: 1 },
        pull: draw(),
        notFound: draw(300, "v-lt"),
        pPull: send("pull"),
        p404: go("notFound", "is-bad", 420),
        status: draw(640, "v-lt"),
        pStatus: { ...go("status", "is-bad", 700), text: "timeout" },
      },
    },
    {
      title: { vi: "Quay lại revision cũ", en: "Roll back the revision" }, kind: "answer",
      body: { vi: "rollout undo khôi phục Pod template trước. Chờ rollout status báo thành công.", en: "rollout undo restores the previous pod template. Wait for rollout status to report success." },
      lines: [6, 7], watch: { state: "Undo → v1" }, verdict: "ac", fit: "all",
      scene: {
        ...v1(),
        kubectl: { cls: "is-active", text: "rollout undo" },
        deploy: { cls: "is-good", text: "nginx:1.28", delay: 300 },
        p4: { cls: "is-out", sub: "removed", o: 0.4, delay: 420 },
        registry: { o: 0.58 },
        cmd: draw(),
        pCmd: { ...send("cmd"), text: "undo" },
        status: draw(420, "v-eq"),
        pStatus: { ...go("status", "is-good", 480), text: "done" },
      },
    },
    {
      title: { vi: "Đối chiếu image sau phục hồi", en: "Verify the restored image" }, kind: "recap",
      body: { vi: "Đọc image trong Deployment, kết quả cần là nginx:1.28. Chạy từng lệnh để bước timeout không bỏ qua lệnh rollback.", en: "Read the deployment image; it should be nginx:1.28. Run each command separately so the expected timeout does not skip rollback." },
      lines: [8], watch: { state: "Image check" }, verdict: "ac", fit: "all",
      scene: {
        ...v1(),
        kubectl: { cls: "is-active", text: "get image" },
        deploy: { cls: "is-good", text: "nginx:1.28" },
        p4: { o: 0, sub: "" },
        registry: { o: 0.58 },
        cmd: draw(),
        pCmd: { ...send("cmd"), text: "get" },
        status: draw(420, "v-eq"),
        pStatus: { ...go("status", "is-good", 480), text: "1.28" },
      },
    },
  ],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setup(scene: any, shapes: any) {
  scene.add("kubectl", { shape: shapes.entity({ icon: "terminal", title: "KUBECTL", label: "create", w: 168 }), x: -4.8, y: 0, shadow: true });
  scene.add("deploy", { shape: shapes.entity({ icon: "layers", title: "DEPLOYMENT", label: "nginx:1.28", w: 178 }), x: 0, y: 0, shadow: true });
  scene.add("registry", { shape: shapes.entity({ icon: "cloud", title: "REGISTRY", label: "nginx", w: 150 }), x: 4.8, y: 0, shadow: true });
  scene.add("p1", { shape: shapes.tile({ icon: "container", label: "v1", sub: "Ready" }), x: -3.4, y: 6.5, shadow: true });
  scene.add("p2", { shape: shapes.tile({ icon: "container", label: "v1", sub: "Ready" }), x: -1.7, y: 6.5, shadow: true });
  scene.add("p3", { shape: shapes.tile({ icon: "container", label: "v1", sub: "Ready" }), x: 0, y: 6.5, shadow: true });
  scene.add("p4", { shape: shapes.tile({ icon: "container", label: "v2", sub: "" }), x: 4.8, y: 6.5, o: 0, shadow: true });
  for (const i of [1, 2, 3, 4]) scene.link(`own${i}`, { from: "deploy", to: `p${i}`, anchor: "center", arrow: true, bend: 0 });
  scene.link("cmd", { from: "kubectl", to: "deploy", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("status", { from: "deploy", to: "kubectl", anchor: "center", arrow: true, bend: 0.16 });
  scene.link("pull", { from: "p4", to: "registry", anchor: "center", arrow: true, bend: 0.4 });
  scene.link("notFound", { from: "registry", to: "p4", anchor: "center", arrow: true, bend: 0.4 });
  scene.add("pCmd", { shape: shapes.packet({ text: "× 3", icon: "terminal" }), o: 0, at: 0.5 });
  scene.add("pPull", { shape: shapes.packet({ text: "pull" }), o: 0, at: 0.5 });
  scene.add("p404", { shape: shapes.packet({ text: "404" }), o: 0, at: 0.5 });
  scene.add("pStatus", { shape: shapes.packet({ text: "timeout" }), o: 0, at: 0.5 });
}
