import { ArgumentsHost, BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ForbiddenResourceException } from '../exceptions/domain.exception';
import { GlobalExceptionFilter } from './global-exception.filter';

describe('GlobalExceptionFilter', () => {
  const createHost = (): {
    host: ArgumentsHost;
    statusMock: jest.Mock;
    jsonMock: jest.Mock;
  } => {
    const jsonMock = jest.fn();
    const statusMock = jest.fn().mockReturnValue({ json: jsonMock });

    const request = {
      requestId: 'req-test-123',
      originalUrl: '/api/v1/customers/abc',
      url: '/api/v1/customers/abc',
    };

    const host = {
      switchToHttp: () => ({
        getRequest: () => request,
        getResponse: () => ({ status: statusMock }),
      }),
    } as unknown as ArgumentsHost;

    return { host, statusMock, jsonMock };
  };

  it('maps DomainException to its HTTP status and errorCode', () => {
    const filter = new GlobalExceptionFilter();
    const { host, statusMock, jsonMock } = createHost();

    filter.catch(new ForbiddenResourceException('Access denied to customer.'), host);

    expect(statusMock).toHaveBeenCalledWith(403);
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 403,
        errorCode: 'FORBIDDEN_RESOURCE',
        message: 'Access denied to customer.',
        requestId: 'req-test-123',
        path: '/api/v1/customers/abc',
      }),
    );
  });

  it('maps validation errors array to VALIDATION_ERROR with details', () => {
    const filter = new GlobalExceptionFilter();
    const { host, statusMock, jsonMock } = createHost();

    filter.catch(
      new BadRequestException({
        message: ['email must be an email', 'firstName should not be empty'],
      }),
      host,
    );

    expect(statusMock).toHaveBeenCalledWith(400);
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 400,
        errorCode: 'VALIDATION_ERROR',
        details: ['email must be an email', 'firstName should not be empty'],
      }),
    );
  });

  it('maps Prisma P2002 unique constraint error to 409 without exposing raw DB details', () => {
    const filter = new GlobalExceptionFilter();
    const { host, statusMock, jsonMock } = createHost();
    const prismaError = new Prisma.PrismaClientKnownRequestError(
      'Unique constraint failed on the fields: (`email`)',
      { code: 'P2002', clientVersion: '6.16.0' },
    );

    filter.catch(prismaError, host);

    expect(statusMock).toHaveBeenCalledWith(409);
    const payload = jsonMock.mock.calls[0][0] as Record<string, unknown>;
    expect(payload.errorCode).toBe('UNIQUE_CONSTRAINT_VIOLATION');
    expect(String(payload.message)).not.toContain('P2002');
    expect(String(payload.message)).not.toContain('email');
  });

  it('hides internal details for unexpected runtime errors', () => {
    const filter = new GlobalExceptionFilter();
    const { host, statusMock, jsonMock } = createHost();

    filter.catch(new Error('SELECT * FROM users password_hash leaked'), host);

    expect(statusMock).toHaveBeenCalledWith(500);
    const payload = jsonMock.mock.calls[0][0] as Record<string, unknown>;
    expect(payload.errorCode).toBe('INTERNAL_SERVER_ERROR');
    expect(String(payload.message)).not.toContain('SELECT');
    expect(String(payload.message)).not.toContain('password_hash');
  });
});
