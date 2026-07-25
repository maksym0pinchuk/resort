import { createScheduleSession } from '../ScheduleSession/index.js';
import FirestoreScheduleRepository from '../infrastructure/firebase/FirestoreScheduleRepository.js';

export default function createScheduleApplication({ eventOverviewReader, accessControl, authGateway }) {
  const repository = new FirestoreScheduleRepository({
    eventOverviewReader,
    accessControl,
    authGateway,
  });

  return {
    repository,
    createSession(options = {}) {
      return createScheduleSession({ repository }, options);
    },
  };
}
