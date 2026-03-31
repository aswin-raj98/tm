import { Link } from 'react-router-dom'

const formatCountLabel = (value, label) => `${value} ${label}`

const Dashboard = ({
  dailyPlan,
  focusInput,
  isLoading,
  isPlanning,
  onFocusChange,
  onGeneratePlan,
  tasks,
  user,
}) => {
  const completedTasks = tasks.filter((task) => task.isComplete).length
  const openTasks = tasks.length - completedTasks
  const highPriorityTasks = tasks.filter(
    (task) => task.priority === 'high' && !task.isComplete
  )
  const upcomingTasks = tasks
    .filter((task) => !task.isComplete)
    .sort((left, right) => {
      if (!left.dueDate && !right.dueDate) return 0
      if (!left.dueDate) return 1
      if (!right.dueDate) return -1
      return new Date(left.dueDate) - new Date(right.dueDate)
    })
    .slice(0, 4)

  return (
    <section className="page-stack">
      <section className="hero-panel">
        <p className="eyebrow">Dashboard</p>
        <h1>Welcome back, {user.name}.</h1>
        <p className="hero-copy">
          Track momentum, surface urgent work, and create a daily plan without
          leaving your task manager.
        </p>
      </section>

      <section className="stats-grid">
        <article className="panel stat-card">
          <p className="section-label">Tasks</p>
          <h2>{formatCountLabel(tasks.length, 'total')}</h2>
          <p>Everything currently in your system.</p>
        </article>
        <article className="panel stat-card">
          <p className="section-label">Open</p>
          <h2>{formatCountLabel(openTasks, 'active')}</h2>
          <p>Remaining tasks still waiting for progress.</p>
        </article>
        <article className="panel stat-card">
          <p className="section-label">Completed</p>
          <h2>{formatCountLabel(completedTasks, 'done')}</h2>
          <p>Finished work that already moved forward.</p>
        </article>
        <article className="panel stat-card">
          <p className="section-label">High Priority</p>
          <h2>{formatCountLabel(highPriorityTasks.length, 'urgent')}</h2>
          <p>Important tasks that deserve attention first.</p>
        </article>
      </section>

      <section className="content-grid page-grid">
        <div className="panel">
          <div className="panel-header">
            <div>
              <p className="section-label">AI Planning</p>
              <h2>Generate a daily plan</h2>
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="focus">Today's focus</label>
            <input
              id="focus"
              type="text"
              value={focusInput}
              onChange={(event) => onFocusChange(event.target.value)}
              placeholder="Ship the dashboard and review outstanding work"
            />
          </div>

          <button
            className="primary-button"
            type="button"
            onClick={onGeneratePlan}
            disabled={isPlanning}
          >
            {isPlanning ? 'Planning...' : 'Create plan'}
          </button>

          {dailyPlan ? (
            <article className="assistant-card">
              <p className="section-label">Assistant Output</p>
              <p>{dailyPlan.plan}</p>
            </article>
          ) : (
            <p className="status-message">
              Build a short plan for today based on your current tasks.
            </p>
          )}
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <p className="section-label">Next Up</p>
              <h2>Upcoming tasks</h2>
            </div>
            <Link className="text-link" to="/tasks">
              Open task board
            </Link>
          </div>

          {isLoading ? <p className="status-message">Loading tasks...</p> : null}

          {!isLoading && upcomingTasks.length === 0 ? (
            <p className="status-message">
              No open tasks yet. Head to the task board to create your first one.
            </p>
          ) : null}

          <div className="task-list">
            {upcomingTasks.map((task) => (
              <article className="task-card compact-card" key={task._id}>
                <div className="task-card-top">
                  <h3>{task.title}</h3>
                  <span className={`priority-badge ${task.priority}`}>
                    {task.priority}
                  </span>
                </div>
                <p>{task.description || 'No description yet.'}</p>
                <div className="task-meta">
                  <span>{task.category}</span>
                  <span>
                    {task.dueDate
                      ? new Date(task.dueDate).toLocaleDateString('en-IN')
                      : 'No due date'}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </section>
  )
}

export default Dashboard
