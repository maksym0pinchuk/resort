/**
 * Port: read-only reader of a single event segment workspace projection.
 */
export default class IEventSegmentWorkspaceReader {
  async getByIds(_eventId, _segmentId) { throw new Error('Not implemented'); }
  async getBySegmentId(_segmentId) { throw new Error('Not implemented'); }
}
