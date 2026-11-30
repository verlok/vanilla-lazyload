# Vanilla LazyLoad v20.0 & "To Consider" Plan

This document captures the breaking modernization candidates (Option B) and "To consider" items deferred from v19.x.

---

## 1. v20.0 Breaking Modernization Candidates (Option B)

### 1.1 Unified Hybrid `use_native` Mode & Drop `"VIDEO"` from `tagsWithNativeLazy`
- **Problem**: `tagsWithNativeLazy` currently includes `"VIDEO"` (`src/native.js`), which is not a valid HTML `loading="lazy"` attribute and causes `<video>` elements to start fetching according to `preload` immediately. Additionally, `use_native: true` currently disables `IntersectionObserver` for all elements, forcing users who mix `<img>` + `data-bg*`/`<video>`/`<object>` to create two separate `LazyLoad` instances.
- **v20 Plan**:
  - Remove `"VIDEO"` from `tagsWithNativeLazy` (keep only `"IMG"` and `"IFRAME"`).
  - Refactor `use_native: true` into a single unified hybrid mode: delegate `<img>` and `<iframe>` elements to native `loading="lazy"`, while continuing to observe and lazy-load `data-bg*`, `<video>`, `<object>`, and custom elements via `IntersectionObserver` within the same instance.
  - Retire the two-instance workaround in `README.md` and update `demos/native_lazyload_conditional.html`.

### 1.2 Re-evaluate or Remove `isBot` Eager Loading
- **Problem**: `isBot` (`src/environment.js`) eagerly loads all elements when `!("onscroll" in window)` or when the user agent matches `/bot|crawl|spider/i`. Modern Googlebot and Bingbot run evergreen Chromium with full `IntersectionObserver` and `loading="lazy"` support, so eager-loading everything can degrade bot crawl efficiency and Core Web Vitals measurements.
- **v20 Plan**: Remove automatic `isBot` eager loading (or gate it behind an explicit opt-in option like `eager_on_bots: false`).

### 1.3 Move `autoInitialize` Out of the ESM Entrypoint
- **Problem**: Importing `dist/esm/lazyload.js` currently executes `autoInitialize(LazyLoad, window.lazyLoadOptions)` at module evaluation time, preventing the package from declaring `"sideEffects": false` for bundler tree-shaking.
- **v20 Plan**:
  - Keep `autoInitialize` in the CDN/IIFE bundle (e.g. a dedicated `src/lazyload.browser.js` entrypoint for IIFE/UMD) and keep the ESM entrypoint (`src/lazyload.js`) purely side-effect-free.
  - Restore `"sideEffects": false` in `package.json` once ESM no longer auto-initializes on import.

### 1.4 Track Managed Elements Explicitly in an Instance `Set`
- **Problem**: `destroy()`, `restoreAll()`, and `retryLazyLoad()` (`src/online.js`) re-run `queryElements(settings)` instead of operating on the exact elements managed by the instance. Elements passed via the 2nd constructor argument (`new LazyLoad(settings, elements)`) or `instance.update(customNodeList)` outside `settings.container` / `settings.elements_selector` are missed by teardown and online retry.
- **v20 Plan**: Maintain `this._elements = new Set()` on each instance, adding observed elements in `update()` and cleaning/restoring/retrying that exact set in `destroy()`, `restoreAll()`, and `online.js` (removing elements when `destroy()` or `restoreAll()` completes).

### 1.5 Deprecate Legacy HiDPI Background Attributes
- **Problem**: `data-bg-hidpi` and `data-bg-multi-hidpi` were created before CSS `image-set()` achieved broad browser support.
- **v20 Plan**: Deprecate or remove `data-bg-hidpi` and `data-bg-multi-hidpi` in favor of `data-bg-set` (`image-set()`), which is Baseline Widely Available across Chromium, Firefox, and Safari.

