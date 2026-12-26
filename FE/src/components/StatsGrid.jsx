import { Layers, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

export default function StatsGrid({ stats, activeFilter, onSelectFilter }) {
  const completionRate =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  const cards = [
    {
      id: 'all',
      label: 'Tổng số công việc',
      value: stats.total,
      sub: `${stats.highPriority} ưu tiên cao`,
      icon: Layers,
      accent: 'blue',
    },
    {
      id: 'completed',
      label: 'Đã hoàn thành',
      value: stats.completed,
      sub: `${completionRate}% tổng khối lượng`,
      icon: CheckCircle2,
      accent: 'green',
    },
    {
      id: 'incomplete',
      label: 'Chưa hoàn thành',
      value: stats.incomplete,
      sub: 'Đang cần thực hiện',
      icon: Clock,
      accent: 'amber',
    },
    {
      id: 'overdue',
      label: 'Công việc quá hạn',
      value: stats.overdue,
      sub: stats.overdue > 0 ? 'Cần xử lý ngay' : 'Đúng tiến độ',
      icon: AlertCircle,
      accent: 'red',
    },
  ];

  return (
    <section className="stats-grid" aria-label="Thống kê công việc">
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = activeFilter === card.id;
        return (
          <button
            key={card.id}
            type="button"
            className={`stat-card stat-card--${card.accent} ${
              isActive ? 'stat-card--active' : ''
            }`}
            onClick={() => onSelectFilter(card.id)}
          >
            <div className="stat-card__top">
              <span className="stat-card__label">{card.label}</span>
              <span className={`stat-card__icon stat-card__icon--${card.accent}`}>
                <Icon size={18} />
              </span>
            </div>
            <div className="stat-card__value">{card.value}</div>
            <div className="stat-card__sub">{card.sub}</div>
          </button>
        );
      })}
    </section>
  );
}
