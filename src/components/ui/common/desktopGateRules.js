export const MOBILE_BREAKPOINT = 1024;

export const shouldRenderMobileApp = ({ viewportWidth, mobileUserAgent }) =>
    mobileUserAgent || viewportWidth < MOBILE_BREAKPOINT;
