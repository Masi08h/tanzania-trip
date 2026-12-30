import type L from 'leaflet';

/** A trackpad pinch arrives as a wheel turn with Ctrl held, where 100 means e times bigger. This follows the fingers exactly. */
const PINCH = 1 / (100 * Math.LN2);
/** Two fingers sliding, or a mouse wheel: one notch is a bit under a level. */
const SCROLL = 1 / 120;
/** Some browsers count in lines or pages instead of pixels. */
const PIXELS_PER = [1, 20, 400];
/** How much of the way left to go each frame, so a mouse wheel glides too. */
const GLIDE = 0.35;
const CLOSE_ENOUGH = 0.004;
/** How long after the last movement the zoom is over. */
const REST = 140;

/** Leaflet's own way to zoom a frame at a time, as it does for a pinch on a phone. It isn't in its types. */
interface FrameZoom {
  _moveStart(zoomChanged: boolean, noMoveStart: boolean): void;
  _move(centre: L.LatLng, zoom: number): void;
  _moveEnd(zoomChanged: boolean): void;
  _stop(): void;
}
/** Safari sends pinches as its own event. */
type GestureEvent = UIEvent & { scale: number; clientX: number; clientY: number };

/** Zooming with a trackpad or a mouse wheel, smoothly and around the pointer. Replaces Leaflet's, which barely notices a pinch. */
export function wheelZoom(view: L.Map) {
  const box = view.getContainer();
  const frames = view as unknown as FrameZoom;
  let frame = 0;
  let rest: ReturnType<typeof setTimeout> | undefined;
  let zoom = 0;
  let goal = 0;
  let isMoving = false;
  let pointer: L.Point;
  let held: L.LatLng;

  const limit = (value: number) => Math.max(view.getMinZoom(), Math.min(view.getMaxZoom(), value));

  function begin(event: { clientX: number; clientY: number }) {
    pointer = view.mouseEventToContainerPoint(event as MouseEvent);
    if (!isMoving) {
      frames._stop();
      zoom = goal = view.getZoom();
      frames._moveStart(true, false);
      isMoving = true;
    }
    held = view.containerPointToLatLng(pointer);
    clearTimeout(rest);
    rest = setTimeout(() => { rest = undefined; }, REST);
    if (!frame) frame = requestAnimationFrame(step);
  }

  function step() {
    frame = 0;
    const left = goal - zoom;
    if (left) {
      zoom = Math.abs(left) < CLOSE_ENOUGH ? goal : zoom + left * GLIDE;
      // Keeps whatever is under the pointer where it is.
      const centre = view.project(held, zoom).subtract(pointer).add(view.getSize().divideBy(2));
      frames._move(view.unproject(centre, zoom), zoom);
    }
    if (zoom !== goal || rest !== undefined) frame = requestAnimationFrame(step);
    else end();
  }
  function end() {
    if (!isMoving) return;
    isMoving = false;
    frames._moveEnd(true);
  }

  const wheel = (event: WheelEvent) => {
    event.preventDefault();
    begin(event);
    goal = limit(goal - event.deltaY * PIXELS_PER[event.deltaMode] * (event.ctrlKey ? PINCH : SCROLL));
  };
  let startZoom = 0;
  const pinchStart = (event: Event) => { event.preventDefault(); begin(event as GestureEvent); startZoom = goal; };
  const pinch = (event: Event) => { event.preventDefault(); begin(event as GestureEvent); goal = limit(startZoom + Math.log2((event as GestureEvent).scale)); };

  view.scrollWheelZoom.disable();
  box.addEventListener('wheel', wheel, { passive: false });
  // An iPhone sends these too, but Leaflet already handles fingers on the screen.
  const isTouch = navigator.maxTouchPoints > 0;
  if (!isTouch) { box.addEventListener('gesturestart', pinchStart); box.addEventListener('gesturechange', pinch); }

  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(rest);
    box.removeEventListener('wheel', wheel);
    box.removeEventListener('gesturestart', pinchStart);
    box.removeEventListener('gesturechange', pinch);
  };
}
