export type ErrorType =
  | 'NETWORK'
  | 'TIMEOUT'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'VALIDATION'
  | 'SERVER'
  | 'UNKNOWN';

export class AppError extends Error {
  type: ErrorType;
  status?: number;
  details?: unknown;

  constructor(type: ErrorType, message: string, status?: number, details?: unknown) {
    super(message);
    this.name = 'AppError';
    this.type = type;
    this.status = status;
    this.details = details;
  }
}

export const toUserMessage = (error: unknown): string => {
  if (error instanceof AppError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return "Une erreur inattendue s'est produite.";
};
