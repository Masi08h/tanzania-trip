import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from 'react';
import { minutesOf, timeOf } from '../../lib/dates';
import type { Entry } from '../../lib/slots';

/** Things land on quarter hours. */
const STEP = 15;
const SHORTEST = 30;
const DAY = 24 * 60;
/** How long a finger has to rest on something before it can be dragged, so scrolling never moves anything. */
const HOLD = 350;
/** How far a mouse has to move before it's a drag, and a resting finger may wobble, in pixels. */
const WOBBLE = 6;
/** Dragging this close to the top or bottom scrolls the page. */
const EDGE = 56;

export interface Dragged {
  id: string;
  mode: 'move' | 'resize';
  date: string;
  time: string;
  length: number;
}

interface GridDragOptions {
  /** The element whose children are the day columns. */
  columns: RefObject<HTMLElement | null>;
  days: string[];
  firstHour: number;
  onDrop: (entry: Entry, to: Dragged) => void;
}

const snap = (minutes: number) => Math.round(minutes / STEP) * STEP;
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

/** Dragging things around the time grid: straight away with a mouse, after a short hold with a finger. */
export function useGridDrag({ columns, days, firstHour, onDrop }: GridDragOptions) {
  const [dragged, setDragged] = useState<Dragged | null>(null);
  const isDragging = useRef(false);
  /** Stops the click that follows a drag from opening the thing that was dropped. */
  const justDropped = useRef(false);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);

  // A page can only be kept from scrolling under a finger by a listener that's there from the start.
  useEffect(() => {
    const box = columns.current;
    const hold = (event: TouchEvent) => { if (isDragging.current) event.preventDefault(); };
    box?.addEventListener('touchmove', hold, { passive: false });
    return () => box?.removeEventListener('touchmove', hold);
  }, [columns]);

  function start(event: ReactPointerEvent, entry: Entry, mode: Dragged['mode']) {
    if (event.button !== 0 || stop.current) return;
    const box = columns.current!;
    const { pointerId, clientX, clientY, pointerType } = event;
    const startsAt = minutesOf(entry.time);
    const at = (x: number, y: number) => {
      const area = box.getBoundingClientRect();
      const hour = (box.firstElementChild as HTMLElement).getBoundingClientRect().height / Number(box.dataset.hours);
      return { minutes: firstHour * 60 + ((y - area.top) / hour) * 60, day: clamp(Math.floor(((x - area.left) / area.width) * days.length), 0, days.length - 1) };
    };
    /** Where on the thing it was picked up, so it doesn't jump. */
    const grip = at(clientX, clientY).minutes - (mode === 'move' ? startsAt : startsAt + entry.length);
    let latest: Dragged = { id: entry.id, mode, date: entry.date, time: entry.time, length: entry.length };

    const begin = () => {
      isDragging.current = true;
      setDragged(latest);
      if (pointerType !== 'mouse') navigator.vibrate?.(10);
    };
    const holding = pointerType === 'mouse' ? undefined : setTimeout(begin, HOLD);

    const move = (next: PointerEvent) => {
      if (next.pointerId !== pointerId) return;
      if (!isDragging.current) {
        if (Math.hypot(next.clientX - clientX, next.clientY - clientY) < WOBBLE) return;
        if (pointerType !== 'mouse') return end();
        begin();
      }
      const { minutes, day } = at(next.clientX, next.clientY);
      latest = mode === 'move'
        ? { ...latest, date: days[day], time: timeOf(clamp(snap(minutes - grip), 0, DAY - SHORTEST)) }
        : { ...latest, length: clamp(snap(minutes - grip) - startsAt, SHORTEST, DAY - startsAt) };
      setDragged(latest);
      const scroller = box.closest('.scroll');
      const view = scroller?.getBoundingClientRect();
      if (view && next.clientY < view.top + EDGE) scroller!.scrollBy(0, -12);
      else if (view && next.clientY > view.bottom - EDGE) scroller!.scrollBy(0, 12);
    };
    const drop = (next: PointerEvent) => {
      if (next.pointerId !== pointerId) return;
      const wasDragging = isDragging.current;
      end();
      if (!wasDragging) return;
      justDropped.current = true;
      setTimeout(() => { justDropped.current = false; });
      if (latest.date !== entry.date || latest.time !== entry.time || latest.length !== entry.length) onDrop(entry, latest);
    };
    const cancel = (next: KeyboardEvent | PointerEvent) => { if (!('key' in next) || next.key === 'Escape') end(); };
    function end() {
      clearTimeout(holding);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', drop);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('keydown', cancel);
      isDragging.current = false;
      stop.current = null;
      setDragged(null);
    }
    stop.current = end;
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', drop);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('keydown', cancel);
  }

  return { dragged, start, isBusy: () => isDragging.current || justDropped.current };
}
