import { LayoutGrid, List, ArrowUpDown, Filter } from 'lucide-react';

const FILTER_TABS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'incomplete', label: 'Chưa hoàn thành' },
  { id: 'completed', label: 'Đã hoàn thành' },
  { id: 'high', label: 'Ưu tiên cao' },
  { id: 'overdue', label: 'Quá hạn' },
];

export default function FilterBar({
  viewMode,
  onChangeViewMode,
  activeFilter,
  onChangeFilter,
  priorityFilter,
  onChangePriorityFilter,
  sortBy,
  onChangeSortBy,
}) {
  return (
    <div className="toolbar">
      <div className="toolbar__left">
        <div className="view-switch" role="group" aria-label="Chế độ hiển thị">
          <button
            type="button"
            className={`view-switch__btn ${viewMode === 'board' ? 'view-switch__btn--active' : ''}`}
            onClick={() => onChangeViewMode('board')}
            title="Chế độ bảng (Board)"
          >
            <LayoutGrid size={16} />
            <span>Bảng</span>
          </button>
          <button
            type="button"
            className={`view-switch__btn ${viewMode === 'list' ? 'view-switch__btn--active' : ''}`}
            onClick={() => onChangeViewMode('list')}
            title="Chế độ danh sách (List)"
          >
            <List size={16} />
            <span>Danh sách</span>
          </button>
        </div>

        <div className="filter-pills" role="tablist" aria-label="Lọc công việc">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeFilter === tab.id}
              className={`filter-pill ${activeFilter === tab.id ? 'filter-pill--active' : ''}`}
              onClick={() => onChangeFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="toolbar__right">
        <label className="select-wrap" title="Lọc theo mức độ ưu tiên">
          <Filter size={14} className="select-wrap__icon" />
          <select
            value={priorityFilter}
            onChange={(e) => onChangePriorityFilter(e.target.value)}
            aria-label="Lọc theo mức độ ưu tiên"
          >
            <option value="all">Tất cả ưu tiên</option>
            <option value="High">Ưu tiên: High</option>
            <option value="Medium">Ưu tiên: Medium</option>
            <option value="Low">Ưu tiên: Low</option>
          </select>
        </label>

        <label className="select-wrap" title="Sắp xếp công việc">
          <ArrowUpDown size={14} className="select-wrap__icon" />
          <select
            value={sortBy}
            onChange={(e) => onChangeSortBy(e.target.value)}
            aria-label="Sắp xếp công việc"
          >
            <option value="newest">Mới tạo nhất</option>
            <option value="deadline_asc">Hạn gần nhất</option>
            <option value="deadline_desc">Hạn xa nhất</option>
            <option value="priority">Mức ưu tiên cao</option>
            <option value="oldest">Cũ nhất</option>
          </select>
        </label>
      </div>
    </div>
  );
}
