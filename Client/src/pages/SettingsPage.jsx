import { Check, MoonStar, Palette, SunMedium, Trees, Waves } from 'lucide-react'
import { useState } from 'react'

const themeOptions = [
  {
    value: 'light',
    label: 'Cloud',
    description: 'Bright and crisp with a calm premium blue wash.',
    icon: SunMedium,
  },
  {
    value: 'dark',
    label: 'Midnight',
    description: 'Deep glass surfaces with strong contrast for focus.',
    icon: MoonStar,
  },
  {
    value: 'ocean',
    label: 'Ocean',
    description: 'Cool cyan gradients with a fresh modern dashboard feel.',
    icon: Waves,
  },
  {
    value: 'forest',
    label: 'Forest',
    description: 'Rich green contrast for a grounded classroom studio.',
    icon: Trees,
  },
  {
    value: 'sunrise',
    label: 'Sunrise',
    description: 'Warm premium amber tones for a softer working mood.',
    icon: Palette,
  },
]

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
        <div className="hero-panel-header">
          <div>
            <p className="eyebrow">Settings</p>
            <h1>Refine how your workspace feels.</h1>
            <p className="hero-copy">
              Personalize the look, rhythm, and default behavior of your workspace
              with richer controls and premium color themes.
            </p>
          </div>
          <div className="hero-icon-orb">
            <Palette size={38} />
          </div>
        </div>
      </section>

      <section className="content-grid page-grid single-panel">
        <div className="panel premium-panel">
          <div className="panel-header">
            <div>
              <p className="section-label">Preferences</p>
              <h2>Account settings</h2>
            </div>
          </div>

          <form className="task-form" onSubmit={handleSubmit}>
            <section className="settings-group">
              <div className="settings-group-header">
                <div>
                  <p className="section-label">Profile</p>
                  <h3>Identity and defaults</h3>
                </div>
              </div>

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
              </div>
            </section>

            <section className="settings-group">
              <div className="settings-group-header">
                <div>
                  <p className="section-label">Theme Studio</p>
                  <h3>Workspace color theme</h3>
                </div>
                <span className="task-count">Live preview</span>
              </div>

              <div className="theme-palette-grid">
                {themeOptions.map((option) => {
                  const Icon = option.icon
                  const isActive = formState.theme === option.value

                  return (
                    <button
                      key={option.value}
                      className={`theme-option ${option.value} ${isActive ? 'selected' : ''}`}
                      type="button"
                      onClick={() =>
                        setFormState((current) => ({
                          ...current,
                          theme: option.value,
                        }))
                      }
                    >
                      <div className="theme-option-header">
                        <span className="theme-swatch">
                          <Icon size={16} />
                        </span>
                        {isActive ? <Check size={16} /> : null}
                      </div>
                      <div>
                        <p className="theme-option-title">{option.label}</p>
                        <p className="theme-option-copy">{option.description}</p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </section>

            <section className="settings-group">
              <div className="settings-group-header">
                <div>
                  <p className="section-label">Digest</p>
                  <h3>Workflow nudges</h3>
                </div>
              </div>

              <label className="checkbox-row premium-checkbox" htmlFor="dailyDigest">
                <input
                  id="dailyDigest"
                  name="dailyDigest"
                  type="checkbox"
                  checked={formState.dailyDigest}
                  onChange={handleChange}
                />
                Receive a daily digest in your workflow settings
              </label>
            </section>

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
