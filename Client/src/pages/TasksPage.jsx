import TaskForm from '../Components/TaskForm'

const TasksPage = ({
  editingTask,
  error,
  filters,
  isLoading,
  isSaving,
  onCancelEdit,
  onChangeFilter,
  onCreateTask,
  onDeleteTask,
  onEditTask,
  onGenerateSummary,
  onToggleComplete,
  onUpdateTask,
  summarizingTaskId,
  tasks,
  user,
}) => {
  return (
    <section className="page-stack">
      <section className="hero-panel">
        <p className="eyebrow">Tasks</p>
        <h1>Organize work with more context.</h1>
        <p className="hero-copy">
          Create, edit, filter, complete, and summarize tasks in one workspace.
        </p>
      </section>

      <section className="content-grid page-grid">
        <div className="panel sticky-panel">
          <TaskForm
            key={editingTask ? editingTask._id : 'new-task-form'}
            defaultPriority={user.preferences.defaultPriority}
            editingTask={editingTask}
            isSaving={isSaving}
            onCancelEdit={onCancelEdit}
            onSubmit={editingTask ? onUpdateTask : onCreateTask}
          />
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <p className="section-label">Filters</p>
              <h2>Task board</h2>
            </div>
            <span className="task-count">{tasks.length} shown</span>
          </div>

          <div className="filters-grid">
            <div className="field-group">
              <label htmlFor="search">Search</label>
              <input
                id="search"
                name="search"
                value={filters.search}
                onChange={onChangeFilter}
                placeholder="Search title or description"
              />
            </div>
            <div className="field-group">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                value={filters.status}
                onChange={onChangeFilter}
              >
                <option value="all">All</option>
                <option value="open">Open</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div className="field-group">
              <label htmlFor="priorityFilter">Priority</label>
              <select
                id="priorityFilter"
                name="priority"
                value={filters.priority}
                onChange={onChangeFilter}
              >
                <option value="">All priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="field-group">
              <label htmlFor="categoryFilter">Category</label>
              <input
                id="categoryFilter"
                name="category"
                value={filters.category}
                onChange={onChangeFilter}
                placeholder="general, work, personal"
              />
            </div>
          </div>

          {error ? <p className="status-message error">{error}</p> : null}
          {isLoading ? <p className="status-message">Loading tasks...</p> : null}

          {!isLoading && tasks.length === 0 ? (
            <p className="status-message">
              No tasks match the current filters yet.
            </p>
          ) : null}

          <div className="task-list">
            {tasks.map((task) => (
              <article className="task-card" key={task._id}>
                <div className="task-card-top">
                  <div>
                    <h3>{task.title}</h3>
                    <p className="task-category">{task.category}</p>
                  </div>
                  <span className={`priority-badge ${task.priority}`}>
                    {task.priority}
                  </span>
                </div>
                <p>{task.description || 'No description yet.'}</p>
                <div className="task-meta">
                  <span>{task.isComplete ? 'Completed' : 'Open'}</span>
                  <span>
                    {task.dueDate
                      ? new Date(task.dueDate).toLocaleDateString('en-IN')
                      : 'No due date'}
                  </span>
                </div>

                {task.aiSummary ? (
                  <article className="assistant-card">
                    <p className="section-label">AI Summary</p>
                    <p>{task.aiSummary}</p>
                  </article>
                ) : null}

                <div className="task-actions">
                  <button
                    className="secondary-button"
                    type="button"
                    onClick={() => onEditTask(task)}
                  >
                    Edit
                  </button>
                  <button
                    className="secondary-button"
                    type="button"
                    onClick={() => onToggleComplete(task)}
                  >
                    {task.isComplete ? 'Mark open' : 'Mark complete'}
                  </button>
                  <button
                    className="secondary-button"
                    type="button"
                    onClick={() => onGenerateSummary(task._id)}
                    disabled={summarizingTaskId === task._id}
                  >
                    {summarizingTaskId === task._id
                      ? 'Summarizing...'
                      : 'AI summary'}
                  </button>
                  <button
                    className="secondary-button danger-button"
                    type="button"
                    onClick={() => onDeleteTask(task._id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </section>
  )
}

export default TasksPage
