import { useState, type CSSProperties } from "react";
import {
  Button,
  DisclosureChevron,
  IconButton,
  SearchField,
} from "@pudding/ui";
import * as Icons from "@pudding/ui/icons";
import { iconDefinitions } from "./icon-definitions";
import "./icon-library.css";

export type IconLibraryMode = "static" | "interactive" | "compare";

export function IconLibrary({
  size,
  selectedIcon,
  onSelect,
  mode,
}: {
  size: number;
  selectedIcon: string;
  onSelect(value: string): void;
  mode: IconLibraryMode;
}) {
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState("");
  const [expanded, setExpanded] = useState(false);
  const selected = iconDefinitions.find((icon) => icon.id === selectedIcon);
  const words = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const filtered = iconDefinitions.filter((icon) =>
    words.every((word) =>
      (icon.name + " " + icon.label).toLocaleLowerCase().includes(word),
    ),
  );
  const code = selected
    ? `import { ${selected.name} } from "@pudding/ui/icons";`
    : "";
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
    } catch {
      setCopied("");
    }
  };
  return (
    <section
      className="pudding-icon-library"
      aria-label="图标库"
      style={{ "--icon-preview-size": size + "px" } as CSSProperties}
    >
      <SearchField
        aria-label="搜索图标"
        placeholder="搜索图标名称或用途"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <ul
        className={
          "pudding-icon-grid" + (mode === "compare" ? " is-compare" : "")
        }
        aria-label="全部图标"
      >
        {filtered.map(({ id, name, label }) => {
          const Icon = Icons[name];
          const artClass =
            "pudding-icon-art" + (id === "wordmark" ? " is-wordmark" : "");
          return (
            <li key={id} className="pudding-icon-tile">
              <div className="pudding-icon-pair">
                {mode !== "interactive" && (
                  <div className="pudding-icon-example">
                    <button
                      type="button"
                      className="pudding-static-icon"
                      aria-label={label + " 静态图标"}
                      aria-pressed={selectedIcon === id}
                      onClick={() => {
                        onSelect(id);
                        setCopied("");
                      }}
                    >
                      <span className={artClass}>
                        {id === "chevron" ? (
                          <DisclosureChevron
                            expanded={false}
                            className="pudding-icon-preview"
                          />
                        ) : (
                          <Icon className="pudding-icon-preview" />
                        )}
                      </span>
                    </button>
                    {mode === "compare" && (
                      <span className="pudding-icon-caption">静态</span>
                    )}
                  </div>
                )}
                {mode !== "static" && (
                  <div className="pudding-icon-example">
                    <IconButton
                      className="pudding-interactive-icon"
                      aria-label={label + " 交互演示"}
                      aria-pressed={selectedIcon === id}
                      onClick={() => {
                        onSelect(id);
                        setCopied("");
                        if (id === "chevron") setExpanded((value) => !value);
                      }}
                    >
                      <span className={artClass}>
                        {id === "chevron" ? (
                          <DisclosureChevron
                            expanded={expanded}
                            className="pudding-icon-preview"
                          />
                        ) : (
                          <Icon className="pudding-icon-preview" />
                        )}
                      </span>
                    </IconButton>
                    {mode === "compare" && (
                      <span className="pudding-icon-caption">交互</span>
                    )}
                  </div>
                )}
              </div>
              <button
                type="button"
                className="pudding-icon-name"
                aria-label={label + " " + name}
                onClick={() => {
                  onSelect(id);
                  setCopied("");
                }}
              >
                <span>{label}</span>
                <span>{name}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {!filtered.length && (
        <p className="pudding-icon-empty" role="status">
          没有匹配的图标
        </p>
      )}
      {selected && (
        <div className="pudding-icon-usage">
          <input
            aria-label="图标导入用法"
            readOnly
            value={code}
            onFocus={(event) => event.currentTarget.select()}
          />
          <Button onClick={() => void copy()}>
            {copied === code ? "已复制" : "复制用法"}
          </Button>
        </div>
      )}
    </section>
  );
}
