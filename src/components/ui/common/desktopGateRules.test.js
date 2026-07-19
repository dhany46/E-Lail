import test from 'node:test';
import assert from 'node:assert/strict';
import {
    MOBILE_BREAKPOINT,
    shouldRenderMobileApp
} from './desktopGateRules.js';

test('renders the mobile app below the shared 1024px breakpoint', () => {
    assert.equal(MOBILE_BREAKPOINT, 1024);
    assert.equal(shouldRenderMobileApp({ viewportWidth: 1023, mobileUserAgent: false }), true);
    assert.equal(shouldRenderMobileApp({ viewportWidth: 1024, mobileUserAgent: false }), false);
});

test('mobile user agents render the app regardless of viewport width', () => {
    assert.equal(shouldRenderMobileApp({ viewportWidth: 1440, mobileUserAgent: true }), true);
});
