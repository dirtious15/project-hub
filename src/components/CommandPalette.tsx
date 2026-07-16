import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";

import { queryProjects } from "../projects/registry";
import { SmartLink } from "./SmartLink";

interface CommandPaletteProps {
  readonly onNavigate?: (href: string) => void;
}

export function CommandPalette({ onNavigate }: CommandPaletteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const results = queryProjects({ search });

  function openPalette(): void {
    setSearch("");
    setIsOpen(true);
  }

  function closePalette(): void {
    setIsOpen(false);
    triggerRef.current?.focus();
  }

  function containFocus(event: ReactKeyboardEvent<HTMLElement>): void {
    if (event.key !== "Tab") return;

    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (focusable === undefined || focusable.length === 0) {
      event.preventDefault();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && (active === first || !dialogRef.current?.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !dialogRef.current?.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if ((event.ctrlKey || event.metaKey) && event.key.toLocaleLowerCase() === "k") {
        event.preventDefault();
        openPalette();
      } else if (event.key === "Escape" && isOpen) {
        event.preventDefault();
        closePalette();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <>
      <button ref={triggerRef} className="command-trigger" type="button" onClick={openPalette} aria-label="Open command palette">
        <span>Find a project</span>
        <kbd>Ctrl K</kbd>
      </button>

      {isOpen ? (
        <div className="command-backdrop" onMouseDown={(event) => {
          if (event.currentTarget === event.target) closePalette();
        }}>
          <section
            ref={dialogRef}
            className="command-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Find a project"
            onKeyDown={containFocus}
          >
            <div className="command-dialog__header">
              <label>
                <span className="sr-only">Search all projects</span>
                <input
                  className="command-search"
                  type="search"
                  value={search}
                  placeholder="Type a project name, tag, or status"
                  onChange={(event) => setSearch(event.target.value)}
                  autoFocus
                />
              </label>
              <button type="button" onClick={closePalette}>Close</button>
            </div>
            <ul className="command-results" aria-label="Command results">
              {results.map((project) => {
                const href = `/projects/${project.slug}`;
                return (
                  <li key={project.slug} className="command-result">
                    <SmartLink href={href} onNavigate={onNavigate} onClick={closePalette}>
                      <span>{project.name}</span>
                      <code>{href}</code>
                    </SmartLink>
                  </li>
                );
              })}
              {results.length === 0 ? <li className="command-result command-result--empty">No matching projects.</li> : null}
            </ul>
          </section>
        </div>
      ) : null}
    </>
  );
}
