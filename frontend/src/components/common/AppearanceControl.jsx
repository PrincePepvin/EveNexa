import { useEffect, useRef, useState } from 'react';

export const themes = [
  { id: 'ivory', label: 'Ivory & Champagne', mode: 'light' },
  { id: 'light', label: 'Soft Light', mode: 'light' },
  { id: 'dark', label: 'Midnight', mode: 'dark' },
  { id: 'sage', label: 'Sage & Stone', mode: 'light' },
];

export default function AppearanceControl({ theme, setTheme, variant = 'navbar' }) {
  const [open, setOpen] = useState(false);
  const controlRef = useRef(null);

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (controlRef.current && !controlRef.current.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  return (
    <div ref={controlRef} className={`appearance-control appearance-control--${variant}`}>
      {open && (
        <div id="appearance-theme-panel" className="appearance-panel" role="group" aria-label="Choose appearance theme">
          <strong>Appearance</strong>
          <button
            type="button"
            className="appearance-mode-toggle"
            aria-pressed={theme === 'dark'}
            onClick={() => { setTheme(theme === 'dark' ? 'ivory' : 'dark'); setOpen(false); }}
          >
            <span>Dark mode</span>
            <span className="appearance-switch" aria-hidden="true">{theme === 'dark' ? 'On' : 'Off'}</span>
          </button>
          {themes.map((option) => (
            <button
              key={option.id}
              type="button"
              className={theme === option.id ? 'appearance-option is-selected' : 'appearance-option'}
              aria-pressed={theme === option.id}
              onClick={() => { setTheme(option.id); setOpen(false); }}
            >
              <span className={`theme-swatch theme-swatch--${option.id}`} aria-hidden="true" />
              {option.label}
            </button>
          ))}
        </div>
      )}
      <button
        className="appearance-toggle"
        type="button"
        aria-expanded={open}
        aria-controls="appearance-theme-panel"
        onClick={() => setOpen((current) => !current)}
      >
        <span aria-hidden="true">◐</span> Appearance
      </button>
    </div>
  );
}
