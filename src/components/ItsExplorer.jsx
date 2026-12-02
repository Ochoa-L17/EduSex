import { useState, useEffect } from 'react';
import { ITS_DATA } from '../data/itsData';
import { playSound } from '../utils/sound';

export default function ItsExplorer({
  soundEnabled,
  isFloatingOpen,
  setIsFloatingOpen,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('todas');
  const [expandedId, setExpandedId] = useState(ITS_DATA[0].id);
  const [mobileDetailId, setMobileDetailId] = useState(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );

  // Sync mobile viewport breakpoint
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mediaQuery = window.matchMedia('(max-width: 768px)');
    const handleMediaChange = (e) => {
      setIsMobile(e.matches);
      if (!e.matches) {
        setIsFloatingOpen(false);
        setMobileDetailId(null);
      }
    };
    mediaQuery.addEventListener('change', handleMediaChange);
    return () => mediaQuery.removeEventListener('change', handleMediaChange);
  }, [setIsFloatingOpen]);

  // Lock body scroll and listen for Escape while floating modal is open on mobile
  useEffect(() => {
    if (!(isMobile && isFloatingOpen)) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsFloatingOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobile, isFloatingOpen, setIsFloatingOpen]);

  const filters = [
    { id: 'todas', label: 'Todas 🧬' },
    { id: 'virus', label: 'Virus 🔬' },
    { id: 'bacterias', label: 'Bacterias 🧫' },
    { id: 'curables', label: 'Curables ✅' },
  ];

  const desktopFilters = [
    { id: 'todas', label: 'Todas las ITS 🧬' },
    { id: 'virus', label: 'Virus (VPH, VIH, Herpes) 🔬' },
    { id: 'bacterias', label: 'Bacterias (Clamidia, Gonorrea, Sífilis) 🧫' },
    { id: 'curables', label: 'Curables con Tratamiento ✅' },
  ];

  const filteredData = ITS_DATA.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.alias.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.type.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    if (selectedFilter === 'virus') return item.type.toLowerCase().includes('virus');
    if (selectedFilter === 'bacterias') return item.type.toLowerCase().includes('bacteria');
    if (selectedFilter === 'curables') return item.curable === true;
    return true;
  });

  const toggleExpand = (id) => {
    playSound('click', soundEnabled);
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const openMobileExplorer = (itsId = null) => {
    playSound('pop', soundEnabled);
    setMobileDetailId(itsId);
    setIsFloatingOpen(true);
  };

  const closeMobileExplorer = () => {
    playSound('click', soundEnabled);
    setIsFloatingOpen(false);
    setMobileDetailId(null);
  };

  const selectedMobileIts = mobileDetailId
    ? ITS_DATA.find((item) => item.id === mobileDetailId) || null
    : null;

  const selectedMobileIndex = selectedMobileIts
    ? ITS_DATA.findIndex((item) => item.id === selectedMobileIts.id)
    : -1;

  const handleNavigateDetail = (direction) => {
    if (selectedMobileIndex === -1) return;
    playSound('click', soundEnabled);
    const nextIdx =
      (selectedMobileIndex + direction + ITS_DATA.length) % ITS_DATA.length;
    setMobileDetailId(ITS_DATA[nextIdx].id);
  };

  return (
    <section className="section-container" id="its">
      {/* Section Header */}
      <div className="section-header">
        <span className="section-tag">🔬 GUÍA COMPLETA Y SIN TABÚES</span>
        <h2 className="section-title">
          Explorador de <span className="gradient-text-pastel">Infecciones de Transmisión Sexual</span>
        </h2>
        <p className="section-desc">
          Conocer cómo funcionan te quita el miedo y te da el control. Explora cada ficha para ver
          síntomas, formas de prevención y mitos desmentidos.
        </p>
      </div>

      {/* MOBILE LAUNCHER VIEW (<= 768px) */}
      {isMobile ? (
        <div className="its-mobile-launcher-card">
          <div className="its-mobile-launcher-top">
            <span className="its-mobile-launcher-icon">🔬</span>
            <div>
              <h3 className="its-mobile-launcher-title">Explorador Interactivo para Celular</h3>
              <p className="its-mobile-launcher-sub">
                Ábrelo en ventana flotante ajustada a tu pantalla para leer cada infección completa y con comodidad.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn-primary its-mobile-open-btn"
            onClick={() => openMobileExplorer(null)}
          >
            <span>📱 Abrir Explorador Flotante ({ITS_DATA.length} ITS)</span>
          </button>

          <div className="its-mobile-quick-chips">
            {ITS_DATA.map((its) => (
              <button
                key={its.id}
                type="button"
                className="its-mobile-chip"
                style={{ '--its-color': its.color }}
                onClick={() => openMobileExplorer(its.id)}
              >
                <span>{its.emoji}</span>
                <span>{its.name.split(' (')[0]}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* DESKTOP / TABLET INLINE VIEW (> 768px) */
        <>
          {/* Search & Filter Bar */}
          <div className="filter-controls-card">
            <div className="search-box">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                className="search-input"
                placeholder="Buscar por nombre (ej. Clamidia, VPH, virus, cura)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  type="button"
                  className="clear-search-btn"
                  onClick={() => setSearchTerm('')}
                >
                  ✖
                </button>
              )}
            </div>

            <div className="filter-pills-row">
              {desktopFilters.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  className={`filter-pill ${selectedFilter === filter.id ? 'active' : ''}`}
                  onClick={() => {
                    playSound('click', soundEnabled);
                    setSelectedFilter(filter.id);
                  }}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {/* ITS Cards Grid */}
          <div className="its-grid">
            {filteredData.map((its) => {
              const isExpanded = expandedId === its.id;
              return (
                <div
                  key={its.id}
                  className={`its-card ${isExpanded ? 'card-expanded' : ''}`}
                  style={{ '--its-color': its.color }}
                >
                  <div
                    className="its-card-header"
                    onClick={() => toggleExpand(its.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') toggleExpand(its.id);
                    }}
                  >
                    <div className="its-header-left">
                      <span className="its-emoji">{its.emoji}</span>
                      <div>
                        <h3 className="its-name">{its.name}</h3>
                        <span className="its-alias">{its.alias}</span>
                      </div>
                    </div>

                    <div className="its-header-right">
                      <span className={`cure-badge ${its.curable ? 'cure-yes' : 'cure-treatable'}`}>
                        {its.curable ? 'Curable 100%' : 'Tratable y Controlable'}
                      </span>
                      <span className="expand-indicator">{isExpanded ? '▲' : '▼'}</span>
                    </div>
                  </div>

                  {/* Collapsed quick tags */}
                  {!isExpanded && (
                    <div className="its-quick-summary">
                      <span className="quick-tag">Tipo: {its.type}</span>
                      <span className="quick-tag">Frecuencia: {its.commonInTeens.split(' ')[0]}</span>
                    </div>
                  )}

                  {/* Detailed View */}
                  {isExpanded && (
                    <div className="its-details-body">
                      <div className="detail-block">
                        <h4 className="detail-title">📍 ¿Cómo se transmite?</h4>
                        <p className="detail-text">{its.transmission}</p>
                      </div>

                      <div className="detail-block symptoms-comparison">
                        <h4 className="detail-title">⚠️ Síntomas más comunes</h4>
                        <div className="symptoms-cols">
                          <div className="symptom-box">
                            <span className="gender-label">👦 En personas con pene:</span>
                            <p>{its.symptoms.males}</p>
                          </div>
                          <div className="symptom-box">
                            <span className="gender-label">👧 En personas con vagina:</span>
                            <p>{its.symptoms.females}</p>
                          </div>
                        </div>
                      </div>

                      <div className="detail-block">
                        <h4 className="detail-title">🛡️ ¿Cómo prevenirla?</h4>
                        <p className="detail-text">{its.prevention}</p>
                      </div>

                      <div className="detail-block myth-highlight">
                        <h4 className="detail-title">💡 Mito vs Realidad</h4>
                        <p className="detail-text">{its.myth}</p>
                      </div>

                      <div className="detail-block action-callout">
                        <span className="action-tag">🚀 Plan de Acción:</span>
                        <p>{its.actionPlan}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {filteredData.length === 0 && (
            <div className="empty-results-box">
              <p>No encontramos ninguna ITS que coincida con tu búsqueda. ¡Prueba otro término!</p>
            </div>
          )}

          {/* Semáforo de Síntomas */}
          <div className="symptom-traffic-light">
            <h3 className="traffic-title">🚦 Semáforo de Síntomas: ¿Cuándo ir al médico?</h3>
            <p className="traffic-sub">
              Ante la duda, NUNCA te automediques con pomadas o antibióticos de amigos. Consulta a un profesional.
            </p>

            <div className="traffic-grid">
              <div className="traffic-card red-zone">
                <div className="traffic-header">
                  <span className="light-dot red-dot"></span>
                  <h4>ROJO: Consulta Inmediata (Hoy)</h4>
                </div>
                <ul>
                  <li>Llagas, úlceras o heridas abiertas en genitales, boca o ano.</li>
                  <li>Secreción amarillenta o verdosa con pus por el pene o la vagina.</li>
                  <li>Dolor intenso y repentino en el bajo vientre o testículos.</li>
                  <li>Fiebre alta tras una relación sin protección.</li>
                </ul>
              </div>

              <div className="traffic-card yellow-zone">
                <div className="traffic-header">
                  <span className="light-dot yellow-dot"></span>
                  <h4>AMARILLO: Cita Esta Semana</h4>
                </div>
                <ul>
                  <li>Picazón constante, escozor o irritación en la zona íntima.</li>
                  <li>Molestia o leve ardor al orinar que no se quita en 2 días.</li>
                  <li>Flujo con olor diferente al habitual o consistencia grumosa.</li>
                  <li>Rotura de condón o relación sin protección reciente.</li>
                </ul>
              </div>

              <div className="traffic-card green-zone">
                <div className="traffic-header">
                  <span className="light-dot green-dot"></span>
                  <h4>VERDE: Chequeo Preventivo Anual</h4>
                </div>
                <ul>
                  <li>Te sientes perfecto/a y no tienes ninguna molestia.</li>
                  <li>Quieres comenzar una nueva relación con tranquilidad mutua.</li>
                  <li>Revisión de carnet de vacunación (VPH y Hepatitis B).</li>
                  <li>Asesoría confidencial sobre anticoncepción y PrEP.</li>
                </ul>
              </div>
            </div>
          </div>
        </>
      )}

      {/* MOBILE FLOATING ITS EXPLORER MODAL (<= 768px) */}
      {isMobile && isFloatingOpen && (
        <div
          className="its-floating-overlay"
          onClick={closeMobileExplorer}
          role="dialog"
          aria-modal="true"
          aria-label="Explorador flotante de infecciones de transmisión sexual"
        >
          <div
            className="its-floating-modal"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Floating Sticky Top Bar */}
            <div className="its-floating-header">
              {selectedMobileIts ? (
                <button
                  type="button"
                  className="its-floating-back-btn"
                  onClick={() => {
                    playSound('click', soundEnabled);
                    setMobileDetailId(null);
                  }}
                >
                  ◀ Lista
                </button>
              ) : (
                <span className="its-floating-title">🔬 Explorador ITS</span>
              )}

              <span className="its-floating-subtitle">
                {selectedMobileIts
                  ? `${selectedMobileIts.emoji} ${selectedMobileIts.name.split(' (')[0]}`
                  : `${filteredData.length} infecciones`}
              </span>

              <button
                type="button"
                className="its-floating-close-btn"
                onClick={closeMobileExplorer}
                aria-label="Cerrar explorador"
              >
                ✖
              </button>
            </div>

            {/* Scrollable Body resized for phone */}
            <div className="its-floating-body">
              {!selectedMobileIts ? (
                /* VIEW 1: SEARCH, FILTERS, COMPACT CARDS & TRAFFIC LIGHT */
                <div className="its-floating-list-view">
                  <div className="its-floating-search-wrap">
                    <div className="search-box">
                      <span className="search-icon">🔍</span>
                      <input
                        type="text"
                        className="search-input its-mobile-search-input"
                        placeholder="Buscar ITS (Clamidia, VPH, virus...)"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                      {searchTerm && (
                        <button
                          type="button"
                          className="clear-search-btn"
                          onClick={() => setSearchTerm('')}
                          aria-label="Limpiar búsqueda"
                        >
                          ✖
                        </button>
                      )}
                    </div>

                    <div className="its-floating-filters">
                      {filters.map((filter) => (
                        <button
                          key={filter.id}
                          type="button"
                          className={`filter-pill its-mobile-filter-pill ${
                            selectedFilter === filter.id ? 'active' : ''
                          }`}
                          onClick={() => {
                            playSound('click', soundEnabled);
                            setSelectedFilter(filter.id);
                          }}
                        >
                          {filter.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Compact Mobile Cards */}
                  <div className="its-floating-cards-list">
                    {filteredData.map((its) => (
                      <button
                        key={its.id}
                        type="button"
                        className="its-floating-item-card"
                        style={{ '--its-color': its.color }}
                        onClick={() => {
                          playSound('pop', soundEnabled);
                          setMobileDetailId(its.id);
                        }}
                      >
                        <div className="its-floating-item-top">
                          <span className="its-floating-item-emoji">{its.emoji}</span>
                          <div className="its-floating-item-text">
                            <h4>{its.name}</h4>
                            <p>{its.alias}</p>
                          </div>
                          <span className="its-floating-item-arrow">➜</span>
                        </div>
                        <div className="its-floating-item-badges">
                          <span className={`cure-badge ${its.curable ? 'cure-yes' : 'cure-treatable'}`}>
                            {its.curable ? 'Curable 100%' : 'Tratable'}
                          </span>
                          <span className="quick-tag">{its.type.split(' (')[0]}</span>
                        </div>
                      </button>
                    ))}

                    {filteredData.length === 0 && (
                      <div className="empty-results-box">
                        <p>No encontramos coincidencias. ¡Prueba otra palabra!</p>
                      </div>
                    )}
                  </div>

                  {/* Mobile Compact Semáforo */}
                  <div className="its-floating-traffic">
                    <h4 className="its-floating-traffic-title">🚦 Semáforo: ¿Cuándo ir al médico?</h4>
                    <div className="its-floating-traffic-stack">
                      <div className="traffic-card red-zone">
                        <div className="traffic-header">
                          <span className="light-dot red-dot"></span>
                          <h4>ROJO: Consulta Hoy</h4>
                        </div>
                        <ul>
                          <li>Llagas, úlceras o heridas abiertas.</li>
                          <li>Secreción con pus o dolor intenso repentino.</li>
                        </ul>
                      </div>
                      <div className="traffic-card yellow-zone">
                        <div className="traffic-header">
                          <span className="light-dot yellow-dot"></span>
                          <h4>AMARILLO: Esta Semana</h4>
                        </div>
                        <ul>
                          <li>Picazón, ardor al orinar o flujo distinto.</li>
                          <li>Rotura de condón o sexo sin protección.</li>
                        </ul>
                      </div>
                      <div className="traffic-card green-zone">
                        <div className="traffic-header">
                          <span className="light-dot green-dot"></span>
                          <h4>VERDE: Chequeo Anual</h4>
                        </div>
                        <ul>
                          <li>Chequeo preventivo aunque te sientas bien.</li>
                          <li>Vacunas (VPH / Hepatitis B) y PrEP.</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* VIEW 2: FULL INFECTION CONTENT RESIZED FOR PHONE */
                <div className="its-floating-detail-view" style={{ '--its-color': selectedMobileIts.color }}>
                  <div className="its-detail-hero-card">
                    <div className="its-detail-hero-top">
                      <span className="its-detail-hero-emoji">{selectedMobileIts.emoji}</span>
                      <div>
                        <h3 className="its-detail-hero-name">{selectedMobileIts.name}</h3>
                        <p className="its-detail-hero-alias">{selectedMobileIts.alias}</p>
                      </div>
                    </div>

                    <div className="its-detail-meta-pills">
                      <span
                        className={`cure-badge ${
                          selectedMobileIts.curable ? 'cure-yes' : 'cure-treatable'
                        }`}
                      >
                        {selectedMobileIts.curable ? 'Curable 100%' : 'Tratable y Controlable'}
                      </span>
                      <span className="quick-tag">Tipo: {selectedMobileIts.type}</span>
                    </div>

                    <p className="its-detail-frequency">
                      <strong>Frecuencia en jóvenes:</strong> {selectedMobileIts.commonInTeens}
                    </p>
                  </div>

                  <div className="its-detail-section-card">
                    <h4 className="detail-title">📍 ¿Cómo se transmite?</h4>
                    <p className="detail-text">{selectedMobileIts.transmission}</p>
                  </div>

                  <div className="its-detail-section-card">
                    <h4 className="detail-title">⚠️ Síntomas más comunes</h4>
                    <div className="its-mobile-symptoms-stack">
                      <div className="symptom-box">
                        <span className="gender-label">👦 En personas con pene:</span>
                        <p>{selectedMobileIts.symptoms.males}</p>
                      </div>
                      <div className="symptom-box">
                        <span className="gender-label">👧 En personas con vagina:</span>
                        <p>{selectedMobileIts.symptoms.females}</p>
                      </div>
                    </div>
                  </div>

                  <div className="its-detail-section-card">
                    <h4 className="detail-title">🛡️ ¿Cómo prevenirla?</h4>
                    <p className="detail-text">{selectedMobileIts.prevention}</p>
                  </div>

                  <div className="detail-block myth-highlight">
                    <h4 className="detail-title">💡 Mito vs Realidad</h4>
                    <p className="detail-text">{selectedMobileIts.myth}</p>
                  </div>

                  <div className="its-mobile-action-callout">
                    <span className="action-tag">🚀 Plan de Acción:</span>
                    <p>{selectedMobileIts.actionPlan}</p>
                  </div>

                  <div className="its-floating-detail-nav">
                    <button
                      type="button"
                      className="btn-secondary its-detail-nav-btn"
                      onClick={() => handleNavigateDetail(-1)}
                    >
                      ◀ Anterior
                    </button>
                    <button
                      type="button"
                      className="btn-secondary its-detail-nav-btn"
                      onClick={() => handleNavigateDetail(1)}
                    >
                      Siguiente ▶
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Floating Footer Close Button */}
            <div className="its-floating-footer">
              <button
                type="button"
                className="btn-primary its-floating-footer-close"
                onClick={closeMobileExplorer}
              >
                Cerrar Explorador ✖
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
