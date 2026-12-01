import { useState, useEffect } from 'react';
import { playSound } from '../utils/sound';

const NAV_ITEMS = [
  { id: 'inicio', icon: '🏠', label: 'Inicio' },
  { id: 'juego', icon: '🎮', label: 'Juego Infinito', isGame: true },
  { id: 'ruleta', icon: '🎡', label: 'Ruleta' },
  { id: 'its', icon: '🦠', label: 'Info ITS' },
  { id: 'mitos', icon: '⚡', label: 'Mitos' },
  { id: 'guia', icon: '🛡️', label: 'Guía Práctica' },
  { id: 'ayuda', icon: '🆘', label: 'Ayuda SOS' },
];

export default function Navbar({
  activeTab,
  setActiveTab,
  score,
  streak,
  soundEnabled,
  setSoundEnabled,
  onPartyMode,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleTabClick = (tab) => {
    playSound('pop', soundEnabled);
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) playSound('pop', true);
  };

  // Close drawer with Escape key or when resizing up to desktop
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const handleResize = () => {
      if (window.innerWidth > 1080) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <header className="navbar-container">
      <div className="navbar-content">
        {/* Left: Brand Logo */}
        <div
          className="brand"
          onClick={() => handleTabClick('inicio')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') handleTabClick('inicio');
          }}
          role="button"
          tabIndex={0}
          aria-label="Ir al inicio de EduSex"
        >
          <div className="brand-badge">
            <span className="brand-emoji">⚡</span>
          </div>
          <div className="brand-text-aligned">
            <span className="brand-title">
              Edu<span className="brand-highlight">Sex</span>
            </span>
            <span className="brand-pill-sub">Rompe el Tabú</span>
          </div>
        </div>

        {/* Center: Desktop Navigation Links */}
        <nav className="nav-links" aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-btn ${item.isGame ? 'game-nav-btn' : ''} ${
                activeTab === item.id ? 'active' : ''
              }`}
              onClick={() => handleTabClick(item.id)}
            >
              <span className="nav-btn-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Right: Gamification Badges, Actions & Mobile Menu Toggle */}
        <div className="navbar-actions">
          {/* Party Confetti Trigger */}
          <button
            type="button"
            className="action-pill party-pill"
            onClick={onPartyMode}
            title="¡Modo Fiesta! Lanza confeti pastel"
            aria-label="Activar modo fiesta"
          >
            <span className="action-icon">🎉</span>
            <span className="action-text party-label">Fiesta</span>
          </button>

          {/* Streak Badge */}
          <div className="action-pill streak-pill" title="Racha de aciertos en el juego">
            <span className="action-icon streak-flame">🔥</span>
            <span className="action-text">{streak}</span>
          </div>

          {/* XP Pill */}
          <div className="action-pill xp-pill" title="Tus puntos de experiencia">
            <span className="action-icon">✨</span>
            <span className="action-text">
              {score} <span className="xp-unit">XP</span>
            </span>
          </div>

          {/* Sound Toggle */}
          <button
            type="button"
            className="action-pill sound-pill"
            onClick={toggleSound}
            title={soundEnabled ? 'Silenciar sonidos' : 'Activar efectos de sonido'}
            aria-label="Alternar sonido"
          >
            <span className="action-icon">{soundEnabled ? '🔊' : '🔇'}</span>
          </button>

          {/* Mobile / Tablet hamburger */}
          <button
            type="button"
            className={`mobile-toggle ${mobileMenuOpen ? 'is-open' : ''}`}
            onClick={() => {
              playSound('pop', soundEnabled);
              setMobileMenuOpen((prev) => !prev);
            }}
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
          >
            <span>{mobileMenuOpen ? '✖' : '☰'}</span>
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Backdrop + Responsive Drawer */}
      {mobileMenuOpen && (
        <div
          className="mobile-nav-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className={`mobile-drawer ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-drawer-stats">
          <div className="drawer-stat-chip streak-pill">
            <span>🔥 Racha:</span>
            <strong>{streak}</strong>
          </div>
          <div className="drawer-stat-chip xp-pill">
            <span>✨ Puntos:</span>
            <strong>{score} XP</strong>
          </div>
          <button
            type="button"
            className="drawer-stat-chip party-pill"
            onClick={() => {
              onPartyMode();
              setMobileMenuOpen(false);
            }}
          >
            <span>🎉 Fiesta</span>
          </button>
          <button
            type="button"
            className="drawer-stat-chip sound-drawer-chip"
            onClick={toggleSound}
          >
            <span>{soundEnabled ? '🔊 Sonido ON' : '🔇 Silencio'}</span>
          </button>
        </div>

        <nav className="mobile-drawer-grid" aria-label="Menú móvil">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`mobile-nav-card ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => handleTabClick(item.id)}
            >
              <span className="mobile-nav-icon">{item.icon}</span>
              <span className="mobile-nav-label">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
