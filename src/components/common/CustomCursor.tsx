import { useEffect, useMemo, useRef, useState } from "react";

type CoinKind = "copper" | "silver" | "gold" | "platinum";

interface CoinNode {
  x: number;
  y: number;
}

const TRAIL_LENGTH = 15;
const COIN_TYPES: CoinKind[] = ["copper", "silver", "gold", "platinum"];

const createInitialNodes = (): CoinNode[] =>
  Array.from({ length: TRAIL_LENGTH }, () => ({
    x: -120,
    y: -120
  }));

const lerp = (current: number, target: number, factor: number): number => current + (target - current) * factor;

export const CustomCursor = (): JSX.Element | null => {
  const [enabled, setEnabled] = useState<boolean>(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const nodesRef = useRef<(HTMLDivElement | null)[]>([]);
  const trailRef = useRef<CoinNode[]>(createInitialNodes());
  const cursorRef = useRef<CoinNode>({ x: -120, y: -120 });
  const runningRef = useRef<boolean>(false);
  const pressedRef = useRef<boolean>(false);
  const frameRef = useRef<number | null>(null);

  const coinKinds = useMemo<CoinKind[]>(
    () => Array.from({ length: TRAIL_LENGTH }, (_, index) => COIN_TYPES[index % COIN_TYPES.length]),
    []
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(pointer: fine)");
    const updateEnabled = (): void => {
      setEnabled(mediaQuery.matches);
    };

    updateEnabled();
    mediaQuery.addEventListener("change", updateEnabled);
    return () => mediaQuery.removeEventListener("change", updateEnabled);
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove("custom-cursor-enabled");
      return;
    }

    document.documentElement.classList.add("custom-cursor-enabled");

    const renderTrail = (timestamp: number): void => {
      const trail = trailRef.current;
      const cursor = cursorRef.current;

      trail[0].x = lerp(trail[0].x, cursor.x, 0.36);
      trail[0].y = lerp(trail[0].y, cursor.y, 0.36);

      for (let index = 1; index < trail.length; index += 1) {
        const previous = trail[index - 1];
        const current = trail[index];
        const lag = Math.max(0.18, 0.34 - index * 0.012);

        current.x = lerp(current.x, previous.x, lag);
        current.y = lerp(current.y, previous.y, lag);
      }

      for (let index = 0; index < trail.length; index += 1) {
        const nodeElement = nodesRef.current[index];
        if (!nodeElement) {
          continue;
        }

        const current = trail[index];
        const spin = (timestamp * 0.42 + index * 20) % 360;
        const shrink = 1 - index * 0.045;
        const clampedScale = Math.max(0.32, shrink);
        const opacity = Math.max(0.2, 1 - index * 0.065);
        const pressScale = pressedRef.current ? 0.9 : 1;

        nodeElement.style.transform = `translate3d(${current.x}px, ${current.y}px, 0) rotate(${spin}deg) scale(${clampedScale * pressScale})`;
        nodeElement.style.opacity = `${opacity}`;
      }

      frameRef.current = window.requestAnimationFrame(renderTrail);
    };

    const handleMouseMove = (event: MouseEvent): void => {
      cursorRef.current = { x: event.clientX, y: event.clientY };
      if (!runningRef.current) {
        runningRef.current = true;
        rootRef.current?.classList.add("is-visible");
      }
    };

    const handleMouseDown = (): void => {
      pressedRef.current = true;
      rootRef.current?.classList.add("is-pressed");
    };

    const handleMouseUp = (): void => {
      pressedRef.current = false;
      rootRef.current?.classList.remove("is-pressed");
    };

    const handleMouseLeave = (): void => {
      rootRef.current?.classList.remove("is-visible");
    };

    const handleMouseEnter = (): void => {
      if (runningRef.current) {
        rootRef.current?.classList.add("is-visible");
      }
    };

    const handleBlur = (): void => {
      pressedRef.current = false;
      rootRef.current?.classList.remove("is-pressed");
      rootRef.current?.classList.remove("is-visible");
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("mouseenter", handleMouseEnter);
    window.addEventListener("blur", handleBlur);

    frameRef.current = window.requestAnimationFrame(renderTrail);

    return () => {
      document.documentElement.classList.remove("custom-cursor-enabled");
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("mouseenter", handleMouseEnter);
      window.removeEventListener("blur", handleBlur);

      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
    };
  }, [enabled]);

  if (!enabled) {
    return null;
  }

  return (
    <div ref={rootRef} className="custom-cursor-coin-trail" aria-hidden>
      {coinKinds.map((kind, index) => (
        <div
          key={`${kind}-${index}`}
          ref={(element) => {
            nodesRef.current[index] = element;
          }}
          className={`coin-node coin-${kind}`}
        >
          <span className="coin-core" />
          <span className="coin-shine" />
        </div>
      ))}
    </div>
  );
};

