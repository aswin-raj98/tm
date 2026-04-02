import { useEffect, useRef, useState } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import {
  Bell,
  BookOpenCheck,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  School,
  Settings2,
  Sparkles,
} from 'lucide-react'
import heroIllustration from './assets/teacher-student-hero.svg'
import { createDailyPlan, generateTaskSummary } from './api/aiApi'
import {
  fetchCurrentUser,
  loginUser,
  registerUser,
  savePreferences,
} from './api/authApi'
import {
  archiveClassroom,
  createAnnouncement,
  createClassroom,
  fetchAnnouncements,
  fetchActivitySummary,
  fetchClassroomAnalytics,
  fetchClassroomInsights,
  fetchClassrooms,
  fetchStudentHistory,
  joinClassroom,
  removeStudentFromClassroom,
  updateClassroom as updateClassroomRequest,
} from './api/classroomApi'
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from './api/notificationApi'
import {
  createTask,
  deleteTask,
  fetchTasks,
  reviewTask,
  submitTask,
  updateTask,
} from './api/taskApi'
import ClassroomsPage from './pages/ClassroomsPage'
import Dashboard from './pages/Dashboard'
import SettingsPage from './pages/SettingsPage'
import TasksPage from './pages/TasksPage'

const defaultFilters = {
  category: '',
  priority: '',
  search: '',
  status: 'all',
  view: 'all',
}

const defaultAuthForm = {
  email: '',
  name: '',
  password: '',
  role: 'student',
}

