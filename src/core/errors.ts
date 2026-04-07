export class BMKGError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
    public readonly status?: number
  ) {
    super(message);
    this.name = 'BMKGError';
    Object.setPrototypeOf(this, BMKGError.prototype);
  }
}

export class NetworkError extends BMKGError {
  constructor(message: string, public readonly originalError?: unknown) {
    super(message, 'NETWORK_ERROR');
    this.name = 'NetworkError';
  }
}

export class NotFoundError extends BMKGError {
  constructor(resource: string) {
    super(`Resource not found: ${resource}`, 'NOT_FOUND', 404);
    this.name = 'NotFoundError';
  }
}

export class ValidationError extends BMKGError {
  constructor(message: string) {
    super(message, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

export class RateLimitError extends BMKGError {
  constructor(public readonly retryAfter?: number) {
    super('Rate limit exceeded. Please try again later.', 'RATE_LIMIT', 429);
    this.name = 'RateLimitError';
  }
}
