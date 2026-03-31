import { useState } from 'react';

const initialFormState = {
  category: 'general',
  dueDate: '',
  title: '',
  description: '',
  priority: 'medium',
};

const getFormState = (editingTask, defaultPriority = 'medium') => {
  if (!editingTask) {
    return {
      ...initialFormState,
      priority: defaultPriority,
    };
  }

  return {
    category: editingTask.category ?? 'general',
    dueDate: editingTask.dueDate ? editingTask.dueDate.slice(0, 10) : '',
    title: editingTask.title ?? '',
    description: editingTask.description ?? '',
    priority: editingTask.priority ?? 'medium',
  };
};

const TaskForm = ({
  defaultPriority = 'medium',
  editingTask,
  isSaving,
  onCancelEdit,
  onSubmit,
}) => {
  const [formData, setFormData] = useState(() =>
    getFormState(editingTask, defaultPriority)
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    await onSubmit({
      category: formData.category.trim(),
      dueDate: formData.dueDate || null,
      title: formData.title.trim(),
      description: formData.description.trim(),
      priority: formData.priority,
    });

    if (!editingTask) {
      setFormData(getFormState(null, defaultPriority));
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <div className="form-intro">
        <p className="section-label">
          {editingTask ? 'Editing task' : 'New task'}
        </p>
        <h2>{editingTask ? 'Update task' : 'Create a task'}</h2>
      </div>

      <div className="field-group">
        <label htmlFor="title">Task title</label>
        <input
          id="title"
          name="title"
          type="text"
          placeholder="Finish landing page wireframe"
          value={formData.title}
          onChange={handleChange}
          required
        />
      </div>

      <div className="field-group">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          placeholder="Add the key details the AI can summarize later."
          rows="4"
          value={formData.description}
          onChange={handleChange}
        />
      </div>

      <div className="field-row">
        <div className="field-group">
          <label htmlFor="category">Category</label>
          <input
            id="category"
            name="category"
            type="text"
            placeholder="work, personal, design"
            value={formData.category}
            onChange={handleChange}
          />
        </div>

        <div className="field-group">
          <label htmlFor="dueDate">Due date</label>
          <input
            id="dueDate"
            name="dueDate"
            type="date"
            value={formData.dueDate}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="field-group">
        <label htmlFor="priority">Priority</label>
        <select
          id="priority"
          name="priority"
          value={formData.priority}
          onChange={handleChange}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      <div className="form-actions">
        <button className="primary-button" type="submit" disabled={isSaving}>
          {isSaving
            ? 'Saving...'
            : editingTask
              ? 'Save changes'
              : 'Add task'}
        </button>

        {editingTask ? (
          <button
            className="secondary-button"
            type="button"
            onClick={onCancelEdit}
          >
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
};

export default TaskForm;
