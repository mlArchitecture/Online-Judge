// constants/themes.js
export const THEMES = [
  { id: "vs-dark",              label: "VS Dark",            swatch: "#1e1e1e" },
  { id: "vs-light",             label: "VS Light",           swatch: "#ffffff" },
  { id: "hc-black",             label: "High Contrast Dark", swatch: "#000000" },
  { id: "hc-light",             label: "High Contrast Light",swatch: "#f5f5f5" },
  { id: "github-dark",          label: "GitHub Dark",        swatch: "#0d1117" },
  { id: "dracula",              label: "Dracula",            swatch: "#282a36" },
];

export const CUSTOM_THEME_DEFS = {
  "github-dark": {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment",  foreground: "8b949e", fontStyle: "italic" },
      { token: "keyword",  foreground: "ff7b72" },
      { token: "string",   foreground: "a5d6ff" },
      { token: "number",   foreground: "79c0ff" },
      { token: "type",     foreground: "ffa657" },
    ],
    colors: {
      "editor.background":          "#0d1117",
      "editor.foreground":          "#c9d1d9",
      "editor.lineHighlightBackground": "#161b22",
      "editorLineNumber.foreground":"#6e7681",
      "editor.selectionBackground": "#264f78",
    },
  },
  "dracula": {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment",  foreground: "6272a4", fontStyle: "italic" },
      { token: "keyword",  foreground: "ff79c6" },
      { token: "string",   foreground: "f1fa8c" },
      { token: "number",   foreground: "bd93f9" },
      { token: "type",     foreground: "8be9fd", fontStyle: "italic" },
    ],
    colors: {
      "editor.background":          "#282a36",
      "editor.foreground":          "#f8f8f2",
      "editor.lineHighlightBackground": "#44475a",
      "editorLineNumber.foreground":"#6272a4",
      "editor.selectionBackground": "#44475a",
    },
  },
};