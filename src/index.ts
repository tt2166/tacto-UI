export * from './core/types.js';
export { clamp, snapTo, roundTo } from './core/math.js';
export { tween, easeInOutCubic, easeOutCubic, prefersReducedMotion } from './core/motion.js';
export { ensureFilters, FILTER } from './core/filters.js';
export { setTheme, setAccent, setSize, onThemeChange, readToken, resolveColor, ACCENTS, SIZES, THEME_EVENT, type TactoTheme, type TactoAccent, type TactoSize } from './core/theme.js';
export { createSwitch, type SwitchOptions, type SwitchControl, type SwitchVariant } from './components/switch/switch.js';
