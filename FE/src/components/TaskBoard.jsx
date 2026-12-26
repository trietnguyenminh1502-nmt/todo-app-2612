import { Plus } from 'lucide-react';
import { isTaskOverdue } from '../utils/dateUtils';
import TaskCard from './TaskCard';

export default function TaskBoard({
  tasks,
  onToggle,
  onEdit,
  onDelete,
  onCreateNew,
  busyId,
}) {
  const upcomingTasks = tasks.filter((t) => !t.isCompleted && !isTaskOverdue(t));
  const overdueTasks = tasks.filter((t) => !t.isCompleted && isTaskOverdue(t));
  const completedTasks = tasks.filter((t) => t.isCompleted);

  const columns = [
    {
      id: 'todo',
      title: 'Chưa hoàn thành',
      pillClass: 'column-pill--todo',
      items: upcomingTasks,
      showAdd: true,
      emptyText: 'Không có công việc đang chờ',
    },
    {
      id: 'overdue',
      title: 'Đã quá hạn',
      pillClass: 'column-pill--overdue',
      items: overdueTasks,
      showAdd: false,
      emptyText: 'Không có công việc quá hạn',
    },
    {
      id: 'completed',
      title: 'Đã hoàn thành',
      pillClass: 'column-pill--completed',
      items: completedTasks,
      showAdd: false,
      emptyText: 'Chưa có công việc hoàn thành',
    },
  ];

  return (
    <div className="kanban-board">
      {columns.map((col) => (
        <section key={col.id} className="kanban-column" aria-label={col.title}>
          <div className="kanban-column__header">
            <div className="kanban-column__title-group">
              <span className={`column-pill ${col.pillClass}`}>{col.title}</span>
              <span className="column-count">{col.items.length}</span>
            </div>
            {col.showAdd && (
              <button
                type="button"
                className="icon-btn icon-btn--sm"
                onClick={onCreateNew}
                title="Thêm công việc mới"
                aria-label="Thêm công việc mới"
              >
                <Plus size={16} />
              </button>
            )}
          </div>

          <div className="kanban-column__body">
            {col.items.length === 0 ? (
              <div className="column-empty">{col.emptyText}</div>
            ) : (
              col.items.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onToggle={onToggle}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  busyId={busyId}
                />
              ))
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
