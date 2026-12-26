import { Check, Pencil, Trash2 } from 'lucide-react';
import {
  formatDate,
  formatDateTime,
  isTaskOverdue,
  getTaskStatusMeta,
  PRIORITY_CONFIG,
} from '../utils/dateUtils';

export default function TaskList({ tasks, onToggle, onEdit, onDelete, busyId }) {
  return (
    <div className="table-card">
      <div className="table-scroll">
        <table className="task-table">
          <thead>
            <tr>
              <th style={{ width: '44px' }}>Xong</th>
              <th>Tên công việc</th>
              <th>Ngày tạo</th>
              <th>Hạn hoàn thành</th>
              <th>Mức độ ưu tiên</th>
              <th>Trạng thái</th>
              <th style={{ width: '104px', textAlign: 'right' }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => {
              const overdue = isTaskOverdue(task);
              const statusMeta = getTaskStatusMeta(task);
              const priorityMeta = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.Medium;
              const isBusy = busyId === task._id;

              return (
                <tr
                  key={task._id}
                  className={task.isCompleted ? 'task-row--completed' : ''}
                >
                  <td>
                    <button
                      type="button"
                      className={`check-toggle ${
                        task.isCompleted ? 'check-toggle--checked' : ''
                      }`}
                      onClick={() => onToggle(task)}
                      disabled={isBusy}
                      title={
                        task.isCompleted
                          ? 'Chuyển sang chưa hoàn thành'
                          : 'Đánh dấu hoàn thành'
                      }
                      aria-label={`Đổi trạng thái ${task.title}`}
                    >
                      {task.isCompleted && <Check size={13} strokeWidth={3} />}
                    </button>
                  </td>
                  <td>
                    <div className="task-table__title">{task.title}</div>
                    {task.description && (
                      <div className="task-table__desc">{task.description}</div>
                    )}
                  </td>
                  <td className="task-table__date">{formatDate(task.createdAt)}</td>
                  <td
                    className={`task-table__date ${
                      overdue ? 'task-table__date--overdue' : ''
                    }`}
                  >
                    {formatDateTime(task.deadline)}
                  </td>
                  <td>
                    <span className={`priority-badge ${priorityMeta.className}`}>
                      {priorityMeta.label}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${statusMeta.className}`}>
                      {statusMeta.label}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="icon-btn icon-btn--sm"
                        onClick={() => onEdit(task)}
                        title="Cập nhật công việc"
                        aria-label={`Sửa ${task.title}`}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn--sm icon-btn--danger"
                        onClick={() => onDelete(task)}
                        title="Xóa công việc"
                        aria-label={`Xóa ${task.title}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
