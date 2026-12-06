# Native WinUI 3

Use this only after the skill picked **native**. Stack: C# + WinUI 3 (Windows App SDK). Do not host the UI in WebView2.

## Window

The window *is* the product. Title bar, caption buttons, and content share one material. Use Mica/Acrylic as Windows material, not as decoration. Snap, DPI, and keyboard have to work; they are not polish.

Every app ships a real icon on the exe, the window and taskbar (`AppWindow.SetIcon`) and the installer. A side panel gets an icon toggle at its top right, with pin and hover auto-hide. Never a text button that says "Collapse". Judge each control against what a mainstream Windows app does.

NavigationView exists for peer destinations. A pipeline of steps is content, not four nav items. A single-task tool often needs no rail.

## Commanding

Put actions in a CommandBar, on the object, or in a context menu — where the user is acting. Do not build a numbered button strip that is the whole app.

Destructive actions use the WinUI confirmation pattern, not a red rectangle.

## The work surface

If the job is records, the list/grid *is* the document: columns the operator uses, inline state, row actions. If the job is a file or form, that object fills the window.

Status: `InfoBar`, row glyphs, the status bar on the window. Never a log `TextBox` as chrome. Logs can exist as a file or a folded diagnostic; they are not a pane that defines the app.

## Type and color

WinUI type ramp for UI. Display/brand type only where the subject earns it (a mark, a title), never as a banner across the top. Colours come from `theme.md` roles mapped to brushes; do not skin default controls red and call it branded.

Light and dark follow Windows, or the product commits to one. Do not ship an invert of a light form.

## Motion and data visuals

`motion.md` and `data-visuals.md` apply unchanged. The native mapping:

- **Reduced motion.** Windows "Animation effects" off (`UISettings.AnimationsEnabled` false) is the reduced-motion gate.
- **Composition first.** Use Composition animations: implicit show/hide, `SpringVector3NaturalMotionAnimation` (the damping ratio and period stand in for the springs table), and expression animations for anything that follows the pointer. A `DispatcherQueueTimer` loop is a last resort.
- **Facades or visual, never both.** Animate an element through its `Translation`, `Scale` and `Rotation` facades with their transitions, or through `ElementCompositionPreview.GetElementVisual`. Calling `GetElementVisual` on an element that already uses the facades crashes.
- **Tilt and sheen.** Tilt is a rotation axis on the tile's visual under a perspective transform on its container. Sheen is a radial gradient brush driven by `GetPointerPositionPropertySet`.
- **Same data, other view.** Use `ConnectedAnimationService` for one hero item, and a per-item FLIP on `Translation` for many.
- **Loads.** Every load shows a `ProgressBar`: determinate when steps are known, `IsIndeterminate` otherwise. A `ProgressRing` alone is not enough.
- **Charts.** Draw 2D charts with Win2D (`CanvasControl`) and invalidate only when the data changes.
- **The fold and 3D blocks.**
  - Composition 3D transforms with perspective can lift and tilt the flat boxes.
  - Truly lit, extruded blocks need a `SwapChainPanel` with a small DirectX renderer.
  - Never a WebView2 or a web page for the 3D.
  - The flat Win2D view is the fallback and the default.
## Build and verify

Package as a real Windows app (unpackaged OK for internal tools; packaged when install/update matters). Start fast. Use OS file pickers, share, and credentials.

Verify like a user: run the exe, complete the task with keyboard, resize/snap, high DPI, empty data, a failure path. If it still matches the wizard-skin kit, it is not done.