### 1.6 Bundle & Browser Cleanup
- Drop the legacy UMD bundle (`dist/lazyload.js`, `dist/lazyload.min.js`) and ship only ESM + IIFE.
- Remove the legacy `entry.intersectionRatio > 0` fallback in `src/intersectionObserver.js` (only needed for Edge 15/16 and Chrome 58).
- Consider migrating `src/` to TypeScript (or JSDoc + `tsc --checkJs`) so `typings/lazyload.d.ts` is generated automatically and stays in sync with implementation.

---

## 2. "To Consider" — Approved for Future Implementation

### 2.1 Options & Defaults Subset for Static `LazyLoad.load(element, customSettings)`
- **Context**: Of the 32 options in `src/defaults.js`:
  - **16 options apply** to `LazyLoad.load()`: `data_src`, `data_srcset`, `data_sizes`, `data_bg`, `data_bg_hidpi`, `data_bg_multi`, `data_bg_multi_hidpi`, `data_bg_set`, `data_poster`, `class_applied`, `class_loading`, `class_loaded`, `class_error`, `callback_loaded`, `callback_error`, `restore_on_error`.
  - **2 options should apply** (`callback_loading`, `callback_applied`), but currently bail early in `src/set.js` (`if (!instance) return;`) even though `loadHandler` and `errorHandler` invoke `callback_loaded`/`callback_error` with `instance === undefined`.
  - **14 options are instance-only** and ignored by `LazyLoad.load()`: `elements_selector`, `container`, `threshold`, `thresholds`, `class_entered`, `class_exited`, `unobserve_completed`, `unobserve_entered`, `cancel_on_exit`, `callback_enter`, `callback_exit`, `callback_cancel`, `callback_finish`, `use_native`.
- **Implementation Plan**:
  1. Split `src/defaults.js` into `defaultLoadSettings` (the 18 load-applicable options) and `defaultSettings = { ...defaultLoadSettings, ...instanceOnlyDefaults }`, plus `getExtendedLoadSettings(customSettings)`.
  2. Use `getExtendedLoadSettings` inside `LazyLoad.load(element, customSettings)`.
  3. Decide whether `callback_loading` and `callback_applied` should be invoked when `instance === undefined` (matching `callback_loaded`/`callback_error`)—treat as a breaking/minor behavioral change for shared option objects where callbacks assume `instance` is defined.
  4. Decide whether to implement the once-only guard documented in `README.md` / `typings/lazyload.d.ts` (*"this method has effect only once on a specific `element`"*), or remove that claim from the docs.
  5. Add `ILazyLoadLoadOptions` in `typings/lazyload.d.ts` (making `instance?: ILazyLoadInstance` optional in its callbacks), have `ILazyLoadOptions extends ILazyLoadLoadOptions`, and type `LazyLoad.load(element: HTMLElement, settings?: ILazyLoadLoadOptions): void`.
  6. Document the exact static `load()` options subset in `README.md`.

---

## 3. "To Consider" — Evaluated & Intentionally Skipped

### 3.1 Early Unobserve When `cancel_on_exit: false`
- **Proposal**: When `cancel_on_exit` is `false`, unobserve elements as soon as they start loading (pre-v15.2.0 behavior).
- **Decision**: **Skipped.**
- **Rationale**:
  1. Unobserving on load start silently breaks `callback_exit` and `class_exited` for elements that leave the viewport while still downloading, coupling download cancellation (`cancel_on_exit`) to observation lifetime (`unobserve_entered` / `unobserve_completed`).
  2. Users who explicitly set `{ cancel_on_exit: false, unobserve_completed: false }` expect ongoing enter/exit callbacks.
  3. Users who actually want immediate unobserve on viewport entry already have `unobserve_entered: true`.
  4. The original re-entry reload concern (status overwrite in `onEnter` when `cancel_on_exit: false`) was fixed cleanly in `src/intersectionHandlers.js` without changing observation semantics.
