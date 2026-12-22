import { useRef, useEffect, useState } from "react";
import { type MotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useTranslation } from "react-i18next";
import { asset } from "../lib/utils";
import { createRenderer } from "./render";

export default function Model({
  lab,
  progress,
  manual,
}: {
  lab: boolean;
  progress: MotionValue<number>;
  manual: number | null;
}) {
  const el = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const reduce = useReducedMotion();
  const [degrees, setDegrees] = useState(0);
  const position = useSpring(0, {
    stiffness: 210,
    damping: 29,
    restDelta: 0.0005,
  });
  useEffect(() => {
    const update = () => {
      const target = manual ?? (reduce ? 0 : progress.get());
      if (reduce) position.jump(target);
      else position.set(target);
    };
    update();
    return progress.on("change", update);
  }, [progress, position, manual, reduce]);
  const offset = useRef(0);
  const drag = useRef<number | null>(null);
  const draw = useRef<() => void>(() => {});
  const { t } = useTranslation();
  useEffect(() => {
    const canvas = el.current!;
    let renderer: ReturnType<typeof createRenderer>;
    let frame = 0,
      visible = false;
    function render() {
      frame = 0;
      if (!visible || !renderer) return;
      const v = position.get();
      renderer.draw(
        -0.58 + v * 1.26 + offset.current,
        (lab ? 0.8 : 0.76) - v * 0.31,
        (lab ? 0.08 : 0.122) + v * 0.549,
      );
      setReady(true);
    }
    function request() {
      if (!frame && visible) frame = requestAnimationFrame(render);
    }
    function init() {
      try {
        renderer = createRenderer(canvas, lab);
        request();
      } catch {
        setReady(false);
      }
    }
    const lost = (e: Event) => {
      e.preventDefault();
      setReady(false);
      renderer = undefined;
    };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", init);
    const resize = new ResizeObserver(([entry]) => {
      const size = Math.min(
        1560,
        Math.round(entry.contentRect.width * Math.min(devicePixelRatio, 2)),
      );
      if (size > 0 && canvas.width !== size) {
        canvas.width = canvas.height = size;
        request();
      }
    });
    const observe = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) request();
    });
    resize.observe(canvas);
    observe.observe(canvas);
    init();
    draw.current = request;
    const stop = position.on("change", request);
    return () => {
      stop();
      cancelAnimationFrame(frame);
      renderer?.dispose();
      resize.disconnect();
      observe.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", init);
    };
  }, [lab, position]);
  function turn(n: number) {
    offset.current = n;
    setDegrees(Math.round(((((n * 180) / Math.PI) % 360) + 360) % 360));
    draw.current();
  }
  return (
    <div className="model">
      <img
        src={asset(lab ? "optic.webp" : "core.webp")}
        width="1200"
        height="1200"
        aria-hidden={ready}
        alt={t(lab ? "orbit.camera" : "orbit.chip")}
        style={{ opacity: ready ? 0 : 1 }}
      />
      <canvas
        ref={el}
        style={{ opacity: ready ? 1 : 0 }}
        tabIndex={ready ? 0 : -1}
        aria-label={t("orbit.drag")}
        role="slider"
        aria-valuemin={0}
        aria-valuemax={360}
        aria-hidden={!ready}
        aria-valuenow={degrees}
        onPointerDown={(e) => {
          drag.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onLostPointerCapture={() => (drag.current = null)}
        onPointerMove={(e) => {
          if (drag.current !== null) {
            turn(offset.current + (e.clientX - drag.current) * 0.012);
            drag.current = e.clientX;
          }
        }}
        onDoubleClick={() => turn(0)}
        onKeyDown={(e) => {
          if (["ArrowRight", "ArrowLeft", "Home"].includes(e.key)) {
            e.preventDefault();
            turn(
              e.key === "Home"
                ? 0
                : offset.current + (e.key === "ArrowLeft" ? -0.18 : 0.18),
            );
          }
        }}
      />
    </div>
  );
}
