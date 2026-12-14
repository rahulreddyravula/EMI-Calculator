export function Header({ presets, activePresetId, onSelectPreset }) {
  return (
    <header className="app-header">
      <div className="header-brand">
        <div className="brand-icon-box" aria-hidden="true">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="3" y1="22" x2="21" y2="22" />
            <line x1="6" y1="18" x2="6" y2="11" />
            <line x1="10" y1="18" x2="10" y2="11" />
            <line x1="14" y1="18" x2="14" y2="11" />
            <line x1="18" y1="18" x2="18" y2="11" />
            <polygon points="12 2 20 7 4 7" />
          </svg>
        </div>
        <div>
          <h1 className="app-title">Smart Loan &amp; EMI Planner</h1>
          <p className="app-subtitle">
            Model monthly installments, extra prepayments, and year-by-year payoff
          </p>
        </div>
      </div>

      <nav className="preset-bar" aria-label="Loan presets">
        {presets.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className={`preset-btn ${activePresetId === preset.id ? 'active' : ''}`}
            aria-pressed={activePresetId === preset.id}
            onClick={() => onSelectPreset(preset)}
          >
            {preset.label}
          </button>
        ))}
      </nav>
    </header>
  );
}

export default Header;
