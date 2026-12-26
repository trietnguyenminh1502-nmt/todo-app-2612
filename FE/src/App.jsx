import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Menu,
  Plus,
  Search,
  RefreshCw,
  X,
  ClipboardList,
  AlertTriangle,
} from 'lucide-react';
import {
  fetchTasks,
  fetchTaskStats,
  createTask,
  updateTask,
  toggleTaskCompletion,
  deleteTask,
  extractErrorMessage,
} from './services/taskApi';
import Sidebar from './components/Sidebar';
import StatsGrid from './components/StatsGrid';
import FilterBar from './components/FilterBar';
import TaskBoard from './components/TaskBoard';
import TaskList from './components/TaskList';
import TaskModal from './components/TaskModal';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import Toast from './components/Toast';

const FILTER_TITLES = {
  all: 'Tất cả công việc',
  incomplete: 'Công việc chưa hoàn thành',
  completed: 'Công việc đã hoàn thành',
  high: 'Công việc có mức ưu tiên cao',
  overdue: 'Công việc đã quá hạn',
};

const INITIAL_STATS = {
  total: 0,
  completed: 0,
  incomplete: 0,
  overdue: 0,
  highPriority: 0,
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(INITIAL_STATS);
  const [activeFilter, setActiveFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [viewMode, setViewMode] = useState('board');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [editingTask, setEditingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [deletingTask, setDeletingTask] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadData = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      setError('');
      try {
        const [taskData, statsData] = await Promise.all([
          fetchTasks({
            filter: activeFilter,
            priority: priorityFilter,
            search: debouncedSearch,
            sort: sortBy,
          }),
          fetchTaskStats(),
        ]);
        setTasks(taskData);
        setStats(statsData);
      } catch (err) {
        setError(extractErrorMessage(err));
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [activeFilter, priorityFilter, debouncedSearch, sortBy]
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleOpenCreateModal = () => {
    setModalMode('create');
    setEditingTask(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setModalMode('edit');
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleSubmitTask = async (payload) => {
    setSubmitting(true);
    try {
      if (modalMode === 'edit' && editingTask) {
        const res = await updateTask(editingTask._id, payload);
        showToast(res.message || 'Cập nhật công việc thành công');
      } else {
        const res = await createTask(payload);
        showToast(res.message || 'Thêm công việc thành công');
      }
      setModalOpen(false);
      setEditingTask(null);
      await loadData({ silent: true });
    } catch (err) {
      const msg = extractErrorMessage(err);
      showToast(msg, 'error');
      throw msg;
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleComplete = async (task) => {
    setBusyId(task._id);
    try {
      const res = await toggleTaskCompletion(task._id);
      showToast(res.message || 'Đã cập nhật trạng thái công việc');
      await loadData({ silent: true });
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    setDeleting(true);
    try {
      const res = await deleteTask(deletingTask._id);
      showToast(res.message || 'Xóa công việc thành công');
      setDeletingTask(null);
      await loadData({ silent: true });
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleResetFilters = () => {
    setActiveFilter('all');
    setPriorityFilter('all');
    setSearchInput('');
    setDebouncedSearch('');
  };

  const hasActiveFilters =
    activeFilter !== 'all' || priorityFilter !== 'all' || debouncedSearch.trim() !== '';

  return (
    <div className="app-shell">
      <Sidebar
        activeFilter={activeFilter}
        onSelectFilter={(filterId) => {
          setActiveFilter(filterId);
          if (filterId === 'high') setPriorityFilter('all');
        }}
        stats={stats}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="app-main">
        <header className="topbar">
          <div className="topbar__left">
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Mở thanh điều hướng"
            >
              <Menu size={20} />
            </button>

            <div className="search-box">
              <Search size={16} className="search-box__icon" />
              <input
                type="search"
                className="search-box__input"
                placeholder="Tìm kiếm công việc theo tên hoặc mô tả..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                aria-label="Tìm kiếm công việc"
              />
              {searchInput && (
                <button
                  type="button"
                  className="search-box__clear"
                  onClick={() => setSearchInput('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="topbar__right">
            <button
              type="button"
              className="icon-btn"
              onClick={() => loadData()}
              title="Làm mới dữ liệu"
              aria-label="Làm mới dữ liệu"
            >
              <RefreshCw size={17} className={loading ? 'spin' : ''} />
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={handleOpenCreateModal}
            >
              <Plus size={17} />
              <span>Thêm công việc</span>
            </button>
          </div>
        </header>

        <main className="content">
          <div className="page-header">
            <div>
              <h1 className="page-header__title">Công việc của tôi</h1>
              <p className="page-header__sub">
                {FILTER_TITLES[activeFilter] || 'Danh sách công việc'} • Hiển thị{' '}
                <strong>{tasks.length}</strong> mục
              </p>
            </div>
          </div>

          <StatsGrid
            stats={stats}
            activeFilter={activeFilter}
            onSelectFilter={(filterId) => setActiveFilter(filterId)}
          />

          <FilterBar
            viewMode={viewMode}
            onChangeViewMode={setViewMode}
            activeFilter={activeFilter}
            onChangeFilter={(filterId) => {
              setActiveFilter(filterId);
              if (filterId === 'high') setPriorityFilter('all');
            }}
            priorityFilter={priorityFilter}
            onChangePriorityFilter={(val) => {
              setPriorityFilter(val);
              if (activeFilter === 'high' && val !== 'all' && val !== 'High') {
                setActiveFilter('all');
              }
            }}
            sortBy={sortBy}
            onChangeSortBy={setSortBy}
          />

          {error && (
            <div className="error-banner" role="alert">
              <div className="error-banner__content">
                <AlertTriangle size={18} />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => loadData()}
              >
                Thử lại
              </button>
            </div>
          )}

          {loading ? (
            <div className="loading-grid" aria-busy="true">
              {[1, 2, 3].map((item) => (
                <div key={item} className="skeleton-card">
                  <div className="skeleton-line skeleton-line--sm" />
                  <div className="skeleton-line skeleton-line--lg" />
                  <div className="skeleton-line skeleton-line--md" />
                  <div className="skeleton-line skeleton-line--sm" />
                </div>
              ))}
            </div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state__icon">
                <ClipboardList size={30} />
              </div>
              <h2 className="empty-state__title">
                {hasActiveFilters
                  ? 'Không tìm thấy công việc phù hợp'
                  : 'Chưa có công việc nào'}
              </h2>
              <p className="empty-state__text">
                {hasActiveFilters
                  ? 'Hãy thử thay đổi bộ lọc, mức ưu tiên hoặc từ khóa tìm kiếm.'
                  : 'Bắt đầu tạo công việc đầu tiên để theo dõi thời hạn và tiến độ thực hiện.'}
              </p>
              <div className="empty-state__actions">
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={handleResetFilters}
                  >
                    Xóa bộ lọc
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={handleOpenCreateModal}
                >
                  <Plus size={16} />
                  <span>Thêm công việc mới</span>
                </button>
              </div>
            </div>
          ) : viewMode === 'board' ? (
            <TaskBoard
              tasks={tasks}
              onToggle={handleToggleComplete}
              onEdit={handleOpenEditModal}
              onDelete={setDeletingTask}
              onCreateNew={handleOpenCreateModal}
              busyId={busyId}
            />
          ) : (
            <TaskList
              tasks={tasks}
              onToggle={handleToggleComplete}
              onEdit={handleOpenEditModal}
              onDelete={setDeletingTask}
              busyId={busyId}
            />
          )}
        </main>
      </div>

      <TaskModal
        isOpen={modalOpen}
        mode={modalMode}
        initialTask={editingTask}
        onClose={() => {
          if (!submitting) {
            setModalOpen(false);
            setEditingTask(null);
          }
        }}
        onSubmit={handleSubmitTask}
        submitting={submitting}
      />

      <DeleteConfirmModal
        task={deletingTask}
        onCancel={() => {
          if (!deleting) setDeletingTask(null);
        }}
        onConfirm={handleConfirmDelete}
        deleting={deleting}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
