import type { Response } from 'express';
import { SystemController } from '../../src/modules/system/system.controller';
import type { UnitOfWork } from '../../src/platform/database/unit-of-work';
import type { EnvService } from '../../src/platform/env';

describe('system test endpoint exposure', () => {
  it.each(['development', 'production'] as const)('hides the echo probe in %s', async (nodeEnv) => {
    const run = jest.fn();
    const controller = new SystemController(
      { run } as unknown as UnitOfWork,
      { env: { nodeEnv } } as unknown as EnvService,
    );
    const response = { setHeader: jest.fn() } as unknown as Response;

    await expect(controller.echo(
      { message: 'must not be accepted' },
      'system-test-key',
      response,
    )).rejects.toMatchObject({ code: 'NOT_FOUND' });
    expect(run).not.toHaveBeenCalled();
  });
});
