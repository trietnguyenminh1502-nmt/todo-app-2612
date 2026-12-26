import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function DeleteConfirmModal({
  task,
  onCancel,
  onConfirm,
  deleting,
}) {
  useEffect(() => {
    if (!task) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !deleting) onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [task, deleting, onCancel]);

  if (!task) return null;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !deleting) onCancel();
      }}
    >
      <div className="modal modal--sm">
        <div className="modal__header">
          <div className="delete-header-icon">
            <AlertTriangle size={20} />
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        <div className="delete-modal__body">
          <h2 id="delete-modal-title" className="modal__title">
            Xác nhận xóa công việc
          </h2>
          <p className="delete-modal__text">
            Bạn có chắc chắn muốn xóa công việc{' '}
            <strong>&ldquo;{task.title}&rdquo;</strong> khỏi cơ sở dữ liệu? Hành động này
            không thể hoàn tác.
          </p>
        </div>

        <div className="modal__footer">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onCancel}
            disabled={deleting}
          >
            Hủy
          </button>
          <button
            type="button"
            className="btn btn--danger"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? 'Đang xóa...' : 'Xóa vĩnh viễn'}
          </button>
        </div>
      </div>
    </div>
  );
}
