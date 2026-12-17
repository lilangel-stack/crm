import { validateEnv } from './env.schema';

describe('validateEnv', () => {
  const validEnv: Record<string, unknown> = {
    NODE_ENV: 'test',
    PORT: '3000',
    DATABASE_URL: 'postgresql://crm_test_user:password@localhost:5433/crm_test_db',
    FRONTEND_URL: 'http://localhost:5173',
    JWT_ACCESS_SECRET: 'super_secret_test_key_with_at_least_32_characters',
  };

  it('parses valid environment configuration with defaults', () => {
    const parsed = validateEnv(validEnv);

    expect(parsed.NODE_ENV).toBe('test');
    expect(parsed.PORT).toBe(3000);
    expect(parsed.JWT_ACCESS_TTL).toBe('15m');
    expect(parsed.JWT_REFRESH_TTL_DAYS).toBe(7);
    expect(parsed.THROTTLE_LIMIT).toBe(100);
  });

  it('throws when JWT_ACCESS_SECRET is shorter than 32 characters', () => {
    expect(() =>
      validateEnv({
        ...validEnv,
        JWT_ACCESS_SECRET: 'too_short_secret',
      }),
    ).toThrow(/JWT_ACCESS_SECRET/);
  });

  it('throws when DATABASE_URL is missing', () => {
    const { DATABASE_URL: _removed, ...withoutDb } = validEnv;
    expect(() => validateEnv(withoutDb)).toThrow(/DATABASE_URL/);
  });
});
