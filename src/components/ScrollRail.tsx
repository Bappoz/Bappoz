import { useEffect, useRef, type PointerEvent } from "react";
import { useMedia } from "../lib/scroll";

/**
 * Barra de rolagem própria, sem trilho, na cor do trecho que está atrás dela.
 * Só entra com mouse; no toque e no alto contraste fica a nativa. O teclado rola a página como sempre.
 */
export default function ScrollRail() {
  const fine = useMedia("(hover: hover) and (pointer: fine) and (forced-colors: none)");
  return fine ? <Rail /> : null;
}

function Rail() {
  const rail = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);
  const grab = useRef(0);
  const measure = () => {
    const page = document.documentElement.scrollHeight;
    const view = window.innerHeight;
    const track = rail.current!.clientHeight;
    const size = Math.max(56, (view / page) * track);
    return { size, room: track - size, far: Math.max(1, page - view) };
  };
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.rail = "";
    let raf = 0;
    const paint = () => {
      raf = 0;
      const { size, room, far } = measure();
      const y = (window.scrollY / far) * room;
      rail.current!.hidden = far <= 1;
      thumb.current!.style.height = `${size}px`;
      thumb.current!.style.transform = `translateY(${y}px)`;
      const middle = rail.current!.offsetTop + y + size / 2;
      let ink = "";
      for (const el of document.querySelectorAll<HTMLElement>("[data-nav-ink], [data-rail-ink]")) {
        const r = el.getBoundingClientRect();
        if (r.top <= middle && r.bottom > middle) ink = el.dataset.railInk ?? el.dataset.navInk!;
      }
      if (ink) thumb.current!.style.color = ink;
    };
    const ask = () => (raf ||= requestAnimationFrame(paint));
    paint();
    const observer = new ResizeObserver(ask);
    observer.observe(document.body);
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      delete root.dataset.rail;
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);
  const drag = (e: PointerEvent) => {
    const { room, far } = measure();
    const y = e.clientY - rail.current!.offsetTop - grab.current;
    window.scrollTo({ top: (y / room) * far, behavior: "instant" });
  };
  return (
    <div
      className="rail"
      ref={rail}
      aria-hidden="true"
      onPointerDown={(e) => {
        if (e.button) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        const box = thumb.current!.getBoundingClientRect();
        const inside = e.clientY >= box.top && e.clientY <= box.bottom;
        grab.current = inside ? e.clientY - box.top : box.height / 2;
        rail.current!.dataset.drag = "";
        if (!inside) drag(e);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && drag(e)}
      onLostPointerCapture={() => delete rail.current!.dataset.drag}
    >
      <div ref={thumb} />
    </div>
  );
}
