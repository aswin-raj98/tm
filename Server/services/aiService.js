import OpenAI from 'openai';
import getAiSettings from '../config/ai-settings.js';
import logger from '../utils/logger.js';

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })
  : null;

const buildFallbackSummary = (taskTitle, taskDescription, priority) => {
  const keyPoints = [
    `Focus on: ${taskTitle}.`,
    `Priority: ${priority}.`,
    taskDescription
      ? `Main context: ${taskDescription.slice(0, 140)}.`
      : 'No extra description was provided, so start by clarifying the first deliverable.',
  ];

  return keyPoints.join(' ');
};

export const generateSmartSummary = async ({
  priority = 'medium',
  taskDescription = '',
  taskTitle,
}) => {
  const settings = getAiSettings();

  if (!openai || !settings.enabled) {
    return buildFallbackSummary(taskTitle, taskDescription, priority);
  }

  try {
    const response = await openai.chat.completions.create({
      model: settings.model,
      messages: [
        { role: 'system', content: settings.systemPrompt },
        {
          role: 'user',
          content: `Summarize this task in 2 short sentences and include a concrete next step.
Title: ${taskTitle}
Priority: ${priority}
Description: ${taskDescription || 'No description provided.'}`,
        },
      ],
    });

    return response.choices[0].message.content;
  } catch (error) {
    logger.warn('OpenAI summary failed, using fallback summary instead.', {
      message: error.message,
    });
    return buildFallbackSummary(taskTitle, taskDescription, priority);
  }
};

export const generateDailyPlan = async ({ focus, tasks }) => {
  const settings = getAiSettings();
  const taskLines = tasks
    .map(
      (task, index) =>
        `${index + 1}. ${task.title} [${task.priority}]${task.isComplete ? ' (completed)' : ''}`
    )
    .join('\n');

  if (!openai || !settings.enabled) {
    return `Focus for today: ${focus}. Start with the highest-priority open task, batch similar work together, and finish by reviewing overdue or incomplete items.`;
  }

  try {
    const response = await openai.chat.completions.create({
      model: settings.model,
      messages: [
        { role: 'system', content: settings.systemPrompt },
        {
          role: 'user',
          content: `Create a practical daily plan in 3 bullet points.
Today's focus: ${focus}
Tasks:
${taskLines || 'No tasks available.'}`,
        },
      ],
    });

    return response.choices[0].message.content;
  } catch (error) {
    logger.warn('OpenAI daily plan failed, returning fallback plan.', {
      message: error.message,
    });
    return `Focus for today: ${focus}. Pick one high-priority task to finish early, reserve time for one medium task, and close the day by updating task status.`;
  }
};
