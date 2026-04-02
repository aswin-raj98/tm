import { useEffect, useRef, useState } from 'react'
import { BellRing, School, Users } from 'lucide-react'

const emptyClassroomForm = {
  name: '',
  section: '',
  subject: '',
}

const getEditForm = (classroomInsight) => ({
  name: classroomInsight?.classroom?.name || '',
  section: classroomInsight?.classroom?.section || '',
  subject: classroomInsight?.classroom?.subject || '',
})

const ClassroomsPage = ({
  announcements,
  classrooms,
  classroomInsight,
  isLoadingInsight,
  isSaving,
  onArchiveClassroom,
  onCreateAnnouncement,
  onCreateClassroom,
  onJoinClassroom,
  onRemoveStudent,
  onSelectClassroom,
  onSelectStudentHistory,
  onUpdateClassroom,
  selectedClassroomId,
  studentHistory,
  user,
}) => {
  const roleToneClass = user.role === 'teacher' ? 'teacher-surface' : 'student-surface'
  const roleBandClass = user.role === 'teacher' ? 'teacher-band' : 'student-band'
  const [announcementForm, setAnnouncementForm] = useState({
    title: '',
    message: '',
    publishAt: '',
  })
  const [classroomForm, setClassroomForm] = useState(emptyClassroomForm)
  const [editForm, setEditForm] = useState(emptyClassroomForm)
  const [inviteCode, setInviteCode] = useState('')
  const insightPanelRef = useRef(null)

  useEffect(() => {
    setEditForm(getEditForm(classroomInsight))
  }, [classroomInsight])

  useEffect(() => {
    if (classroomInsight && insightPanelRef.current) {
      insightPanelRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }
  }, [classroomInsight])

  const handleCreateSubmit = async (event) => {
    event.preventDefault()
    await onCreateClassroom(classroomForm)
    setClassroomForm(emptyClassroomForm)
  }

  const handleJoinSubmit = async (event) => {
    event.preventDefault()
    await onJoinClassroom(inviteCode)
    setInviteCode('')
  }

  const handleUpdateSubmit = async (event) => {
    event.preventDefault()

    if (!classroomInsight?.classroom?._id) {
      return
    }

    await onUpdateClassroom(classroomInsight.classroom._id, editForm)
  }

  const handleAnnouncementSubmit = async (event) => {
    event.preventDefault()

    if (!classroomInsight?.classroom?._id) {
      return
    }

    await onCreateAnnouncement(classroomInsight.classroom._id, announcementForm)
    setAnnouncementForm({
      title: '',
      message: '',
      publishAt: '',
    })
  }

  return (
    <section className="page-stack">
      <section className={`hero-panel role-surface ${roleToneClass}`}>
        <div className="hero-panel-header">
          <div>
            <p className="eyebrow">Classrooms</p>
            <h1>
              {user.role === 'teacher'
                ? 'Create classes, manage your roster, and review each learner.'
                : 'Join classrooms and see where assignments come from.'}
            </h1>
            <p className="hero-copy">
              {user.role === 'teacher'
                ? 'Coordinate assignments, roster activity, and classroom updates from one premium teaching workspace.'
                : 'See your learning spaces, classroom updates, and assignment context from one calm student workspace.'}
            </p>
            <div className="hero-chip-row">
              <span className="hero-chip">
                <School size={14} />
                Classroom control
              </span>
              <span className="hero-chip">
                <Users size={14} />
                Student roster
              </span>
              <span className="hero-chip">
                <BellRing size={14} />
                Class updates
              </span>
            </div>
          </div>
          <div className="hero-icon-orb">
            <School size={40} />
          </div>
        </div>
      </section>

      <section className="classrooms-layout">
        <div className={`panel sticky-panel premium-panel role-surface ${roleToneClass}`}>
          {user.role === 'teacher' ? (
            <form className="task-form" onSubmit={handleCreateSubmit}>
              <div className="form-intro">
                <p className="section-label">Teacher studio</p>
                <h2>Create classroom</h2>
              </div>

              <div className="field-group">
                <label htmlFor="class-name">Class name</label>
                <input
                  id="class-name"
                  value={classroomForm.name}
                  onChange={(event) =>
                    setClassroomForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="field-group">
                <label htmlFor="class-subject">Subject</label>
                <input
                  id="class-subject"
                  value={classroomForm.subject}
                  onChange={(event) =>
                    setClassroomForm((current) => ({
                      ...current,
                      subject: event.target.value,
                    }))
                  }
                />
              </div>

              <div className="field-group">
                <label htmlFor="class-section">Section</label>
                <input
                  id="class-section"
                  value={classroomForm.section}
                  onChange={(event) =>
                    setClassroomForm((current) => ({
                      ...current,
                      section: event.target.value,
                    }))
                  }
                />
              </div>

              <button className="primary-button" type="submit" disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Create classroom'}
              </button>
            </form>
          ) : (
            <form className="task-form" onSubmit={handleJoinSubmit}>
              <div className="form-intro">
                <p className="section-label">Student access</p>
                <h2>Join classroom</h2>
              </div>

              <div className="field-group">
                <label htmlFor="invite-code">Invite code</label>
                <input
                  id="invite-code"
                  value={inviteCode}
                  onChange={(event) => setInviteCode(event.target.value)}
                  placeholder="ABC123"
                  required
                />
              </div>

              <button className="primary-button" type="submit" disabled={isSaving}>
                {isSaving ? 'Joining...' : 'Join classroom'}
              </button>
            </form>
          )}
        </div>

        <div className="classrooms-main">
          <div className={`panel premium-panel role-surface ${roleToneClass}`}>
            <div className="panel-header">
              <div>
                <p className="section-label">
                  {user.role === 'teacher' ? 'Class management' : 'Learning spaces'}
                </p>
                <h2>{user.role === 'teacher' ? 'Your classes' : 'Your classrooms'}</h2>
              </div>
              <span className="task-count">{classrooms.length} total</span>
            </div>

            {classrooms.length === 0 ? (
              <p className="status-message">
                {user.role === 'teacher'
                  ? 'No classrooms yet. Create your first one and share the invite code with students.'
                  : 'You have not joined any classroom yet.'}
              </p>
            ) : null}

            <div className="task-list">
              {classrooms.map((classroom) => (
                <button
                  className={`task-card interactive-card ${
                    user.role === 'teacher' ? 'teacher-band' : 'student-band'
                  } ${
                    selectedClassroomId === classroom._id ? 'selected' : ''
                  }`}
                  key={classroom._id}
                  type="button"
                  onClick={() => onSelectClassroom(classroom._id)}
                  aria-pressed={selectedClassroomId === classroom._id}
                >
                  <div className="task-card-top">
                    <div>
                      <h3>{classroom.name}</h3>
                      <p className="task-category">
                        {classroom.subject || 'General'} {classroom.section || ''}
                      </p>
                    </div>
                    <span className="task-count">{classroom.students.length} students</span>
                  </div>

                  <div className="task-meta">
                    <span>Teacher: {classroom.teacher.name}</span>
                    <span>Code: {classroom.inviteCode}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {isLoadingInsight ? (
            <div
              className={`panel premium-panel role-surface ${roleToneClass}`}
              ref={insightPanelRef}
            >
              <div className="panel-header">
                <div>
                  <p className="section-label">Classroom insight</p>
                  <h2>Loading classroom...</h2>
                </div>
              </div>

              <p className="status-message">
                Pulling the latest classroom analytics and recent assignment activity.
              </p>
            </div>
          ) : null}

          {!isLoadingInsight && !classroomInsight && classrooms.length > 0 ? (
            <div
              className={`panel premium-panel role-surface ${roleToneClass}`}
              ref={insightPanelRef}
            >
              <div className="panel-header">
                <div>
                  <p className="section-label">Classroom insight</p>
                  <h2>Select a classroom</h2>
                </div>
              </div>

              <p className="status-message">
                Click any classroom card to open its stats, roster breakdown, and recent
                assignment activity.
              </p>
            </div>
          ) : null}

          {classroomInsight && !isLoadingInsight ? (
            <div
              className={`panel premium-panel role-surface ${roleToneClass}`}
              ref={insightPanelRef}
            >
              <div className="panel-header">
                <div>
                  <p className="section-label">Classroom insight</p>
                  <h2>{classroomInsight.classroom.name}</h2>
                </div>
                <span className="task-count">
                  {classroomInsight.stats.taskCount} tasks
                </span>
              </div>

              <div className="stats-grid classroom-stats">
                <article className={`panel stat-card compact-stat role-surface ${roleBandClass}`}>
                  <p className="section-label">Submitted</p>
                  <h2>{classroomInsight.stats.submittedCount}</h2>
                </article>
                <article className={`panel stat-card compact-stat role-surface ${roleBandClass}`}>
                  <p className="section-label">Reviewed</p>
                  <h2>{classroomInsight.stats.reviewedCount}</h2>
                </article>
                <article className={`panel stat-card compact-stat role-surface ${roleBandClass}`}>
                  <p className="section-label">Completed</p>
                  <h2>{classroomInsight.stats.completedCount}</h2>
                </article>
                <article className={`panel stat-card compact-stat role-surface ${roleBandClass}`}>
                  <p className="section-label">Overdue</p>
                  <h2>{classroomInsight.stats.overdueCount}</h2>
                </article>
              </div>

              {user.role === 'teacher' ? (
                <form className="task-form classroom-admin-form" onSubmit={handleUpdateSubmit}>
                  <div className="form-intro">
                    <p className="section-label">Phase 6</p>
                    <h2>Manage classroom</h2>
                  </div>

                  <div className="field-row">
                    <div className="field-group">
                      <label htmlFor="edit-class-name">Class name</label>
                      <input
                        id="edit-class-name"
                        value={editForm.name}
                        onChange={(event) =>
                          setEditForm((current) => ({
                            ...current,
                            name: event.target.value,
                          }))
                        }
                        required
                      />
                    </div>

                    <div className="field-group">
                      <label htmlFor="edit-class-section">Section</label>
                      <input
                        id="edit-class-section"
                        value={editForm.section}
                        onChange={(event) =>
                          setEditForm((current) => ({
                            ...current,
                            section: event.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="field-group">
                    <label htmlFor="edit-class-subject">Subject</label>
                    <input
                      id="edit-class-subject"
                      value={editForm.subject}
                      onChange={(event) =>
                        setEditForm((current) => ({
                          ...current,
                          subject: event.target.value,
                        }))
                      }
                    />
                  </div>

                  <div className="task-actions">
                    <button className="primary-button" type="submit" disabled={isSaving}>
                      {isSaving ? 'Saving...' : 'Save classroom'}
                    </button>
                    <button
                      className="secondary-button danger-button"
                      type="button"
                      disabled={isSaving}
                      onClick={() => onArchiveClassroom(classroomInsight.classroom._id)}
                    >
                      Archive classroom
                    </button>
                  </div>
                </form>
              ) : null}

            {user.role === 'teacher' && classroomInsight.studentBreakdown?.length ? (
              <div className="task-list">
                {classroomInsight.studentBreakdown.map((entry) => (
                  <article
                    className={`task-card compact-card role-surface ${roleBandClass}`}
                    key={entry.student._id}
                  >
                    <div className="task-card-top">
                      <h3>{entry.student.name}</h3>
                      <span className="task-count">{entry.taskCount} tasks</span>
                    </div>
                    <div className="task-meta">
                      <span>Submitted: {entry.submittedCount}</span>
                      <span>Completed: {entry.completedCount}</span>
                    </div>
                    <div className="task-meta">
                      <span>Average grade</span>
                      <span>
                        {entry.averageGrade !== null ? `${entry.averageGrade}/100` : 'No grades'}
                      </span>
                    </div>
                    <div className="task-actions">
                      <button
                        className="secondary-button"
                        type="button"
                        onClick={() =>
                          onSelectStudentHistory(
                            classroomInsight.classroom._id,
                            entry.student._id
                          )
                        }
                      >
                        View history
                      </button>
                      <button
                        className="secondary-button danger-button"
                        type="button"
                        disabled={isSaving}
                        onClick={() =>
                          onRemoveStudent(
                            classroomInsight.classroom._id,
                            entry.student._id
                          )
                        }
                      >
                        Remove student
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : null}

            <div className="task-list">
              {classroomInsight.recentTasks.map((task) => (
                <article
                  className={`task-card compact-card role-surface ${roleBandClass}`}
                  key={task._id}
                >
                  <div className="task-card-top">
                    <h3>{task.title}</h3>
                    <span className={`priority-badge ${task.priority}`}>
                      {task.priority}
                    </span>
                  </div>
                  <div className="task-meta">
                    <span>{task.assignedTo?.name || 'Student'}</span>
                    <span>{task.status}</span>
                  </div>
                </article>
              ))}
            </div>

            <div className="announcement-section">
              <div className="panel-header">
                <div>
                  <p className="section-label">Announcements</p>
                  <h2>Class updates</h2>
                </div>
                <span className="task-count">{announcements.length} total</span>
              </div>

              {user.role === 'teacher' ? (
                <form className="task-form" onSubmit={handleAnnouncementSubmit}>
                  <div className="field-group">
                    <label htmlFor="announcement-title">Announcement title</label>
                    <input
                      id="announcement-title"
                      value={announcementForm.title}
                      onChange={(event) =>
                        setAnnouncementForm((current) => ({
                          ...current,
                          title: event.target.value,
                        }))
                      }
                      required
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor="announcement-message">Message</label>
                    <textarea
                      id="announcement-message"
                      rows="4"
                      value={announcementForm.message}
                      onChange={(event) =>
                        setAnnouncementForm((current) => ({
                          ...current,
                          message: event.target.value,
                        }))
                      }
                      required
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor="announcement-publishAt">Publish at</label>
                    <input
                      id="announcement-publishAt"
                      type="datetime-local"
                      value={announcementForm.publishAt}
                      onChange={(event) =>
                        setAnnouncementForm((current) => ({
                          ...current,
                          publishAt: event.target.value,
                        }))
                      }
                    />
                  </div>

                  <button className="primary-button" type="submit" disabled={isSaving}>
                    {isSaving ? 'Saving...' : 'Post announcement'}
                  </button>
                </form>
              ) : null}

              {announcements.length === 0 ? (
                <p className="status-message">
                  No classroom announcements yet.
                </p>
              ) : (
                <div className="task-list">
                  {announcements.map((announcement) => (
                    <article
                      className={`task-card compact-card role-surface ${roleBandClass}`}
                      key={announcement._id}
                    >
                      <div className="task-card-top">
                        <h3>{announcement.title}</h3>
                        <span className="task-count">
                          {announcement.publishAt &&
                          new Date(announcement.publishAt) > new Date()
                            ? 'Scheduled'
                            : 'Published'}
                        </span>
                      </div>
                      <p>{announcement.message}</p>
                      <div className="task-meta">
                        <span>{announcement.createdBy?.name || 'Teacher'}</span>
                        <span>
                          {(announcement.publishedAt || announcement.publishAt || announcement.createdAt)
                            ? new Date(
                                announcement.publishedAt ||
                                  announcement.publishAt ||
                                  announcement.createdAt
                              ).toLocaleString('en-IN')
                            : 'Now'}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
            </div>
          ) : null}

          {studentHistory ? (
            <div className={`panel premium-panel role-surface ${roleToneClass}`}>
            <div className="panel-header">
              <div>
                <p className="section-label">Student profile</p>
                <h2>{studentHistory.student.name}</h2>
              </div>
              <span className="task-count">
                {studentHistory.stats.totalAssignments} assignments
              </span>
            </div>

            <div className="stats-grid classroom-stats">
              <article className={`panel stat-card compact-stat role-surface ${roleBandClass}`}>
                <p className="section-label">Submitted</p>
                <h2>{studentHistory.stats.submittedCount}</h2>
              </article>
              <article className={`panel stat-card compact-stat role-surface ${roleBandClass}`}>
                <p className="section-label">Reviewed</p>
                <h2>{studentHistory.stats.reviewedCount}</h2>
              </article>
              <article className={`panel stat-card compact-stat role-surface ${roleBandClass}`}>
                <p className="section-label">Completed</p>
                <h2>{studentHistory.stats.completedCount}</h2>
              </article>
              <article className={`panel stat-card compact-stat role-surface ${roleBandClass}`}>
                <p className="section-label">Average grade</p>
                <h2>
                  {studentHistory.stats.averageGrade !== null
                    ? `${studentHistory.stats.averageGrade}/100`
                    : 'No grades'}
                </h2>
              </article>
            </div>

            <div className="task-meta student-summary-meta">
              <span>{studentHistory.student.email}</span>
              <span>
                Latest submission:{' '}
                {studentHistory.stats.latestSubmissionAt
                  ? new Date(studentHistory.stats.latestSubmissionAt).toLocaleDateString('en-IN')
                  : 'None yet'}
              </span>
            </div>

            {studentHistory.history.length === 0 ? (
              <p className="status-message">
                This student has no assignment history in this classroom yet.
              </p>
            ) : (
              <div className="task-list">
                {studentHistory.history.map((task) => (
                  <article
                    className={`task-card compact-card role-surface ${roleBandClass}`}
                    key={task._id}
                  >
                    <div className="task-card-top">
                      <h3>{task.title}</h3>
                      <span className={`priority-badge ${task.priority}`}>
                        {task.priority}
                      </span>
                    </div>
                    <div className="task-meta">
                      <span>{task.status}</span>
                      <span>
                        {task.dueDate
                          ? new Date(task.dueDate).toLocaleDateString('en-IN')
                          : 'No due date'}
                      </span>
                    </div>
                    {task.submissionText ? <p>{task.submissionText}</p> : null}
                    {task.feedback ? (
                      <p className="task-category">Feedback: {task.feedback}</p>
                    ) : null}
                    {typeof task.grade === 'number' ? (
                      <p className="task-category">Grade: {task.grade}/100</p>
                    ) : null}
                  </article>
                ))}
              </div>
            )}
            </div>
          ) : null}
        </div>
      </section>
    </section>
  )
}

export default ClassroomsPage
