// In your editor component
import { useState, useRef, useEffect } from "react";
import Editor from "@monaco-editor/react";
import { THEMES, CUSTOM_THEME_DEFS } from "./Theme.js";
import styles from "./Editor.module.css";

export default function CodeEditor({ language, code, setCode, editorOptions }) {
  const [theme, setTheme] = useState("vs-dark");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const LANGUAGE_META = {
    cpp: { label: "C++17", monaco: "cpp", icon: "⚙️" },
    python: { label: "Python 3", monaco: "python", icon: "🐍" },
    java: { label: "Java 21", monaco: "java", icon: "☕" },
  };
  // Close on outside click
  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleBeforeMount(monaco) {
    Object.entries(CUSTOM_THEME_DEFS).forEach(([id, def]) => {
      monaco.editor.defineTheme(id, def);
    });
  }

  const activeTheme = THEMES.find((t) => t.id === theme);

  return (
    <div className={styles.monacoWrap}>
      {/* Theme picker sits inside the monaco wrapper, top-right */}
      <div className={styles.themePicker} ref={dropdownRef}>
        <button
          className={styles.themeBtn}
          onClick={() => setDropdownOpen((o) => !o)}
          title="Change editor theme"
        >
          <span
            className={styles.themeSwatch}
            style={{ background: activeTheme.swatch }}
          />
          {activeTheme.label}
          <span
            className={`${styles.chevron} ${dropdownOpen ? styles.chevronOpen : ""}`}
          >
            ▾
          </span>
        </button>

        {dropdownOpen && (
          <ul className={styles.themeDropdown} role="listbox">
            {THEMES.map((t) => (
              <li
                key={t.id}
                role="option"
                aria-selected={t.id === theme}
                className={`${styles.themeOption} ${t.id === theme ? styles.themeOptionActive : ""}`}
                onClick={() => {
                  setTheme(t.id);
                  setDropdownOpen(false);
                }}
              >
                <span
                  className={styles.themeSwatch}
                  style={{ background: t.swatch }}
                />
                {t.label}
                {t.id === theme && <span className={styles.checkmark}>✓</span>}
              </li>
            ))}
          </ul>
        )}
      </div>

      <Editor
        height="100%"
        language={LANGUAGE_META[language].monaco}
        value={code}
        onChange={(val) => setCode(val || "")}
        theme={theme}
        options={editorOptions}
        beforeMount={handleBeforeMount}
      />
    </div>
  );
}
