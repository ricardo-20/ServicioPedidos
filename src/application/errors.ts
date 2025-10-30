export class ApplicationError extends Error {
  constructor(message?: string) {
    super(message ?? 'Application error');
    this.name = 'ApplicationError';
    // capture stack trace when available
    if (typeof (Error as any).captureStackTrace === 'function') {
      (Error as any).captureStackTrace(this, ApplicationError);
    }
  }
}

export class NotFoundError extends ApplicationError {
  constructor(message?: string) {
    super(message ?? 'Resource not found');
    this.name = 'NotFoundError';
  }
}

export class ValidationError extends ApplicationError {
  public details?: any;
  constructor(message?: string, details?: any) {
    super(message ?? 'Validation failed');
    this.name = 'ValidationError';
    this.details = details;
  }
}

export default ApplicationError;
