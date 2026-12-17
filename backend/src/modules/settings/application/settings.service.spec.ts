import { BusinessRuleViolationException } from '../../../common/exceptions/domain.exception';
import type { AuditService } from '../../audit/application/audit.service';
import type { SettingsRepository } from '../domain/settings.repository';
import type { SystemSettingEntity } from '../domain/system-setting.entity';
import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  const sampleRegSetting: SystemSettingEntity = {
    id: 'set-1',
    key: 'self_registration_enabled',
    value: true,
    category: 'auth',
    description: 'Self registration flag',
    isPublic: true,
    updatedByUserId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const createDeps = (): {
    service: SettingsService;
    repo: jest.Mocked<SettingsRepository>;
    audit: jest.Mocked<AuditService>;
  } => {
    const repo: jest.Mocked<SettingsRepository> = {
      findAll: jest.fn(),
      findPublic: jest.fn(),
      findByKey: jest.fn(),
      updateByKey: jest.fn(),
    };
    const audit = {
      record: jest.fn().mockResolvedValue(undefined),
      list: jest.fn(),
    } as unknown as jest.Mocked<AuditService>;

    return { service: new SettingsService(repo, audit), repo, audit };
  };

  it('rejects non-boolean value for self_registration_enabled', async () => {
    const { service, repo } = createDeps();
    repo.findByKey.mockResolvedValue(sampleRegSetting);

    await expect(
      service.updateByKey(
        'self_registration_enabled',
        { value: 'yes' },
        { actorUserId: 'admin-1' },
      ),
    ).rejects.toThrow(BusinessRuleViolationException);
  });

  it('rejects invalid currency code for default_currency', async () => {
    const { service, repo } = createDeps();
    repo.findByKey.mockResolvedValue({
      ...sampleRegSetting,
      key: 'default_currency',
      value: 'USD',
    });

    await expect(
      service.updateByKey('default_currency', { value: 'dollars' }, { actorUserId: 'admin-1' }),
    ).rejects.toThrow(BusinessRuleViolationException);
  });

  it('updates setting and records audit entry', async () => {
    const { service, repo, audit } = createDeps();
    repo.findByKey.mockResolvedValue(sampleRegSetting);
    repo.updateByKey.mockResolvedValue({
      ...sampleRegSetting,
      value: false,
      updatedByUserId: 'admin-1',
    });

    const updated = await service.updateByKey(
      'self_registration_enabled',
      { value: false },
      { actorUserId: 'admin-1' },
    );

    expect(updated.value).toBe(false);
    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'SETTING_UPDATED', actorUserId: 'admin-1' }),
    );
  });
});
