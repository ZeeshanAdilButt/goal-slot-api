import { WhiteboardsService } from './whiteboards.service';

describe('WhiteboardsService.findAll', () => {
  const rows = [{ id: 'wb_1', title: 'Board' }];

  function build() {
    const findMany = jest.fn().mockResolvedValue(rows);
    const prisma = { whiteboard: { findMany } };
    const service = new WhiteboardsService(prisma as any, {} as any);
    return { service, findMany };
  }

  it('scopes the query to the user and excludes deleted boards', async () => {
    const { service, findMany } = build();

    const result = await service.findAll('user_1');

    expect(result).toBe(rows);
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: 'user_1', deletedAt: null },
        orderBy: [{ createdAt: 'desc' }],
      }),
    );
  });

  it('does not select the content column', async () => {
    const { service, findMany } = build();

    await service.findAll('user_1');

    const { select } = findMany.mock.calls[0][0];
    expect(select).toBeDefined();
    expect(select.content).toBeUndefined();
    expect(select).toMatchObject({
      id: true,
      title: true,
      icon: true,
      color: true,
      isFavorite: true,
      updatedAt: true,
    });
  });
});
