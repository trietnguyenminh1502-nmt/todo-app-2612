import { useEffect, useState } from 'react';
import { X, CalendarClock, Flag } from 'lucide-react';
import { toDateTimeLocalValue } from '../utils/dateUtils';

const PRIORITIES = [
  { value: 'Low', label: 'Low', desc: 'Thấp' },
  { value: 'Medium', label: 'Medium', desc: 'Trung bình' },
  { value: 'High', label: 'High', desc: 'Cao' },
];

export default function TaskModal({
  isOpen,
  mode,
  initialTask,
  onClose,
  onSubmit,
  submitting,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (mode === 'edit' && initialTask) {
      setTitle(initialTask.title || '');
      setDescription(initialTask.description || '');
      setDeadline(toDateTimeLocalValue(initialTask.deadline));
      setPriority(initialTask.priority || 'Medium');
    } else {
      setTitle('');
      setDescription('');
      setDeadline(toDateTimeLocalValue());
      setPriority('Medium');
    }
    setError('');
  }, [isOpen, mode, initialTask]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Vui lòng nhập tên công việc.');
      return;
    }
    if (!deadline) {
      setError('Vui lòng chọn ngày giờ hết hạn.');
      return;
    }
    const parsedDeadline = new Date(deadline);
    if (Number.isNaN(parsedDeadline.getTime())) {
      setError('Ngày hết hạn không hợp lệ.');
      return;
    }

    setError('');
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        deadline: parsedDeadline.toISOString(),
        priority,
      });
    } catch (errMsg) {
      setError(typeof errMsg === 'string' ? errMsg : 'Không thể lưu công việc.');
    }
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="modal">
        <div className="modal__header">
          <div>
            <h2 id="task-modal-title" className="modal__title">
              {mode === 'edit' ? 'Cập nhật công việc' : 'Thêm công việc mới'}
            </h2>
            <p className="modal__subtitle">
              {mode === 'edit'
                ? 'Chỉnh sửa nội dung, hạn hoàn thành hoặc mức độ ưu tiên'
                : 'Điền thông tin để tạo nhiệm vụ mới trong hệ thống'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="Đóng hộp thoại"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal__form" noValidate>
          {error && (
            <div className="form-alert" role="alert">
              {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="task-title" className="form-label">
              Tên công việc <span className="required">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              className="form-input"
              placeholder="Ví dụ: Hoàn thiện API thống kê công việc..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
              autoFocus
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="task-description" className="form-label">
              Mô tả chi tiết
            </label>
            <textarea
              id="task-description"
              className="form-textarea"
              placeholder="Nhập ghi chú, yêu cầu cụ thể hoặc các đầu mục cần làm..."
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={2000}
            />
          </div>

          <div className="form-group">
            <label htmlFor="task-deadline" className="form-label">
              <CalendarClock size={14} /> Hạn hoàn thành <span className="required">*</span>
            </label>
            <input
              id="task-deadline"
              type="datetime-local"
              className="form-input"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <span className="form-label">
              <Flag size={14} /> Mức độ ưu tiên
            </span>
            <div className="priority-picker">
              {PRIORITIES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={`priority-option priority-option--${item.value.toLowerCase()} ${
                    priority === item.value ? 'priority-option--selected' : ''
                  }`}
                  onClick={() => setPriority(item.value)}
                >
                  <strong>{item.label}</strong>
                  <span>{item.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="modal__footer">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={submitting}
            >
              {submitting
                ? 'Đang lưu...'
                : mode === 'edit'
                ? 'Lưu thay đổi'
                : 'Thêm công việc'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
