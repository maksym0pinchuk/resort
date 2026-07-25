export const FEEDBACK_TYPE = Object.freeze({
  success: 'success',
  error:   'error',
  warning: 'warning',
  info:    'info',
  loading: 'loading',
});

export const DEFAULT_FEEDBACK_TTL = 3600;

export function createFeedbackApp() {
  const listeners = new Set();
  const timers    = new Map();
  let messages    = [];

  function getState() { return messages; }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  function publish() {
    for (const listener of listeners) listener(messages);
  }

  function notify(message, options = {}) {
    const {
      id         = createId(),
      type       = FEEDBACK_TYPE.info,
      title,
      scope,
      ttl        = type === FEEDBACK_TYPE.loading ? null : DEFAULT_FEEDBACK_TTL,
      persistent = type === FEEDBACK_TYPE.loading,
      actionLabel,
      onAction,
    } = options;

    const entry = { id, type, message, title, scope, ttl, persistent, actionLabel, onAction, startedAt: Date.now() };

    clearTimer(id);
    messages = [...messages.filter(m => m.id !== id), entry];
    publish();

    if (!persistent && ttl != null) timers.set(id, setTimeout(() => dismiss(id), ttl));
    return id;
  }

  function dismiss(id) {
    clearTimer(id);
    messages = messages.filter(m => m.id !== id);
    publish();
  }

  function clear() {
    for (const timer of timers.values()) clearTimeout(timer);
    timers.clear();
    messages = [];
    publish();
  }

  const success = (message, opts) => notify(message, { ...opts, type: FEEDBACK_TYPE.success });
  const error   = (message, opts) => notify(message, { ...opts, type: FEEDBACK_TYPE.error, persistent: opts?.persistent ?? true });
  const warning = (message, opts) => notify(message, { ...opts, type: FEEDBACK_TYPE.warning });
  const info    = (message, opts) => notify(message, { ...opts, type: FEEDBACK_TYPE.info });
  const loading = (message, opts) => notify(message, { ...opts, type: FEEDBACK_TYPE.loading });

  async function track(task, feedbackMessages = {}, options = {}) {
    const id             = options.id ?? createId();
    const loadingMessage = feedbackMessages.loading ?? 'Working...';
    const successMessage = feedbackMessages.success ?? 'Done';
    const errorMessage   = feedbackMessages.error   ?? 'Something went wrong';

    if (loadingMessage !== false) loading(loadingMessage, { ...options, id });

    try {
      const result          = await (typeof task === 'function' ? task() : task);
      const resolvedSuccess = typeof successMessage === 'function' ? successMessage(result) : successMessage;

      if (resolvedSuccess === false) {
        dismiss(id);
      } else {
        success(resolvedSuccess, { ...options, id, persistent: false, ttl: options.ttl ?? DEFAULT_FEEDBACK_TTL });
      }
      return result;
    } catch (err) {
      const resolvedError = typeof errorMessage === 'function' ? errorMessage(err) : errorMessage;
      error(resolvedError, { ...options, id, persistent: options.persistent ?? true });
      throw err;
    }
  }

  function clearTimer(id) {
    clearTimeout(timers.get(id));
    timers.delete(id);
  }

  return Object.freeze({
    getState,
    subscribe,
    notify,
    success,
    error,
    warning,
    info,
    loading,
    track,
    dismiss,
    clear,
    stop: clear,
  });
}

function createId() {
  return Math.random().toString(36).slice(2, 9);
}