function App() {
  const location = useLocation()
  const [activitySummary, setActivitySummary] = useState(null)
  const [authForm, setAuthForm] = useState(defaultAuthForm)
  const [authMode, setAuthMode] = useState('login')
  const [analytics, setAnalytics] = useState(null)
  const [announcements, setAnnouncements] = useState([])
  const [classrooms, setClassrooms] = useState([])
  const [classroomInsight, setClassroomInsight] = useState(null)
  const [selectedClassroomId, setSelectedClassroomId] = useState('')
  const [studentHistory, setStudentHistory] = useState(null)
  const [dailyPlan, setDailyPlan] = useState(null)
  const [filters, setFilters] = useState(defaultFilters)
  const [focusInput, setFocusInput] = useState('Finish the most valuable task first')
  const [notifications, setNotifications] = useState([])
  const [notificationUnreadCount, setNotificationUnreadCount] = useState(0)
  const [showNotifications, setShowNotifications] = useState(false)
  const [tasks, setTasks] = useState([])
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingClassroomInsight, setIsLoadingClassroomInsight] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isPlanning, setIsPlanning] = useState(false)
  const [isSessionLoading, setIsSessionLoading] = useState(true)
  const [summarizingTaskId, setSummarizingTaskId] = useState('')
  const [error, setError] = useState('')
  const [editingTask, setEditingTask] = useState(null)
  const notificationPanelRef = useRef(null)

  const refreshNotifications = async () => {
    const response = await fetchNotifications()
    setNotifications(response.notifications)
    setNotificationUnreadCount(response.unreadCount)
  }

  useEffect(() => {
    document.documentElement.setAttribute(
      'data-theme',
      user?.preferences?.theme || 'light'
    )
  }, [user?.preferences?.theme])

  useEffect(() => {
    const bootstrapSession = async () => {
      const token = window.localStorage.getItem('tm_token')

      if (!token) {
        setIsSessionLoading(false)
        setIsLoading(false)
        return
      }

      try {
        setError('')
        const currentUserResponse = await fetchCurrentUser()
        setUser(currentUserResponse.user)
        const classroomData = await fetchClassrooms()
        setClassrooms(classroomData)
        const analyticsData = await fetchClassroomAnalytics()
        setAnalytics(analyticsData)
        const activityData = await fetchActivitySummary()
        setActivitySummary(activityData)
        await refreshNotifications()
        const data = await fetchTasks()
        setTasks(data)
      } catch (sessionError) {
        window.localStorage.removeItem('tm_token')
        setError(
          sessionError.response?.data?.message ||
            'Your session expired. Please sign in again.'
        )
      } finally {
        setIsLoading(false)
        setIsSessionLoading(false)
      }
    }

    bootstrapSession()
  }, [])

  useEffect(() => {
    if (!showNotifications) {
      return
    }

    const handlePointerDown = (event) => {
      if (!notificationPanelRef.current?.contains(event.target)) {
        setShowNotifications(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setShowNotifications(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [showNotifications])

  const syncSession = async (authAction) => {
    try {
      setIsSaving(true)
      setError('')
      const response = await authAction(authForm)

      window.localStorage.setItem('tm_token', response.token)
      setUser(response.user)
      setAuthForm(defaultAuthForm)
      const classroomData = await fetchClassrooms()
      setClassrooms(classroomData)
      const analyticsData = await fetchClassroomAnalytics()
      setAnalytics(analyticsData)
      const activityData = await fetchActivitySummary()
      setActivitySummary(activityData)
      await refreshNotifications()
      const data = await fetchTasks()
      setTasks(data)
    } catch (authError) {
      setError(authError.response?.data?.message || 'Authentication failed.')
    } finally {
      setIsSaving(false)
      setIsLoading(false)
    }
  }

  const loadTasks = async (nextFilters = filters) => {
    if (!user) {
      return
    }

    try {
      setIsLoading(true)
      setError('')
      const cleanedFilters = Object.fromEntries(
        Object.entries(nextFilters).filter(([, value]) => value && value !== 'all')
      )
      const data = await fetchTasks(cleanedFilters)
      setTasks(data)
    } catch (loadError) {
      setError(loadError.response?.data?.message || 'Could not load tasks.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (!user) {
      return
    }

    loadTasks(filters)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, user])

  const handleCreateTask = async (taskData) => {
    try {
      setIsSaving(true)
      setError('')
      const response = await createTask(taskData)

      if (response.mode === 'bulk') {
        setTasks((currentTasks) => [...response.tasks, ...currentTasks])
      } else {
        setTasks((currentTasks) => [response.task, ...currentTasks])
      }
      const analyticsData = await fetchClassroomAnalytics()
      setAnalytics(analyticsData)
      const activityData = await fetchActivitySummary()
      setActivitySummary(activityData)
      await refreshNotifications()
    } catch (saveError) {
      const message =
        saveError.response?.data?.message || 'Could not save the task.'
      setError(message)
      throw saveError
    } finally {
      setIsSaving(false)
    }
  }

  const handleUpdateTask = async (taskData) => {
    if (!editingTask) {
      return
    }

    try {
      setIsSaving(true)
      setError('')
      const updatedTask = await updateTask(editingTask._id, taskData)

      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task._id === editingTask._id ? updatedTask : task
        )
      )
      const analyticsData = await fetchClassroomAnalytics()
      setAnalytics(analyticsData)
      const activityData = await fetchActivitySummary()
      setActivitySummary(activityData)
      await refreshNotifications()
      setEditingTask(null)
    } catch (saveError) {
      const message =
        saveError.response?.data?.message || 'Could not update the task.'
      setError(message)
      throw saveError
    } finally {
      setIsSaving(false)
    }
  }

  const handleToggleComplete = async (task) => {
    try {
      setError('')
      const updated = await updateTask(task._id, {
        isComplete: !task.isComplete,
      })

      setTasks((current) =>
        current.map((item) => (item._id === task._id ? updated : item))
      )
      const activityData = await fetchActivitySummary()
      setActivitySummary(activityData)
      await refreshNotifications()
      await loadTasks(filters)
    } catch (updateError) {
      const message =
        updateError.response?.data?.message || 'Could not update the task.'
      setError(message)
    }
  }

  const handleDeleteTask = async (taskId) => {
    try {
      setError('')
      await deleteTask(taskId)
      setTasks((current) => current.filter((task) => task._id !== taskId))
      setEditingTask((current) =>
        current?._id === taskId ? null : current
      )
      const analyticsData = await fetchClassroomAnalytics()
      setAnalytics(analyticsData)
      const activityData = await fetchActivitySummary()
      setActivitySummary(activityData)
      await refreshNotifications()
      await loadTasks(filters)
    } catch (deleteError) {
      const message =
        deleteError.response?.data?.message || 'Could not delete the task.'
      setError(message)
    }
  }

  const handleGenerateSummary = async (taskId) => {
    try {
      setSummarizingTaskId(taskId)
      setError('')
      const response = await generateTaskSummary(taskId)

      setTasks((current) =>
        current.map((task) => (task._id === taskId ? response.task : task))
      )
    } catch (summaryError) {
      setError(
        summaryError.response?.data?.message || 'Could not generate summary.'
      )
    } finally {
      setSummarizingTaskId('')
    }
  }

  const replaceTaskInList = (updatedTask) => {
    setTasks((current) =>
      current.map((task) => (task._id === updatedTask._id ? updatedTask : task))
    )
  }

  const handleSubmitAssignment = async (taskId, payload) => {
    try {
      setError('')
      const response = await submitTask(taskId, payload)
      replaceTaskInList(response.task)
      const analyticsData = await fetchClassroomAnalytics()
      setAnalytics(analyticsData)
      const activityData = await fetchActivitySummary()
      setActivitySummary(activityData)
      await refreshNotifications()
      await loadTasks(filters)
    } catch (submissionError) {
      setError(
        submissionError.response?.data?.message || 'Could not submit assignment.'
      )
    }
  }

  const handleReviewTask = async (taskId, payload) => {
    try {
      setError('')
      const response = await reviewTask(taskId, payload)
      replaceTaskInList(response.task)
      const analyticsData = await fetchClassroomAnalytics()
      setAnalytics(analyticsData)
      const activityData = await fetchActivitySummary()
      setActivitySummary(activityData)
      await refreshNotifications()
      await loadTasks(filters)
    } catch (reviewError) {
      setError(
        reviewError.response?.data?.message || 'Could not review assignment.'
      )
    }
  }

  const handleGeneratePlan = async () => {
    try {
      setIsPlanning(true)
      setError('')
      const response = await createDailyPlan(focusInput)
      setDailyPlan(response)
    } catch (planError) {
      setError(planError.response?.data?.message || 'Could not create plan.')
    } finally {
      setIsPlanning(false)
    }
  }

  const handleSaveSettings = async (payload) => {
    try {
      setIsSaving(true)
      setError('')
      const response = await savePreferences(payload)
      setUser(response.user)
    } catch (settingsError) {
      setError(
        settingsError.response?.data?.message || 'Could not save settings.'
      )
    } finally {
      setIsSaving(false)
    }
  }

  const handleCreateClassroom = async (payload) => {
    try {
      setIsSaving(true)
      setError('')
      const classroom = await createClassroom(payload)
      setClassrooms((current) => [classroom, ...current])
      setSelectedClassroomId(classroom._id)
      const insight = await fetchClassroomInsights(classroom._id)
      setClassroomInsight(insight)
      setStudentHistory(null)
      const analyticsData = await fetchClassroomAnalytics()
      setAnalytics(analyticsData)
      const activityData = await fetchActivitySummary()
      setActivitySummary(activityData)
      await refreshNotifications()
    } catch (classroomError) {
      setError(
        classroomError.response?.data?.message || 'Could not create classroom.'
      )
      throw classroomError
    } finally {
      setIsSaving(false)
    }
  }

  const handleUpdateClassroom = async (classroomId, payload) => {
    try {
      setIsSaving(true)
      setError('')
      const updatedClassroom = await updateClassroomRequest(classroomId, payload)
      setClassrooms((current) =>
        current.map((classroom) =>
          classroom._id === classroomId ? updatedClassroom : classroom
        )
      )
      const insight = await fetchClassroomInsights(classroomId)
      setClassroomInsight(insight)
    } catch (classroomError) {
      setError(
        classroomError.response?.data?.message || 'Could not update classroom.'
      )
      throw classroomError
    } finally {
      setIsSaving(false)
    }
  }

  const handleArchiveClassroom = async (classroomId) => {
    try {
      setIsSaving(true)
      setError('')
      await archiveClassroom(classroomId)
      setClassrooms((current) =>
        current.filter((classroom) => classroom._id !== classroomId)
      )
      setSelectedClassroomId((current) =>
        current === classroomId ? '' : current
      )
      setClassroomInsight((current) =>
        current?.classroom?._id === classroomId ? null : current
      )
      setStudentHistory((current) =>
        current?.classroom?._id === classroomId ? null : current
      )
      const analyticsData = await fetchClassroomAnalytics()
      setAnalytics(analyticsData)
      const activityData = await fetchActivitySummary()
      setActivitySummary(activityData)
      await refreshNotifications()
    } catch (classroomError) {
      setError(
        classroomError.response?.data?.message || 'Could not archive classroom.'
      )
      throw classroomError
    } finally {
      setIsSaving(false)
    }
  }

  const handleRemoveStudent = async (classroomId, studentId) => {
    try {
      setIsSaving(true)
      setError('')
      const response = await removeStudentFromClassroom(classroomId, studentId)
      setClassrooms((current) =>
        current.map((classroom) =>
          classroom._id === classroomId ? response.classroom : classroom
        )
      )
      const insight = await fetchClassroomInsights(classroomId)
      setClassroomInsight(insight)
      setStudentHistory((current) =>
        current?.student?._id === studentId ? null : current
      )
      const analyticsData = await fetchClassroomAnalytics()
      setAnalytics(analyticsData)
      await refreshNotifications()
    } catch (classroomError) {
      setError(
        classroomError.response?.data?.message || 'Could not remove student.'
      )
      throw classroomError
    } finally {
      setIsSaving(false)
    }
  }

  const handleJoinClassroom = async (inviteCode) => {
    try {
      setIsSaving(true)
      setError('')
      const classroom = await joinClassroom(inviteCode)
      setClassrooms((current) => {
        const withoutCurrent = current.filter((item) => item._id !== classroom._id)
        return [classroom, ...withoutCurrent]
      })
      setSelectedClassroomId(classroom._id)
      const insight = await fetchClassroomInsights(classroom._id)
      setClassroomInsight(insight)
      setStudentHistory(null)
      const analyticsData = await fetchClassroomAnalytics()
      setAnalytics(analyticsData)
      const activityData = await fetchActivitySummary()
      setActivitySummary(activityData)
      await refreshNotifications()
    } catch (joinError) {
      setError(joinError.response?.data?.message || 'Could not join classroom.')
      throw joinError
    } finally {
      setIsSaving(false)
    }
  }

  const handleAuthChange = (event) => {
    const { name, value } = event.target
    setAuthForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleLogout = () => {
    window.localStorage.removeItem('tm_token')
    document.documentElement.setAttribute('data-theme', 'light')
    setActivitySummary(null)
    setAnalytics(null)
    setAnnouncements([])
    setClassroomInsight(null)
    setNotifications([])
    setNotificationUnreadCount(0)
    setSelectedClassroomId('')
    setStudentHistory(null)
    setUser(null)
    setTasks([])
    setDailyPlan(null)
    setEditingTask(null)
    setFilters(defaultFilters)
    setClassrooms([])
  }

  const handleFilterChange = (event) => {
    const { name, value } = event.target
    setFilters((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSelectClassroom = async (classroomId) => {
    try {
      setSelectedClassroomId(classroomId)
      setIsLoadingClassroomInsight(true)
      setError('')
      const insight = await fetchClassroomInsights(classroomId)
      setClassroomInsight(insight)
      const classroomAnnouncements = await fetchAnnouncements(classroomId)
      setAnnouncements(classroomAnnouncements)
      setStudentHistory(null)
    } catch (insightError) {
      setError(
        insightError.response?.data?.message || 'Could not load classroom insight.'
      )
    } finally {
      setIsLoadingClassroomInsight(false)
    }
  }

  const handleCreateAnnouncement = async (classroomId, payload) => {
    try {
      setIsSaving(true)
      setError('')
      const announcement = await createAnnouncement(classroomId, payload)
      setAnnouncements((current) => [announcement, ...current])
      await refreshNotifications()
    } catch (announcementError) {
      setError(
        announcementError.response?.data?.message ||
          'Could not publish announcement.'
      )
      throw announcementError
    } finally {
      setIsSaving(false)
    }
  }

  const handleMarkNotificationRead = async (notificationId) => {
    try {
      await markNotificationRead(notificationId)
      await refreshNotifications()
    } catch (notificationError) {
      setError(
        notificationError.response?.data?.message ||
          'Could not update notification.'
      )
    }
  }

  const handleMarkAllNotificationsRead = async () => {
    try {
      await markAllNotificationsRead()
      await refreshNotifications()
    } catch (notificationError) {
      setError(
        notificationError.response?.data?.message ||
          'Could not update notifications.'
      )
    }
  }

  const handleSelectStudentHistory = async (classroomId, studentId) => {
    try {
      setError('')
      const history = await fetchStudentHistory(classroomId, studentId)
      setStudentHistory(history)
    } catch (historyError) {
      setError(
        historyError.response?.data?.message || 'Could not load student history.'
      )
    }
  }

  if (isSessionLoading) {
    return (
      <main className="auth-shell">
        <section className="auth-card">
          <p className="section-label">Loading</p>
          <h1>Restoring your workspace...</h1>
        </section>
      </main>
    )
  }

  if (!user) {
    return (
      <main className="auth-shell">
        <section className="auth-card auth-card-premium">
          <div className="auth-hero">
            <div className="icon-badge">
              <BookOpenCheck size={18} />
              <span>Teacher and student workspace</span>
            </div>
            <div className="hero-art-card">
              <img
                alt="Smart task manager preview"
                className="hero-art-image"
                src={heroIllustration}
              />
            </div>
          </div>
          <p className="eyebrow">Smart Task Manager</p>
          <h1>Plan smarter, not just faster.</h1>
          <p className="hero-copy">
            Create tasks, run classrooms, review student work, and generate AI
            plans from one refined workspace.
          </p>

          <div className="hero-chip-row">
            <span className="hero-chip">
              <School size={14} />
              Classroom workflow
            </span>
            <span className="hero-chip">
              <ClipboardList size={14} />
              Submission review
            </span>
            <span className="hero-chip">
              <Sparkles size={14} />
              AI planning
            </span>
          </div>

          <div className="auth-toggle">
            <button
              className={authMode === 'login' ? 'pill-button active' : 'pill-button'}
              type="button"
              onClick={() => setAuthMode('login')}
            >
              Login
            </button>
            <button
              className={authMode === 'register' ? 'pill-button active' : 'pill-button'}
              type="button"
              onClick={() => setAuthMode('register')}
            >
              Register
            </button>
          </div>

          {error ? <p className="status-message error">{error}</p> : null}

          <form
            className="task-form auth-form"
            onSubmit={(event) => {
              event.preventDefault()
              syncSession(authMode === 'login' ? loginUser : registerUser)
            }}
          >
            {authMode === 'register' ? (
              <div className="field-group">
                <label htmlFor="name">Name</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={authForm.name}
                  onChange={handleAuthChange}
                  required
                />
              </div>
            ) : null}

            <div className="field-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                value={authForm.email}
                onChange={handleAuthChange}
                required
              />
            </div>

            <div className="field-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                value={authForm.password}
                onChange={handleAuthChange}
                required
              />
            </div>

            {authMode === 'register' ? (
              <div className="field-group">
                <label htmlFor="role">Role</label>
                <select
                  id="role"
                  name="role"
                  value={authForm.role}
                  onChange={handleAuthChange}
                >
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                </select>
              </div>
            ) : null}

            <button className="primary-button" type="submit" disabled={isSaving}>
              {isSaving
                ? 'Please wait...'
                : authMode === 'login'
                  ? 'Login'
                  : 'Create account'}
            </button>
          </form>
        </section>
      </main>
    )
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Smart Task Manager</p>
          <h1 className="topbar-title">{user.name}&apos;s workspace</h1>
          <div className="role-badge-row">
            <span className={`role-badge ${user.role}`}>
              {user.role === 'teacher' ? <School size={14} /> : <BookOpenCheck size={14} />}
              {user.role === 'teacher' ? 'Teacher Console' : 'Student Workspace'}
            </span>
          </div>
          <p className="topbar-subtitle">
            {user.role === 'teacher'
              ? 'A polished classroom command center for assignments, reviews, and updates.'
              : 'A polished study workspace for tasks, submissions, and progress tracking.'}
          </p>
        </div>

        <nav className="nav-pills">
          <NavLink
            className={({ isActive }) =>
              isActive ? 'pill-link active' : 'pill-link'
            }
            to="/"
          >
            <LayoutDashboard size={16} />
            {user.role === 'teacher' ? 'Command' : 'Dashboard'}
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              isActive ? 'pill-link active' : 'pill-link'
            }
            to="/tasks"
          >
            <ClipboardList size={16} />
            {user.role === 'teacher' ? 'Review Board' : 'My Work'}
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              isActive ? 'pill-link active' : 'pill-link'
            }
            to="/classrooms"
          >
            <School size={16} />
            {user.role === 'teacher' ? 'Classes' : 'Classrooms'}
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              isActive ? 'pill-link active' : 'pill-link'
            }
            to="/settings"
          >
            <Settings2 size={16} />
            Settings
          </NavLink>
        </nav>

        <div className="topbar-actions">
          <div
            className={`notification-wrap ${showNotifications ? 'open' : ''}`}
          >
            <button
              className="secondary-button notification-button"
              type="button"
              onClick={() => setShowNotifications((current) => !current)}
            >
              <Bell size={16} />
              Notifications
              {notificationUnreadCount > 0 ? (
                <span className="notification-badge">{notificationUnreadCount}</span>
              ) : null}
            </button>

            {showNotifications ? (
              <div
                className="notification-panel inbox-panel"
                ref={notificationPanelRef}
                onClick={(event) => event.stopPropagation()}
              >
                <div className="inbox-panel-header">
                  <div>
                    <p className="section-label">Activity Inbox</p>
                    <h2>Notifications</h2>
                  </div>
                  <button
                    className="secondary-button small-button"
                    type="button"
                    onClick={handleMarkAllNotificationsRead}
                  >
                    Read all
                  </button>
                </div>

                {notifications.length === 0 ? (
                  <p className="status-message notification-empty">
                    No notifications yet.
                  </p>
                ) : (
                  <div className="inbox-list">
                    {notifications.map((notification) => (
                      <article
                        className={`inbox-item ${
                          notification.readAt ? '' : 'unread-notification'
                        }`}
                        key={notification._id}
                      >
                        <div className="inbox-item-main">
                          <div className="inbox-item-head">
                            <div className="inbox-item-title-row">
                              {!notification.readAt ? (
                                <span
                                  aria-hidden="true"
                                  className="inbox-item-dot"
                                />
                              ) : null}
                              <h3>{notification.title}</h3>
                            </div>
                            {notification.readAt ? null : (
                              <span className="inbox-item-badge">New</span>
                            )}
                          </div>
                          <p className="inbox-item-message">
                            {notification.message}
                          </p>
                          <div className="inbox-item-meta">
                            <span>
                              {notification.classroom?.name || notification.type}
                            </span>
                            <span>
                              {new Date(notification.createdAt).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                        {!notification.readAt ? (
                          <button
                            className="secondary-button small-button"
                            type="button"
                            onClick={() => handleMarkNotificationRead(notification._id)}
                          >
                            Mark read
                          </button>
                        ) : null}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            ) : null}
          </div>

          <button
            className="secondary-button small-button"
            type="button"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </header>

      <div className="route-stage" key={location.pathname}>
        <Routes location={location}>
          <Route
            path="/"
            element={
              <Dashboard
                activitySummary={activitySummary}
                analytics={analytics}
                dailyPlan={dailyPlan}
                focusInput={focusInput}
                isLoading={isLoading}
                isPlanning={isPlanning}
                onFocusChange={setFocusInput}
                onGeneratePlan={handleGeneratePlan}
                tasks={tasks}
                user={user}
              />
            }
          />
          <Route
            path="/tasks"
            element={
              <TasksPage
                classrooms={classrooms}
                editingTask={editingTask}
                error={error}
                filters={filters}
                isLoading={isLoading}
                isSaving={isSaving}
                onCancelEdit={() => setEditingTask(null)}
                onChangeFilter={handleFilterChange}
                onCreateTask={handleCreateTask}
                onDeleteTask={handleDeleteTask}
                onEditTask={setEditingTask}
                onGenerateSummary={handleGenerateSummary}
                onReviewTask={handleReviewTask}
                onSubmitAssignment={handleSubmitAssignment}
                onToggleComplete={handleToggleComplete}
                onUpdateTask={handleUpdateTask}
                summarizingTaskId={summarizingTaskId}
                tasks={tasks}
                user={user}
              />
            }
          />
          <Route
            path="/classrooms"
            element={
              <ClassroomsPage
                announcements={announcements}
                classrooms={classrooms}
                classroomInsight={classroomInsight}
                isLoadingInsight={isLoadingClassroomInsight}
                isSaving={isSaving}
                onArchiveClassroom={handleArchiveClassroom}
                onCreateAnnouncement={handleCreateAnnouncement}
                onCreateClassroom={handleCreateClassroom}
                onRemoveStudent={handleRemoveStudent}
                onSelectClassroom={handleSelectClassroom}
                onSelectStudentHistory={handleSelectStudentHistory}
                onUpdateClassroom={handleUpdateClassroom}
                onJoinClassroom={handleJoinClassroom}
                selectedClassroomId={selectedClassroomId}
                studentHistory={studentHistory}
                user={user}
              />
            }
          />
          <Route
            path="/settings"
            element={
              <SettingsPage
                key={`${user.name}-${user.preferences.theme}-${user.preferences.defaultPriority}-${user.preferences.summaryStyle}-${user.preferences.dailyDigest}`}
                isSaving={isSaving}
                onSave={handleSaveSettings}
                user={user}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </main>
  )
}

export default App
