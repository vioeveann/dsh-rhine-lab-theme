import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const SKINS = ['rhine-lab', 'rhine-lab-lumen'];
const cssOf = skin => readFileSync(resolve('skins', skin, 'skin.css'), 'utf8');

// The Host re-keys an accepted steering message onto a durable row whose flow
// kind is "steering"; the submission echo hook and the pending hook disappear at
// that point, so a selector that only matches those two loses the bubble on any
// re-render (scrolling, switching Sessions, reloading).
const USER_ROW = ':is([data-chat-flow-kind="user"],[data-chat-flow-kind="steering"],[data-submission-echo],[data-pending-steering])';
const LEGACY_USER_ROW = ':is([data-chat-flow-kind="user"],[data-submission-echo],[data-pending-steering])';

for (const skin of SKINS) {
  test(`${skin}: an accepted steering row keeps the themed user bubble`, () => {
    const css = cssOf(skin);
    assert.equal(css.split(USER_ROW).length - 1, 3, 'row paint, bubble fill and corner marker must all match steering rows');
    assert.equal(css.includes(LEGACY_USER_ROW), false, 'the pre-1.0.3 selector must be gone');
  });

  test(`${skin}: the recommended badge label never shares its background color`, () => {
    const css = cssOf(skin);
    const light = css.match(/:root,\s*body\s*\{([^}]+)\}/)[1];
    const dark = css.match(/body\[data-ds-dark-theme\]\s*\{([^}]+)\}/)[1];
    for (const [mode, block] of [['light', light], ['dark', dark]]) {
      const bg = block.match(/--dsw-specific-sidebar-nav-item-active-accent:\s*(#[A-Fa-f\d]{3,8})/)?.[1];
      const fg = block.match(/--dsw-alias-button-info-fill:\s*(#[A-Fa-f\d]{3,8})/)?.[1];
      assert.ok(bg && fg, `${mode}: badge background and label colors must both be set`);
      assert.notEqual(bg.toLowerCase(), fg.toLowerCase(), `${mode}: same color on both renders the badge as a solid block`);
      assert.match(bg, /^#[A-Fa-f\d]{8}$/, `${mode}: the badge background must stay a tint`);
    }
  });
}
