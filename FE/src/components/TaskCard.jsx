import { Calendar, Clock, Pencil, Trash2, Check } from 'lucide-react';
import {
  formatDate,
  formatDateTime,
  isTaskOverdue,
  getTaskStatusMeta,
  PRIORITY_CONFIG,
} from '../utils/dateUtils';

export default function TaskCard({ task, onToggle, onEdit, onDelete, busyId }) {
  const overdue = isTaskOverdue(task);
  const statusMeta = getTaskStatusMeta(task);
  const priorityMeta = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.Medium;
  const isBusy = busyId === task._id;

  return (
    <article
      className={`task-card ${task.isCompleted ? 'task-card--completed' : ''} ${
        overdue ? 'task-card--overdue' : ''
      }`}
    >
      <div className="task-card__header">
        <button
          type="button"
          className={`check-toggle ${task.isCompleted ? 'check-toggle--checked' : ''}`}
          onClick={() => onToggle(task)}
          disabled={isBusy}
          title={
            task.isCompleted
              ? 'Chuyển sang chưa hoàn thành'
              : 'Đánh dấu đã hoàn thành'
          }
          aria-label={
            task.isCompleted
              ? `Đánh dấu "${task.title}" chưa hoàn thành`
              : `Đánh dấu "${task.title}" đã hoàn thành`
          }
        >
          {task.isCompleted && <Check size={13} strokeWidth={3} />}
        </button>

        <span className={`status-badge ${statusMeta.className}`}>
          {statusMeta.label}
        </span>

        <div className="task-card__actions">
          <button
            type="button"
            className="icon-btn icon-btn--sm"
            onClick={() => onEdit(task)}
            title="Cập nhật công việc"
            aria-label={`Sửa công việc ${task.title}`}
          >
            <Pencil size={14} />
          </button>
          <button
            type="button"
            className="icon-btn icon-btn--sm icon-btn--danger"
            onClick={() => onDelete(task)}
            title="Xóa công việc"
            aria-label={`Xóa công việc ${task.title}`}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <h3 className="task-card__title">{task.title}</h3>

      {task.description ? (
        <p className="task-card__desc">{task.description}</p>
      ) : (
        <p className="task-card__desc task-card__desc--empty">Không có mô tả chi tiết</p>
      )}

      <div className="task-card__meta">
        <div className={`meta-row ${overdue ? 'meta-row--overdue' : ''}`}>
          <Clock size={13} />
          <span>Hạn: {formatDateTime(task.deadline)}</span>
        </div>
        <div className="meta-row">
          <Calendar size={13} />
          <span>Tạo: {formatDate(task.createdAt)}</span>
        </div>
      </div>

      <div className="task-card__footer">
        <span className={`priority-badge ${priorityMeta.className}`}>
          {priorityMeta.label}
        </span>

        <button
          type="button"
          className="text-action-btn"
          onClick={() => onToggle(task)}
          disabled={isBusy}
        >
          {task.isCompleted ? 'Mở lại' : 'Hoàn thành'}
        </button>
      </div>
    </article>
  );
}
