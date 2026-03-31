import { useState } from 'react'

const SettingsPage = ({ isSaving, onSave, user }) => {
  const [formState, setFormState] = useState({
    dailyDigest: user.preferences.dailyDigest,
    defaultPriority: user.preferences.defaultPriority,
    name: user.name,
    summaryStyle: user.preferences.summaryStyle,
    theme: user.preferences.theme,
  })

  const handleChange = (event) => {
    const { checked, name, type, value } = event.target
    setFormState((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    await onSave({
      name: formState.name.trim(),
      preferences: {
        dailyDigest: formState.dailyDigest,
        defaultPriority: formState.defaultPriority,
        summaryStyle: formState.summaryStyle,
        theme: formState.theme,
      },
    })
  }

  return (
    <section className="page-stack">
      <section className="hero-panel">
        <p className="eyebrow">Settings</p>
        <h1>Adjust how your workspace feels.</h1>
        <p className="hero-copy">
          Update your profile, pick your default priority, and tune the AI
          summary style for this account.
        </p>
      </section>

      <section className="content-grid page-grid single-panel">
        <div className="panel">
          <div className="panel-header">
            <div>
              <p className="section-label">Preferences</p>
              <h2>Account settings</h2>
            </div>
          </div>

          <form className="task-form" onSubmit={handleSubmit}>
            <div className="field-group">
              <label htmlFor="name">Display name</label>
              <input
                id="name"
                name="name"
                type="text"
                value={formState.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="field-row">
              <div className="field-group">
                <label htmlFor="theme">Theme</label>
                <select
                  id="theme"
                  name="theme"
                  value={formState.theme}
                  onChange={handleChange}
                >
                  <option value="sunrise">Sunrise</option>
                  <option value="ocean">Ocean</option>
                  <option value="forest">Forest</option>
                </select>
              </div>

              <div className="field-group">
                <label htmlFor="defaultPriority">Default priority</label>
                <select
                  id="defaultPriority"
                  name="defaultPriority"
                  value={formState.defaultPriority}
                  onChange={handleChange}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="summaryStyle">AI summary style</label>
              <select
                id="summaryStyle"
                name="summaryStyle"
                value={formState.summaryStyle}
                onChange={handleChange}
              >
                <option value="compact">Compact</option>
                <option value="balanced">Balanced</option>
                <option value="detailed">Detailed</option>
              </select>
            </div>

            <label className="checkbox-row" htmlFor="dailyDigest">
              <input
                id="dailyDigest"
                name="dailyDigest"
                type="checkbox"
                checked={formState.dailyDigest}
                onChange={handleChange}
              />
              Receive a daily digest in your workflow settings
            </label>

            <button className="primary-button" type="submit" disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save settings'}
            </button>
          </form>
        </div>
      </section>
    </section>
  )
}

export default SettingsPage
