/** A failure the client can cause or has to know about. Anything else is unexpected. */
export abstract class ApplicationException extends Error {
  protected constructor(
    /** Stable identifier that clients can rely on. */
    readonly code: string,
    /** English text sent to clients as the problem detail, so it must never carry user data. */
    message: string,
  ) {
    super(message);
    this.name = new.target.name;
  }
}
