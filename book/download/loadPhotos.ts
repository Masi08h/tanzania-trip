/** How many photos to ask Wikimedia for at the same time, and how long to leave between them, in seconds. */
const AT_ONCE = 2;
const BETWEEN = 0.15;
/** Wikimedia refuses for a while if one person asks for a lot. These are the breaks to take then, in seconds, before giving up. */
const BREAKS = [10, 20, 40, 60];

const wait = (seconds: number) => new Promise((resolve) => { setTimeout(resolve, seconds * 1000); });

interface LoadOptions {
  /** With no picture, it couldn't be loaded. */
  onPhoto: (link: string, picture?: ImageBitmap) => Promise<void>;
  onBreak?: (isOnBreak: boolean) => void;
}

/** Loads photos a few at a time. When they're refused, everything waits, and then carries on where it stopped. */
export async function loadPhotos(links: string[], { onPhoto, onBreak }: LoadOptions) {
  const waiting = [...links];
  let breaksInARow = 0;
  let hasGivenUp = false;
  let onBreakUntil: Promise<void> | undefined;

  const takeBreak = async () => {
    onBreak?.(true);
    await wait(BREAKS[breaksInARow++]);
    onBreakUntil = undefined;
    onBreak?.(false);
  };

  async function loadInTurn() {
    while (waiting.length > 0) {
      await onBreakUntil;
      const link = waiting.shift();
      if (link === undefined) return;
      const answer = hasGivenUp ? undefined : await fetch(link).catch(() => undefined);
      if (answer?.ok) {
        breaksInARow = 0;
        await onPhoto(link, await createImageBitmap(await answer.blob()));
      } else if (hasGivenUp || answer?.status === 404) await onPhoto(link);
      else {
        waiting.unshift(link);
        if (onBreakUntil === undefined && breaksInARow === BREAKS.length) hasGivenUp = true;
        else onBreakUntil ??= takeBreak();
      }
      await wait(BETWEEN);
    }
  }
  await Promise.all(Array.from({ length: AT_ONCE }, loadInTurn));
}
