import {
  BrainCircuit,
  CalendarClock,
  ChartNoAxesColumn,
  ClipboardCheck,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import heroIllustration from '../assets/teacher-student-hero.svg'

const formatCountLabel = (value, label) => `${value} ${label}`

const Dashboard = ({
  activitySummary,
  analytics,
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
  const assignmentTasks = tasks.filter((task) => task.taskType === 'assignment')
  const submittedAssignments = assignmentTasks.filter(
    (task) => task.status === 'submitted'
  )
  const reviewedAssignments = assignmentTasks.filter((task) =>
    ['reviewed', 'completed'].includes(task.status)
  )
  const activityItems = activitySummary?.items || []
  const roleToneClass = user.role === 'teacher' ? 'teacher-surface' : 'student-surface'
  const roleBandClass = user.role === 'teacher' ? 'teacher-band' : 'student-band'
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
      <section className={`hero-panel premium-hero role-surface ${roleToneClass}`}>
        <div className="hero-split">
          <div>
            <p className="eyebrow">
              {user.role === 'teacher' ? 'Teacher Command Center' : 'Student Dashboard'}
            </p>
            <h1>
              {user.role === 'teacher'
                ? `Lead the day with clarity, ${user.name}.`
                : `Stay on track, ${user.name}.`}
            </h1>
            <p className="hero-copy">
              {user.role === 'teacher'
                ? 'Review submissions, monitor classrooms, and keep every learner moving from one polished teaching hub.'
                : 'Track assignments, plan your study flow, and move through your work from one polished student workspace.'}
            </p>
            <div className="hero-chip-row">
              <span className="hero-chip">
                <ChartNoAxesColumn size={14} />
                {user.role === 'teacher' ? 'Live classroom progress' : 'Live study progress'}
              </span>
              <span className="hero-chip">
                <ClipboardCheck size={14} />
                {user.role === 'teacher' ? 'Submission review flow' : 'Assignment tracking'}
              </span>
              <span className="hero-chip">
                <Sparkles size={14} />
                AI planning
              </span>
            </div>
          </div>

          <div className="hero-art-card large">
            <img
              alt="Dashboard illustration"
              className="hero-art-image"
              src={heroIllustration}
            />
          </div>
        </div>
      </section>

      <section className="stats-grid">
        <article className={`panel stat-card premium-panel role-surface ${roleToneClass}`}>
          <div className="stat-card-head">
            <p className="section-label">Tasks</p>
            <span className="stat-icon">
              <ClipboardCheck size={18} />
            </span>
          </div>
          <h2>
            {formatCountLabel(
              user.role === 'teacher'
                ? analytics?.totalAssignments ?? tasks.length
                : tasks.length,
              'total'
            )}
          </h2>
          <p>Everything currently in your system.</p>
        </article>
        <article className={`panel stat-card premium-panel role-surface ${roleToneClass}`}>
          <div className="stat-card-head">
            <p className="section-label">Open</p>
            <span className="stat-icon">
              <CalendarClock size={18} />
            </span>
          </div>
          <h2>
            {formatCountLabel(
              user.role === 'teacher'
                ? analytics?.overdueAssignments ?? openTasks
                : openTasks,
              user.role === 'teacher' ? 'overdue' : 'active'
            )}
          </h2>
          <p>Remaining tasks still waiting for progress.</p>
        </article>
        <article className={`panel stat-card premium-panel role-surface ${roleToneClass}`}>
          <div className="stat-card-head">
            <p className="section-label">
              {user.role === 'teacher' ? 'Average Grade' : 'Completed'}
            </p>
            <span className="stat-icon">
              <ChartNoAxesColumn size={18} />
            </span>
          </div>
          <h2>
            {user.role === 'teacher'
              ? analytics?.averageGrade !== null && analytics?.averageGrade !== undefined
                ? `${analytics.averageGrade}/100`
                : 'No grades'
              : formatCountLabel(completedTasks, 'done')}
          </h2>
          <p>
            {user.role === 'teacher'
              ? 'Average grade across reviewed classroom work.'
              : 'Finished work that already moved forward.'}
          </p>
        </article>
        <article className={`panel stat-card premium-panel role-surface ${roleToneClass}`}>
          <div className="stat-card-head">
            <p className="section-label">
              {user.role === 'teacher' ? 'Awaiting Review' : 'Assignments'}
            </p>
            <span className="stat-icon">
              <BrainCircuit size={18} />
            </span>
          </div>
          <h2>
            {formatCountLabel(
              user.role === 'teacher'
                ? analytics?.pendingReview ?? submittedAssignments.length
                : assignmentTasks.length,
              user.role === 'teacher' ? 'submitted' : 'assigned'
            )}
          </h2>
          <p>
            {user.role === 'teacher'
              ? 'Student submissions that need teacher review.'
              : 'Classroom tasks currently assigned to you.'}
          </p>
        </article>
      </section>

      <section className="content-grid page-grid">
        <div className={`panel premium-panel role-surface ${roleToneClass}`}>
          <div className="panel-header">
            <div>
              <p className="section-label">
                {user.role === 'teacher' ? 'Teaching Plan' : 'Study Plan'}
              </p>
              <h2>
                {user.role === 'teacher' ? 'Generate a teaching plan' : 'Generate a daily plan'}
              </h2>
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

        <div className={`panel premium-panel role-surface ${roleToneClass}`}>
          <div className="panel-header">
            <div>
              <p className="section-label">Attention center</p>
              <h2>Needs attention</h2>
            </div>
            <span className="task-count">
              {user.role === 'teacher'
                ? `${activitySummary?.counters?.awaitingReview ?? 0} to review`
                : `${activitySummary?.counters?.dueSoon ?? 0} due soon`}
            </span>
          </div>

          {activityItems.length === 0 ? (
            <p className="status-message">
              {user.role === 'teacher'
                ? 'No urgent classroom activity right now.'
                : 'No urgent assignment alerts right now.'}
            </p>
          ) : (
            <div className="task-list">
              {activityItems.map((item) => (
                <article
                  className={`task-card compact-card activity-card role-surface ${roleBandClass}`}
                  key={item.id}
                >
                  <div className="task-card-top">
                    <h3>{item.title}</h3>
                    <span className={`priority-badge ${item.type === 'overdue' ? 'high' : 'medium'}`}>
                      {item.status?.replace('_', ' ') || item.type}
                    </span>
                  </div>
                  <p>{item.detail}</p>
                  <div className="task-meta">
                    <span>{item.classroomName}</span>
                    <span>
                      {item.dueDate
                        ? new Date(item.dueDate).toLocaleDateString('en-IN')
                        : 'Recent update'}
                    </span>
                  </div>
                  {typeof item.grade === 'number' ? (
                    <p className="task-category">Grade: {item.grade}/100</p>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="content-grid page-grid">
        <div className="panel premium-panel">
          <div className="panel-header">
            <div>
              <p className="section-label">Next Up</p>
              <h2>{user.role === 'teacher' ? 'Upcoming reviews and tasks' : 'Upcoming tasks'}</h2>
            </div>
            <Link className="text-link" to="/tasks">
              {user.role === 'teacher' ? 'Open review board' : 'Open task board'}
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
                  <span>
                    {user.role === 'teacher'
                      ? task.assignedTo?.name || task.category
                      : task.category}
                  </span>
                  <span>
                    {task.dueDate
                      ? new Date(task.dueDate).toLocaleDateString('en-IN')
                      : 'No due date'}
                  </span>
                </div>
                {user.role === 'student' && task.feedback ? (
                  <article className="assistant-card">
                    <p className="section-label">Teacher feedback</p>
                    <p>{task.feedback}</p>
                  </article>
                ) : null}
                {user.role === 'teacher' && reviewedAssignments.length > 0 ? (
                  <p className="task-category">
                    Reviewed assignments: {reviewedAssignments.length}
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      </section>
    </section>
  )
}

export default Dashboard
