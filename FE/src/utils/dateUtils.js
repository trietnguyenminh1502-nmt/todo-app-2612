export const formatDate = (dateInput) => {
  if (!dateInput) return '—';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
};

export const formatDateTime = (dateInput) => {
  if (!dateInput) return '—';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

export const isTaskOverdue = (task) => {
  if (!task || task.isCompleted || !task.deadline) return false;
  return new Date(task.deadline).getTime() < Date.now();
};

export const toDateTimeLocalValue = (dateInput) => {
  const date = dateInput ? new Date(dateInput) : getDefaultDeadlineDate();
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

export const getDefaultDeadlineDate = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(17, 0, 0, 0);
  return tomorrow;
};

export const getTaskStatusMeta = (task) => {
  if (task.isCompleted) {
    return {
      key: 'completed',
      label: 'Đã hoàn thành',
      className: 'status-badge--completed',
    };
  }
  if (isTaskOverdue(task)) {
    return {
      key: 'overdue',
      label: 'Đã quá hạn',
      className: 'status-badge--overdue',
    };
  }
  return {
    key: 'incomplete',
    label: 'Chưa hoàn thành',
    className: 'status-badge--incomplete',
  };
};

export const PRIORITY_CONFIG = {
  High: {
    label: 'High',
    viLabel: 'Cao',
    className: 'priority-badge--high',
  },
  Medium: {
    label: 'Medium',
    viLabel: 'Trung bình',
    className: 'priority-badge--medium',
  },
  Low: {
    label: 'Low',
    viLabel: 'Thấp',
    className: 'priority-badge--low',
  },
};
