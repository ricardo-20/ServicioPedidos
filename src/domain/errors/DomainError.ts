export class DomainError extends Error {
  constructor(message?: string) {
    super(message ?? 'Domain error');
    this.name = 'DomainError';
    if (typeof (Error as any).captureStackTrace === 'function') {
      (Error as any).captureStackTrace(this, DomainError);
    }
  }
}

export default DomainError;
