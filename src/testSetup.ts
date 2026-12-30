import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';

// The test browser doesn't implement modal dialogs, so open and close them by hand.
// The database tests run without a browser at all.
if (typeof window !== 'undefined') {
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
  beforeEach(() => { window.location.hash = ''; });
}
afterEach(cleanup);
