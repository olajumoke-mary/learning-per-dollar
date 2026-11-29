import { useRef, useState, type ReactNode } from "react";
import { searchCountries, shortRegion } from "../../lib/lpd";

type Props = {
  onPick: (iso: string) => void;
  placeholder?: string;
  label?: string;
  inputId: string;
  className?: string;
  children?: ReactNode;
};

/** Search-as-you-type country picker. Keyboard: arrows, Enter, Escape. */
export function CountryPicker({ onPick, placeholder = "Type a country name", label, inputId, className, children }: Props) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const list = searchCountries(q);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pick = (iso: string) => {
    setQ("");
    setOpen(false);
    onPick(iso);
  };

  return (
    <div className={`picker ${className ?? ""}`}>
      {label ? <label htmlFor={inputId}>{label}</label> : null}
      <input
        id={inputId}
        type="search"
        autoComplete="off"
        placeholder={placeholder}
        value={q}
        role="combobox"
        aria-expanded={open && q.length > 0}
        aria-controls={`${inputId}-list`}
        onChange={(e) => {
          setQ(e.target.value);
          setIdx(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          blurTimer.current = setTimeout(() => setOpen(false), 150);
        }}
        onKeyDown={(e) => {
          if (!list.length) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => (i + 1) % list.length); }
          if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => (i - 1 + list.length) % list.length); }
          if (e.key === "Enter") { e.preventDefault(); pick(list[idx].iso); }
          if (e.key === "Escape") { setQ(""); setOpen(false); }
        }}
      />
      {children}
      {open && q.trim() ? (
        <ul className="picker-list" id={`${inputId}-list`} role="listbox">
          {list.length ? (
            list.map((c, i) => (
              <li key={c.iso}>
                <button
                  type="button"
                  role="option"
                  aria-selected={i === idx}
                  className={i === idx ? "on" : ""}
                  onMouseDown={(e) => { e.preventDefault(); pick(c.iso); }}
                >
                  <span>{c.name}</span>
                  <small>{shortRegion(c.region)}</small>
                </button>
              </li>
            ))
          ) : (
            <li className="picker-empty">No country matches "{q}"</li>
          )}
        </ul>
      ) : null}
    </div>
  );
}
