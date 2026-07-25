import { useRef, useState, useCallback, useEffect } from 'react';
import {
  createScheduleSession,
  createInitialState,
} from '../../../../../applications/schedule/ScheduleSession/index.js';

/**
 * React hook that owns a ScheduleSession lifecycle.
 *
 * Creates the session once (when repository is first available), subscribes to
 * state updates, and exposes a stable `dispatch` function.  The session is
 * torn down when the component unmounts.
 *
 * @param {import('../../../../../applications/schedule/SchedulePorts/IScheduleRepository.js').default} repository
 * @returns {{
 *   state:    import('../../../../../applications/schedule/ScheduleSession/ScheduleState.js').ScheduleState,
 *   dispatch: (action: object) => Promise<void>,
 * }}
 */
export default function useScheduleSession(repository) {
  const sessionRef = useRef(null);
  const [state, setState] = useState(() => createInitialState());

  useEffect(() => {
    if (!repository) return;

    const session = createScheduleSession({ repository });
    sessionRef.current = session;

    const unsubscribe = session.subscribe(nextState => setState({ ...nextState }));

    return () => {
      unsubscribe();
      sessionRef.current = null;
    };
  }, [repository]);

  const dispatch = useCallback(action => {
    sessionRef.current?.dispatch(action);
  }, []);

  return { state, dispatch };
}
