import { useState } from 'react'
import { ClipboardList, Sparkles, WandSparkles } from 'lucide-react'
import TaskForm from '../Components/TaskForm'

const TasksPage = ({
  classrooms,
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
  onReviewTask,
  onSubmitAssignment,
  onToggleComplete,
  onUpdateTask,
  summarizingTaskId,
  tasks,
  user,
}) => {
  const roleToneClass = user.role === 'teacher' ? 'teacher-surface' : 'student-surface'
  const roleBandClass = user.role === 'teacher' ? 'teacher-band' : 'student-band'
  const [draftFeedback, setDraftFeedback] = useState({})
  const [draftFiles, setDraftFiles] = useState({})
  const [draftSubmission, setDraftSubmission] = useState({})
  const assetBaseUrl =
    import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'

  return (
    <section className="page-stack">
      <section className={`hero-panel role-surface ${roleToneClass}`}>
        <div className="hero-panel-header">
          <div>
            <p className="eyebrow">
              {user.role === 'teacher' ? 'Teacher Review Board' : 'Student Work Hub'}
            </p>
            <h1>
              {user.role === 'teacher'
                ? 'Organize assignments, reviews, and releases.'
                : 'Track assignments and personal work with clarity.'}
            </h1>
            <p className="hero-copy">
              {user.role === 'teacher'
                ? 'Create assignments, manage releases, and complete student review from one premium control board.'
                : 'See assigned work, submit files, and manage your own tasks from one calm study workspace.'}
            </p>
            <div className="hero-chip-row">
              <span className="hero-chip">
                <ClipboardList size={14} />
                {user.role === 'teacher' ? 'Assignment studio' : 'My assignments'}
              </span>
              <span className="hero-chip">
                <Sparkles size={14} />
                AI summaries
              </span>
            </div>
          </div>
          <div className="hero-icon-orb">
            <WandSparkles size={38} />
          </div>
        </div>
      </section>

      <section className="content-grid page-grid">
        <div className={`panel sticky-panel premium-panel role-surface ${roleToneClass}`}>
          <TaskForm
            classrooms={classrooms}
            key={editingTask ? editingTask._id : 'new-task-form'}
            defaultPriority={user.preferences.defaultPriority}
            editingTask={editingTask}
            isSaving={isSaving}
            onCancelEdit={onCancelEdit}
            onSubmit={editingTask ? onUpdateTask : onCreateTask}
            userRole={user.role}
          />
        </div>

        <div className={`panel premium-panel role-surface ${roleToneClass}`}>
          <div className="panel-header">
            <div>
              <p className="section-label">Filters</p>
              <h2>{user.role === 'teacher' ? 'Review board' : 'My task board'}</h2>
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
              <label htmlFor="viewFilter">View</label>
              <select
                id="viewFilter"
                name="view"
                value={filters.view}
                onChange={onChangeFilter}
              >
                <option value="all">All tasks</option>
                <option value="personal">Personal</option>
                {user.role === 'teacher' ? (
                  <option value="created">Assignments I created</option>
                ) : (
                  <option value="assigned">Assigned to me</option>
                )}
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
              <article
                className={`task-card role-surface ${
                  task.taskType === 'assignment' ? roleBandClass : 'neutral-surface'
                }`}
                key={task._id}
              >
                <div className="task-card-top">
                  <div>
                    <h3>{task.title}</h3>
                    <p className="task-category">{task.category}</p>
                    <p className="task-category">
                      {task.taskType === 'assignment'
                        ? `Assignment${task.assignedTo?.name ? ` for ${task.assignedTo.name}` : ''}`
                        : 'Personal task'}
                    </p>
                  </div>
                  <span className={`priority-badge ${task.priority}`}>
                    {task.priority}
                  </span>
                </div>
                <p>{task.description || 'No description yet.'}</p>
                <div className="task-meta">
                  <span>{task.status || (task.isComplete ? 'completed' : 'open')}</span>
                  <span>
                    {task.dueDate
                      ? new Date(task.dueDate).toLocaleDateString('en-IN')
                      : 'No due date'}
                  </span>
                </div>
                {user.role === 'teacher' &&
                task.taskType === 'assignment' &&
                task.visibleFrom &&
                new Date(task.visibleFrom) > new Date() ? (
                  <div className="task-meta">
                    <span>Scheduled release</span>
                    <span>
                      {new Date(task.visibleFrom).toLocaleString('en-IN')}
                    </span>
                  </div>
                ) : null}
                {task.grade !== null && task.grade !== undefined ? (
                  <div className="task-meta">
                    <span>Grade</span>
                    <span>{task.grade}/100</span>
                  </div>
                ) : null}
                {task.classroom?.name ? (
                  <div className="task-meta">
                    <span>Classroom: {task.classroom.name}</span>
                    <span>Created by: {task.createdBy?.name || 'You'}</span>
                  </div>
                ) : null}

                {task.aiSummary ? (
                  <article className="assistant-card">
                    <p className="section-label">AI Summary</p>
                    <p>{task.aiSummary}</p>
                  </article>
                ) : null}

                {user.role === 'student' && task.taskType === 'assignment' ? (
                  <article className="assistant-card">
                    <p className="section-label">Your submission</p>
                    <textarea
                      className="submission-area"
                      rows="4"
                      value={draftSubmission[task._id] ?? task.submissionText ?? ''}
                      onChange={(event) =>
                        setDraftSubmission((current) => ({
                          ...current,
                          [task._id]: event.target.value,
                        }))
                      }
                      placeholder="Write your answer, notes, or completion summary here."
                    />
                    <div className="task-actions">
                      <label className="secondary-button file-button" htmlFor={`file-${task._id}`}>
                        {draftFiles[task._id]?.name || 'Choose file'}
                      </label>
                      <input
                        id={`file-${task._id}`}
                        className="visually-hidden"
                        type="file"
                        onChange={(event) =>
                          setDraftFiles((current) => ({
                            ...current,
                            [task._id]: event.target.files?.[0] || null,
                          }))
                        }
                      />
                      <button
                        className="secondary-button"
                        type="button"
                        onClick={() =>
                          onSubmitAssignment(
                            task._id,
                            {
                              file: draftFiles[task._id] || null,
                              submissionText:
                                draftSubmission[task._id] ?? task.submissionText ?? '',
                            }
                          )
                        }
                      >
                        Submit to teacher
                      </button>
                    </div>
                    {task.submissionFiles?.length ? (
                      <div className="task-meta">
                        {task.submissionFiles.map((file) => (
                          <a
                            key={file.url}
                            className="text-link"
                            href={`${assetBaseUrl}${file.url}`}
                            rel="noreferrer"
                            target="_blank"
                          >
                            {file.filename}
                          </a>
                        ))}
                      </div>
                    ) : null}
                    {task.feedback ? (
                      <p className="task-category">Feedback: {task.feedback}</p>
                    ) : null}
                  </article>
                ) : null}

                {user.role === 'teacher' && task.taskType === 'assignment' ? (
                  <article className="assistant-card">
                    <p className="section-label">Teacher review</p>
                    <p className="task-category">
                      Student submission:{' '}
                      {task.submissionText || 'No submission received yet.'}
                    </p>
                    {task.submissionFiles?.length ? (
                      <div className="task-meta">
                        {task.submissionFiles.map((file) => (
                          <a
                            key={file.url}
                            className="text-link"
                            href={`${assetBaseUrl}${file.url}`}
                            rel="noreferrer"
                            target="_blank"
                          >
                            {file.filename}
                          </a>
                        ))}
                      </div>
                    ) : null}
                    <textarea
                      className="submission-area"
                      rows="4"
                      value={draftFeedback[task._id] ?? task.feedback ?? ''}
                      onChange={(event) =>
                        setDraftFeedback((current) => ({
                          ...current,
                          [task._id]: event.target.value,
                        }))
                      }
                      placeholder="Write clear feedback for the student."
                    />
                    <div className="field-group">
                      <label htmlFor={`grade-${task._id}`}>Grade</label>
                      <input
                        id={`grade-${task._id}`}
                        type="number"
                        min="0"
                        max="100"
                        value={draftFeedback[`grade-${task._id}`] ?? task.grade ?? ''}
                        onChange={(event) =>
                          setDraftFeedback((current) => ({
                            ...current,
                            [`grade-${task._id}`]: event.target.value,
                          }))
                        }
                        placeholder="0-100"
                      />
                    </div>
                    <div className="task-actions">
                      <button
                        className="secondary-button"
                        type="button"
                        onClick={() =>
                          onReviewTask(task._id, {
                            feedback: draftFeedback[task._id] ?? task.feedback ?? '',
                            grade:
                              draftFeedback[`grade-${task._id}`] ?? task.grade ?? '',
                            reviewAction: 'reviewed',
                          })
                        }
                      >
                        Save feedback
                      </button>
                      <button
                        className="secondary-button"
                        type="button"
                        onClick={() =>
                          onReviewTask(task._id, {
                            feedback: draftFeedback[task._id] ?? task.feedback ?? '',
                            grade:
                              draftFeedback[`grade-${task._id}`] ?? task.grade ?? '',
                            reviewAction: 'completed',
                          })
                        }
                      >
                        Mark completed
                      </button>
                    </div>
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
                  {task.taskType === 'personal' ? (
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() => onToggleComplete(task)}
                    >
                      {task.isComplete ? 'Mark open' : 'Mark complete'}
                    </button>
                  ) : null}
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
