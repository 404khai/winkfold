"use client";

import { useEffect, useRef, type ReactNode } from "react";

const FADE_WIDTH = 40;

// One scrolling row: reveal the current pack and fade only the edges that hide more packs.
export default function PackShelfTrack({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const active = track.querySelector<HTMLElement>("[aria-current='page']");
    if (active) {
      const trackBox = track.getBoundingClientRect();
      const activeBox = active.getBoundingClientRect();
      if (activeBox.right > trackBox.right - FADE_WIDTH || activeBox.left < trackBox.left + FADE_WIDTH) {
        track.scrollLeft += activeBox.left - trackBox.left - (trackBox.width - activeBox.width) / 2;
      }
    }

    const syncEdges = () => {
      const max = track.scrollWidth - track.clientWidth;
      track.dataset.fadeStart = track.scrollLeft > 1 ? "true" : "false";
      track.dataset.fadeEnd = track.scrollLeft < max - 1 ? "true" : "false";
    };
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      const max = track.scrollWidth - track.clientWidth;
      const canMove = event.deltaY > 0 ? track.scrollLeft < max - 1 : track.scrollLeft > 1;
      if (!canMove) return;
      event.preventDefault();
      track.scrollLeft += event.deltaY;
    };

    syncEdges();
    const resize = new ResizeObserver(syncEdges);
    resize.observe(track);
    track.addEventListener("scroll", syncEdges, { passive: true });
    track.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      resize.disconnect();
      track.removeEventListener("scroll", syncEdges);
      track.removeEventListener("wheel", onWheel);
    };
  }, []);

  return (
    <ul ref={trackRef} className="wf-lib-pack-shelf">
      {children}
    </ul>
  );
}
