/**
 * Brand colors for places CSS variables can't reach: the web app manifest, the browser theme
 * color and the generated app icons. Keep in step with styles/tokens.css.
 */
export const BRAND = {
  /** --bg: page background, also the status bar and splash screen color. */
  bg: "#FAF7F2",
  /** --ink: icon background, like the center + button. */
  ink: "#1A1815",
  /** --rose: icon ring, like the + button stroke and the P1 ring. */
  rose: "#E8614D",
} as const;

export const APP_NAME = "Field Sales CRM";
export const APP_SHORT_NAME = "Field CRM";
export const APP_DESCRIPTION = "Log a store visit in under a minute and see what is due today.";
