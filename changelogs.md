## Changelog

### [v2.2.0]

#### Added

- Added `Copy type` to generate type definitions from a JSON value or the entire document and copy them to the clipboard.

### [v2.1.0]

#### Added

- Added `Copy as` for YAML, TOML, CSV, URL query strings, `.env`, and Python.
- Added a `Root` row for copying or exporting the entire document.

### [v2.0.0] - 2026-11-26

#### Added

- Added search and expand/collapse functionality.

#### Changed

- Migrated to Wunderbaum for better json tree rendering.

#### Fixed

- Fixed parsing selected JSON from the selection menu in CodeMirror-based Acode.

### [v1.1.0] - 2024-04-16

#### Added

- Added new option `Copy value` on json elements option list.
- Can now customize values color and `Copy value` indent size for array and object.

### [v1.0.3] - 2024-04-13

#### Changed

- `Copy path` now copies the index path to clipboard right away.

### [v1.0.2] - 2024-04-13

#### Fixed

- Fixed cannot parse some json source.

### [v1.0.1] - 2024-03-28

#### Changed

- Optimized visualizer
- Visualizer is now responsive to acode theme.
