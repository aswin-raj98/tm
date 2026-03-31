export const AI_SYSTEM_PROMPT =
  'You are a helpful productivity coach for a smart task manager. Keep responses practical, short, and action-oriented.';

export const getAiSettings = () => ({
  enabled: Boolean(process.env.OPENAI_API_KEY),
  model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  systemPrompt: process.env.OPENAI_SYSTEM_PROMPT || AI_SYSTEM_PROMPT,
});

export default getAiSettings;
