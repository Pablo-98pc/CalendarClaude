import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import {
  getMonthName, getDayName, getDayNameFull,
  isSameDay, isToday, getMonthDays, getWeekDays,
  getHours, formatHour, addDays, addMonths,
} from '../helpers/dateUtils';
import mockEvents from '../data/mockEvents';
import './Calendar.css';

// ─── Icons (inline SVGs) ────────────────────────────────────────

const IconPlus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

const IconChevronLeft = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6"/>
  </svg>
);

const IconChevronRight = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6"/>
  </svg>
);

const IconClock = () => (
  <svg className="modal-field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
);

const IconMapPin = () => (
  <svg className="modal-field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
  </svg>
);

const IconUser = () => (
  <svg className="modal-field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
  </svg>
);

const IconStethoscope = () => (
  <svg className="modal-field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/>
    <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/>
  </svg>
);

const IconFileText = () => (
  <svg className="modal-field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
  </svg>
);

const IconSearch = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

const IconX = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);


// ─── RIGHT PANEL ────────────────────────────────────────────────

const formatTime24 = (date) => {
  return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
};

function RightPanel({ currentDate, selectedDate, onSelectDate, events, onEventClick }) {
  const [miniDate, setMiniDate] = useState(new Date(currentDate));
  const miniDays = useMemo(() => getMonthDays(miniDate.getFullYear(), miniDate.getMonth()), [miniDate]);
  const dayNames = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

  const upcomingEvents = useMemo(() => {
    const now = new Date();
    return events
      .filter(e => e.start >= now)
      .sort((a, b) => a.start - b.start)
      .slice(0, 3);
  }, [events]);

  return (
    <aside className="right-panel">
      <div className="mini-calendar">
        <div className="mini-calendar-header">
          <span>{getMonthName(miniDate.getMonth())} {miniDate.getFullYear()}</span>
          <div className="mini-calendar-nav">
            <button onClick={() => setMiniDate(addMonths(miniDate, -1))}><IconChevronLeft /></button>
            <button onClick={() => setMiniDate(addMonths(miniDate, 1))}><IconChevronRight /></button>
          </div>
        </div>
        <div className="mini-calendar-grid">
          {dayNames.map(d => (
            <div className="mini-calendar-day-name" key={d}>{d}</div>
          ))}
          {miniDays.map(({ date, isCurrentMonth }, i) => (
            <div
              key={i}
              className={`mini-calendar-day${!isCurrentMonth ? ' other-month' : ''}${isToday(date) ? ' today' : ''}${selectedDate && isSameDay(date, selectedDate) ? ' selected' : ''}`}
              onClick={() => onSelectDate(date)}
            >
              {date.getDate()}
            </div>
          ))}
        </div>
      </div>

      <div className="right-panel-section-title">Próximas citas</div>
      <div className="upcoming-list">
        {upcomingEvents.map(ev => (
          <div className="upcoming-item" key={ev.id} onClick={() => onEventClick(ev)}>
            <div className="upcoming-color-bar" />
            <div className="upcoming-info">
              <div className="upcoming-name">{ev.title}</div>
              <div className="upcoming-time">
                {ev.start.getDate()}/{(ev.start.getMonth() + 1).toString().padStart(2, '0')} — {formatTime24(ev.start)} - {formatTime24(ev.end)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}


// ─── MONTH VIEW ─────────────────────────────────────────────────

function MonthView({ currentDate, events, onEventClick, onSelectDate }) {
  const days = useMemo(() => getMonthDays(currentDate.getFullYear(), currentDate.getMonth()), [currentDate]);
  const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  const getEventsForDay = useCallback((date) => {
    return events.filter(e => isSameDay(e.start, date));
  }, [events]);

  return (
    <div className="month-view">
      <div className="month-day-names">
        {dayNames.map(d => <div className="month-day-name" key={d}>{d}</div>)}
      </div>
      <div className="month-grid">
        {days.map(({ date, isCurrentMonth }, i) => {
          const dayEvents = getEventsForDay(date);
          const maxVisible = 3;
          return (
            <div
              key={i}
              className={`month-cell${!isCurrentMonth ? ' other-month' : ''}${isToday(date) ? ' today' : ''}`}
              onClick={() => onSelectDate(date)}
            >
              <div className="month-cell-day">{date.getDate()}</div>
              <div className="month-cell-events">
                {dayEvents.slice(0, maxVisible).map(ev => (
                  <div
                    key={ev.id}
                    className={`month-event color-${ev.color}`}
                    onClick={(e) => { e.stopPropagation(); onEventClick(ev); }}
                  >
                    {ev.title}
                  </div>
                ))}
                {dayEvents.length > maxVisible && (
                  <div className="month-more-events">+{dayEvents.length - maxVisible} más</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}


// ─── WEEK VIEW ──────────────────────────────────────────────────

function WeekView({ currentDate, events, onEventClick }) {
  const weekDays = useMemo(() => getWeekDays(currentDate), [currentDate]);
  const hours = getHours();
  const bodyRef = useRef(null);

  const SLOT_HEIGHT = 48;

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 7 * SLOT_HEIGHT;
    }
  }, [currentDate]);

  const getEventsForDay = useCallback((date) => {
    return events.filter(e => isSameDay(e.start, date));
  }, [events]);

  const getEventStyle = (event) => {
    const startMinutes = event.start.getHours() * 60 + event.start.getMinutes();
    const endMinutes = event.end.getHours() * 60 + event.end.getMinutes();
    const duration = endMinutes - startMinutes;
    const pxPerMin = SLOT_HEIGHT / 60;
    return {
      top: `${startMinutes * pxPerMin}px`,
      height: `${Math.max(duration * pxPerMin, 18)}px`,
    };
  };

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const pxPerMin = SLOT_HEIGHT / 60;

  return (
    <div className="week-view">
      <div className="week-header">
        <div className="week-header-gutter" />
        {weekDays.map((date, i) => (
          <div key={i} className={`week-header-day${isToday(date) ? ' today' : ''}`}>
            <div className="week-header-day-name">{getDayName(date.getDay())}</div>
            <div className="week-header-day-number">{date.getDate()}</div>
          </div>
        ))}
      </div>
      <div className="week-body" ref={bodyRef}>
        <div className="week-time-column">
          {hours.map(h => (
            <div className="week-time-slot-label" key={h}>{h > 0 ? formatHour(h) : ''}</div>
          ))}
        </div>
        {weekDays.map((date, dayIdx) => {
          const dayEvents = getEventsForDay(date);
          return (
            <div className="week-day-column" key={dayIdx}>
              {hours.map(h => (
                <div className="week-time-slot" key={h} />
              ))}
              {dayEvents.map(ev => (
                <div
                  key={ev.id}
                  className="week-event"
                  style={getEventStyle(ev)}
                  onClick={() => onEventClick(ev)}
                >
                  <div className="week-event-title">{ev.title}</div>
                  <div className="week-event-time">
                    {formatTime24(ev.start)} – {formatTime24(ev.end)}
                  </div>
                </div>
              ))}
              {isToday(date) && (
                <div className="current-time-line" style={{ top: `${currentMinutes * pxPerMin}px` }} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}


// ─── DAY VIEW ───────────────────────────────────────────────────

function DayView({ currentDate, events, onEventClick }) {
  const hours = getHours();
  const bodyRef = useRef(null);

  const SLOT_HEIGHT = 48;

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 7 * SLOT_HEIGHT;
    }
  }, [currentDate]);

  const dayEvents = useMemo(() => {
    return events.filter(e => isSameDay(e.start, currentDate));
  }, [events, currentDate]);

  const getEventStyle = (event) => {
    const startMinutes = event.start.getHours() * 60 + event.start.getMinutes();
    const endMinutes = event.end.getHours() * 60 + event.end.getMinutes();
    const duration = endMinutes - startMinutes;
    const pxPerMin = SLOT_HEIGHT / 60;
    return {
      top: `${startMinutes * pxPerMin}px`,
      height: `${Math.max(duration * pxPerMin, 24)}px`,
    };
  };

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const pxPerMin = SLOT_HEIGHT / 60;

  return (
    <div className="day-view">
      <div className="day-header">
        <div className="week-header-gutter" />
        <div className={`day-header-info${isToday(currentDate) ? ' today' : ''}`}>
          <div className="day-header-number">{currentDate.getDate()}</div>
          <div className="day-header-text">
            <div className="day-header-day-name">{getDayNameFull(currentDate.getDay())}</div>
            <div className="day-header-date-full">
              {getMonthName(currentDate.getMonth())} {currentDate.getFullYear()}
            </div>
          </div>
        </div>
      </div>
      <div className="day-body" ref={bodyRef}>
        <div className="day-time-column">
          {hours.map(h => (
            <div className="week-time-slot-label" key={h}>{h > 0 ? formatHour(h) : ''}</div>
          ))}
        </div>
        <div className="day-events-column">
          {hours.map(h => (
            <div className="week-time-slot" key={h} />
          ))}
          {dayEvents.map(ev => (
            <div
              key={ev.id}
              className="day-event"
              style={getEventStyle(ev)}
              onClick={() => onEventClick(ev)}
            >
              <div className="day-event-title">{ev.title}</div>
              <div className="day-event-time">
                {formatTime24(ev.start)} – {formatTime24(ev.end)}
              </div>
              {ev.notes && <div className="day-event-desc">{ev.notes}</div>}
            </div>
          ))}
          {isToday(currentDate) && (
            <div className="current-time-line" style={{ top: `${currentMinutes * pxPerMin}px` }} />
          )}
        </div>
      </div>
    </div>
  );
}


// ─── EVENT MODAL ────────────────────────────────────────────────

function EventModal({ event, onClose }) {
  if (!event) return null;

  const formatDate = (date) => {
    return date.toLocaleDateString('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-color-bar" />
        <div className="modal-header">
          <div className="modal-title">{event.title}</div>
          <button className="modal-close" onClick={onClose}><IconX /></button>
        </div>
        <div className="modal-body">
          <div className="modal-field">
            <IconUser />
            <div className="modal-field-content">
              <div className="modal-field-label">Paciente</div>
              <div className="modal-field-value">{event.title}</div>
            </div>
          </div>
          <div className="modal-field">
            <IconClock />
            <div className="modal-field-content">
              <div className="modal-field-label">Fecha y hora</div>
              <div className="modal-field-value">
                {formatDate(event.start)}
              </div>
              <div className="modal-field-value" style={{ color: 'var(--text-secondary)' }}>
                {formatTime24(event.start)} – {formatTime24(event.end)}
              </div>
            </div>
          </div>
          {event.notes && (
            <div className="modal-field">
              <IconFileText />
              <div className="modal-field-content">
                <div className="modal-field-label">Notas</div>
                <div className="modal-field-value">{event.notes}</div>
              </div>
            </div>
          )}
        </div>
        <div className="modal-actions">
          <button className="modal-btn modal-btn-primary">Reprogramar</button>
          <button className="modal-btn modal-btn-secondary" onClick={onClose}>Cerrar</button>
          <button className="modal-btn modal-btn-danger">Cancelar cita</button>
        </div>
      </div>
    </div>
  );
}


// ─── MAIN CALENDAR ──────────────────────────────────────────────

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [view, setView] = useState('week');
  const [selectedEvent, setSelectedEvent] = useState(null);

  const navigatePrev = () => {
    if (view === 'month') setCurrentDate(addMonths(currentDate, -1));
    else if (view === 'week') setCurrentDate(addDays(currentDate, -7));
    else setCurrentDate(addDays(currentDate, -1));
  };

  const navigateNext = () => {
    if (view === 'month') setCurrentDate(addMonths(currentDate, 1));
    else if (view === 'week') setCurrentDate(addDays(currentDate, 7));
    else setCurrentDate(addDays(currentDate, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  const handleSelectDate = (date) => {
    setSelectedDate(date);
    setCurrentDate(date);
    if (view === 'month') {
      setView('day');
    }
  };

  const getPeriodLabel = () => {
    if (view === 'month') {
      return `${getMonthName(currentDate.getMonth())} ${currentDate.getFullYear()}`;
    }
    if (view === 'week') {
      const weekDays = getWeekDays(currentDate);
      const start = weekDays[0];
      const end = weekDays[6];
      if (start.getMonth() === end.getMonth()) {
        return `${start.getDate()} – ${end.getDate()} ${getMonthName(start.getMonth())} ${start.getFullYear()}`;
      }
      return `${start.getDate()} ${getMonthName(start.getMonth())} – ${end.getDate()} ${getMonthName(end.getMonth())} ${end.getFullYear()}`;
    }
    return `${currentDate.getDate()} de ${getMonthName(currentDate.getMonth())} ${currentDate.getFullYear()}`;
  };

  return (
    <div className="calendar-app">
      <div className="main-content">
        <header className="calendar-header">
          <div className="header-left">
            <button className="today-btn" onClick={goToToday}>Hoy</button>
            <div className="nav-arrows">
              <button className="nav-arrow" onClick={navigatePrev}><IconChevronLeft /></button>
              <button className="nav-arrow" onClick={navigateNext}><IconChevronRight /></button>
            </div>
            <div className="current-period">{getPeriodLabel()}</div>
          </div>
          <div className="header-right">
            <div className="view-switcher">
              {[
                { key: 'day', label: 'Día' },
                { key: 'week', label: 'Semana' },
                { key: 'month', label: 'Mes' },
              ].map(v => (
                <button
                  key={v.key}
                  className={`view-btn${view === v.key ? ' active' : ''}`}
                  onClick={() => setView(v.key)}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>
        </header>

        <div className="calendar-body">
          {view === 'month' && (
            <MonthView
              currentDate={currentDate}
              events={mockEvents}
              onEventClick={setSelectedEvent}
              onSelectDate={handleSelectDate}
            />
          )}
          {view === 'week' && (
            <WeekView
              currentDate={currentDate}
              events={mockEvents}
              onEventClick={setSelectedEvent}
            />
          )}
          {view === 'day' && (
            <DayView
              currentDate={currentDate}
              events={mockEvents}
              onEventClick={setSelectedEvent}
            />
          )}
        </div>
      </div>

      <RightPanel
        currentDate={currentDate}
        selectedDate={selectedDate}
        onSelectDate={handleSelectDate}
        events={mockEvents}
        onEventClick={setSelectedEvent}
      />

      {selectedEvent && (
        <EventModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
      )}
    </div>
  );
}
