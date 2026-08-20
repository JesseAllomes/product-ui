# Native WinUI 3

Use this only after the skill picked **native**. Stack: C# + WinUI 3 (Windows App SDK). Do not host the UI in WebView2.

## Window

The window *is* the product. Title bar, caption buttons, and content share one material. Use Mica/Acrylic as Windows material, not as decoration. Snap, DPI, and keyboard have to work; they are not polish.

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

## Build and verify

Package as a real Windows app (unpackaged OK for internal tools; packaged when install/update matters). Start fast. Use OS file pickers, share, and credentials.

Verify like a user: run the exe, complete the task with keyboard, resize/snap, high DPI, empty data, a failure path. If it still matches the wizard-skin kit, it is not done.
