import { useState } from 'react';

const initialFormState = {
  assignedTo: '',
  assignToWholeClass: false,
  category: 'general',
  classroom: '',
  dueDate: '',
  title: '',
  description: '',
  priority: 'medium',
  taskType: 'personal',
  visibleFrom: '',
};

const getFormState = (editingTask, defaultPriority = 'medium') => {
  if (!editingTask) {
    return {
      ...initialFormState,
      priority: defaultPriority,
    };
  }

  return {
    assignedTo: editingTask.assignedTo?._id ?? editingTask.assignedTo ?? '',
    assignToWholeClass: false,
    category: editingTask.category ?? 'general',
    classroom: editingTask.classroom?._id ?? editingTask.classroom ?? '',
    dueDate: editingTask.dueDate ? editingTask.dueDate.slice(0, 10) : '',
    title: editingTask.title ?? '',
    description: editingTask.description ?? '',
    priority: editingTask.priority ?? 'medium',
    taskType: editingTask.taskType ?? 'personal',
    visibleFrom: editingTask.visibleFrom
      ? new Date(editingTask.visibleFrom).toISOString().slice(0, 16)
      : '',
  };
};

const TaskForm = ({
  classrooms = [],
  defaultPriority = 'medium',
  editingTask,
  isSaving,
  onCancelEdit,
  onSubmit,
  userRole = 'student',
}) => {
  const [formData, setFormData] = useState(() =>
    getFormState(editingTask, defaultPriority)
  );

  const handleChange = (event) => {
    const { checked, name, type, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    await onSubmit({
      assignedTo: formData.assignedTo || null,
      assignToWholeClass: formData.assignToWholeClass,
      category: formData.category.trim(),
      classroom: formData.classroom || null,
      dueDate: formData.dueDate || null,
      title: formData.title.trim(),
      description: formData.description.trim(),
      priority: formData.priority,
      taskType: formData.taskType,
      visibleFrom: formData.visibleFrom || null,
    });

    if (!editingTask) {
      setFormData(getFormState(null, defaultPriority));
    }
  };

  const selectedClassroom = classrooms.find(
    (classroom) => classroom._id === formData.classroom
  );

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

      {userRole === 'teacher' ? (
        <div className="field-row">
          <div className="field-group">
            <label htmlFor="taskType">Task type</label>
            <select
              id="taskType"
              name="taskType"
              value={formData.taskType}
              onChange={handleChange}
            >
              <option value="personal">Personal</option>
              <option value="assignment">Assignment</option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="classroom">Classroom</label>
            <select
              id="classroom"
              name="classroom"
              value={formData.classroom}
              onChange={handleChange}
              disabled={formData.taskType !== 'assignment'}
            >
              <option value="">Select classroom</option>
              {classrooms.map((classroom) => (
                <option key={classroom._id} value={classroom._id}>
                  {classroom.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : null}

      {userRole === 'teacher' && formData.taskType === 'assignment' ? (
        <>
          <label className="checkbox-row" htmlFor="assignToWholeClass">
            <input
              id="assignToWholeClass"
              name="assignToWholeClass"
              type="checkbox"
              checked={formData.assignToWholeClass}
              onChange={handleChange}
            />
            Assign this task to the whole classroom
          </label>

          {!formData.assignToWholeClass ? (
            <div className="field-group">
              <label htmlFor="assignedTo">Assign to student</label>
              <select
                id="assignedTo"
                name="assignedTo"
                value={formData.assignedTo}
                onChange={handleChange}
              >
                <option value="">Select student</option>
                {selectedClassroom?.students.map((student) => (
                  <option key={student._id} value={student._id}>
                    {student.name}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
        </>
      ) : null}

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

      {userRole === 'teacher' && formData.taskType === 'assignment' ? (
        <div className="field-group">
          <label htmlFor="visibleFrom">Release assignment at</label>
          <input
            id="visibleFrom"
            name="visibleFrom"
            type="datetime-local"
            value={formData.visibleFrom}
            onChange={handleChange}
          />
        </div>
      ) : null}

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
