import { useEffect, useState } from 'react'
import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { createDailyPlan, generateTaskSummary } from './api/aiApi'
import {
  fetchCurrentUser,
  loginUser,
  registerUser,
  savePreferences,
} from './api/authApi'
import { createTask, deleteTask, fetchTasks, updateTask } from './api/taskApi'
import Dashboard from './pages/Dashboard'
import SettingsPage from './pages/SettingsPage'
import TasksPage from './pages/TasksPage'
import './App.css'

const defaultFilters = {
  category: '',
  priority: '',
  search: '',
  status: 'all',
}

const defaultAuthForm = {
  email: '',
  name: '',
  password: '',
}

function App() {
  const [authForm, setAuthForm] = useState(defaultAuthForm)
  const [authMode, setAuthMode] = useState('login')
  const [dailyPlan, setDailyPlan] = useState(null)
  const [filters, setFilters] = useState(defaultFilters)
  const [focusInput, setFocusInput] = useState('Finish the most valuable task first')
  const [tasks, setTasks] = useState([])
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isPlanning, setIsPlanning] = useState(false)
  const [isSessionLoading, setIsSessionLoading] = useState(true)
  const [summarizingTaskId, setSummarizingTaskId] = useState('')
  const [error, setError] = useState('')
  const [editingTask, setEditingTask] = useState(null)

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

  const syncSession = async (authAction) => {
    try {
      setIsSaving(true)
      setError('')
      const response = await authAction(authForm)

      window.localStorage.setItem('tm_token', response.token)
      setUser(response.user)
      setAuthForm(defaultAuthForm)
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
      const newTask = await createTask(taskData)
      setTasks((currentTasks) => [newTask, ...currentTasks])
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

  const handleAuthChange = (event) => {
    const { name, value } = event.target
    setAuthForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleLogout = () => {
    window.localStorage.removeItem('tm_token')
    setUser(null)
    setTasks([])
    setDailyPlan(null)
    setEditingTask(null)
    setFilters(defaultFilters)
  }

  const handleFilterChange = (event) => {
    const { name, value } = event.target
    setFilters((current) => ({
      ...current,
      [name]: value,
    }))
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
        <section className="auth-card">
          <p className="eyebrow">Smart Task Manager</p>
          <h1>Plan smarter, not just faster.</h1>
          <p className="hero-copy">
            Create tasks, track daily progress, and generate AI summaries from a
            single workspace.
          </p>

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
            className="task-form"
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
        </div>

        <nav className="nav-pills">
          <NavLink
            className={({ isActive }) =>
              isActive ? 'pill-link active' : 'pill-link'
            }
            to="/"
          >
            Dashboard
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              isActive ? 'pill-link active' : 'pill-link'
            }
            to="/tasks"
          >
            Tasks
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              isActive ? 'pill-link active' : 'pill-link'
            }
            to="/settings"
          >
            Settings
          </NavLink>
        </nav>

        <button className="secondary-button" type="button" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <Routes>
        <Route
          path="/"
          element={
            <Dashboard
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
              onToggleComplete={handleToggleComplete}
              onUpdateTask={handleUpdateTask}
              summarizingTaskId={summarizingTaskId}
              tasks={tasks}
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
    </main>
  )
}

export default App
