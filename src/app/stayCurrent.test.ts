import { afterEach, expect, test, vi } from 'vitest';
import { stayCurrent } from './stayCurrent';

afterEach(() => { document.body.replaceChildren(); Reflect.deleteProperty(navigator, 'serviceWorker'); });

function phone(controller: object | null) {
  const worker = Object.assign(new EventTarget(), { controller, getRegistration: async () => undefined });
  Object.defineProperty(navigator, 'serviceWorker', { value: worker, configurable: true });
  const reload = vi.fn();
  stayCurrent(reload);
  return { reload, update: () => worker.dispatchEvent(new Event('controllerchange')) };
}

test('switches to a new version, but not on a first visit', () => {
  const returning = phone({});
  returning.update();
  expect(returning.reload).toHaveBeenCalledOnce();
  const first = phone(null);
  first.update();
  expect(first.reload).not.toHaveBeenCalled();
});

test('waits while a card is open', () => {
  const { reload, update } = phone({});
  const card = document.createElement('dialog');
  card.setAttribute('open', '');
  document.body.append(card);
  update();
  expect(reload).not.toHaveBeenCalled();
  card.remove();
  document.dispatchEvent(new Event('visibilitychange'));
  expect(reload).toHaveBeenCalledOnce();
});
