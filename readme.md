# JSON Visualizer

![Version](https://img.shields.io/badge/version-2.1.0-blue)

JSON Visualizer is a plugin that makes complex JSON structures easy to navigate. It's ideal for exploring API responses, configuration files, and any other JSON data.

## Features

- **Multiple sources:** Visualize JSON from local files, API responses, or text selected directly in the code editor.
- **Index path copying:** Copy the index path of any JSON element with a single action.
- **Hierarchical view:** Browse data in a tree layout with collapsible nodes, so you can focus on the sections that matter.
- **Search and navigation:** Search keys and values in the JSON tree, and expand or collapse branches together.
- **Copy as:** Export a value or the entire document to the clipboard as:
  - YAML
  - TOML
  - CSV
  - URL query string
  - dotenv
  - Python

## Usage

There are two ways to visualize JSON data:

1. **Code editor:** Select JSON text in the editor, then tap the JSON icon in the [selection menu](https://acode.app/plugin-docs/selection-menu) for instant visualization.
2. **Command palette:** Open the command palette and run `JSON Visualizer` to load JSON from a file or an API response.

## Settings

To configure the plugin, go to `Settings > Plugins > JSON Visualizer`, then tap the settings icon in the top-right corner.

## Limitations

- API responses can only be loaded by entering the API's URL. Custom headers, authentication, and request bodies are not supported.
