/**
 * IIdentityStore
 *
 * Reads and persists {@link import('../../../platform/identity/Identity/Identity.js').default} records.
 *
 * @interface
 * {
 *   getByAuthSubject({ authProvider: string | null, authSubjectId: string }): Promise<import('../../../platform/identity/Identity/Identity.js').default | null>,
 *   save(identity: import('../../../platform/identity/Identity/Identity.js').default): Promise<void>,
 * }
 */
