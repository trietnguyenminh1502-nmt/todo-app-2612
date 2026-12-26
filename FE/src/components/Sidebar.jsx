import {
  LayoutDashboard,
  ListTodo,
  CheckCircle2,
  Clock,
  Flame,
  AlertTriangle,
  X,
} from 'lucide-react';

const NAV_FILTERS = [
  { id: 'all', label: 'Tất cả công việc', icon: ListTodo, statKey: 'total' },
  { id: 'incomplete', label: 'Chưa hoàn thành', icon: Clock, statKey: 'incomplete' },
  { id: 'completed', label: 'Đã hoàn thành', icon: CheckCircle2, statKey: 'completed' },
  { id: 'high', label: 'Ưu tiên cao', icon: Flame, statKey: 'highPriority' },
  { id: 'overdue', label: 'Đã quá hạn', icon: AlertTriangle, statKey: 'overdue', danger: true },
];

export default function Sidebar({
  activeFilter,
  onSelectFilter,
  stats,
  mobileOpen,
  onCloseMobile,
}) {
  const completionRate =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <>
      {mobileOpen && <div className="sidebar-backdrop" onClick={onCloseMobile} />}
      <aside className={`sidebar ${mobileOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__brand">
          <div className="brand-mark">
            <div className="brand-mark__icon" aria-hidden="true">
              <LayoutDashboard size={18} />
            </div>
            <div>
              <div className="brand-mark__name">TaskAtlas</div>
              <div className="brand-mark__sub">Quản lý công việc</div>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn sidebar__close"
            onClick={onCloseMobile}
            aria-label="Đóng thanh điều hướng"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar__nav" aria-label="Bộ lọc công việc">
          <div className="sidebar__section-title">Không gian làm việc</div>
          <ul className="sidebar__list">
            {NAV_FILTERS.map((item) => {
              const Icon = item.icon;
              const isActive = activeFilter === item.id;
              const count = stats[item.statKey] ?? 0;

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`sidebar__item ${isActive ? 'sidebar__item--active' : ''} ${
                      item.danger && count > 0 ? 'sidebar__item--danger' : ''
                    }`}
                    onClick={() => {
                      onSelectFilter(item.id);
                      onCloseMobile();
                    }}
                  >
                    <span className="sidebar__item-left">
                      <Icon size={17} />
                      <span>{item.label}</span>
                    </span>
                    <span
                      className={`sidebar__badge ${
                        item.danger && count > 0 ? 'sidebar__badge--danger' : ''
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar__footer">
          <div className="progress-card">
            <div className="progress-card__header">
              <span>Tiến độ hoàn thành</span>
              <strong>{completionRate}%</strong>
            </div>
            <div className="progress-card__track" role="progressbar" aria-valuenow={completionRate} aria-valuemin={0} aria-valuemax={100}>
              <div
                className="progress-card__fill"
                style={{ width: `${completionRate}%` }}
              />
            </div>
            <p className="progress-card__meta">
              {stats.completed} / {stats.total} công việc đã xong
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
