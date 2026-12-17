export class DomainException extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly httpStatus: number,
    public readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class EntityNotFoundException extends DomainException {
  constructor(entity: string, identifier?: string) {
    const message = identifier
      ? `${entity} with identifier '${identifier}' was not found.`
      : `${entity} was not found.`;
    super('ENTITY_NOT_FOUND', message, 404);
  }
}

export class ForbiddenResourceException extends DomainException {
  constructor(message = 'You do not have permission to access this resource.') {
    super('FORBIDDEN_RESOURCE', message, 403);
  }
}

export class ConflictDomainException extends DomainException {
  constructor(message: string, details?: Record<string, unknown>) {
    super('CONFLICT', message, 409, details);
  }
}

export class UnauthorizedDomainException extends DomainException {
  constructor(message = 'Authentication is required to access this resource.') {
    super('UNAUTHORIZED', message, 401);
  }
}

export class BusinessRuleViolationException extends DomainException {
  constructor(message: string, details?: Record<string, unknown>) {
    super('BUSINESS_RULE_VIOLATION', message, 422, details);
  }
}
