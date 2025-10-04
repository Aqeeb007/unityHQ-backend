import { Workspace } from '@prisma/client';
import { db } from '../database/db';
import AsyncWrapper from '../utils/asyncWrapper';

class WorkspaceService {
    public create = AsyncWrapper.service(async (workspaceData: { name: string; ownerId: string; description?: string }): Promise<Workspace> => {
        return db.workspace.create({
            data: {
                name: workspaceData.name,
                ownerId: workspaceData.ownerId,
                description: workspaceData.description || ''
            }
        });
    }, 'WorkspaceService.create');

    // public isMember = AsyncWrapper.service(async ({ ownerId }): Promise<{ id: string; name: string }[]> => {
    //     return db.workspace.findMany({
    //         where: {
    //             ownerId: filters.ownerId
    //         },
    //         skip: filters.skip,
    //         take: filters.take
    //     });
    // }, 'WorkspaceService.getAll');

    public findAll = AsyncWrapper.service(
        async (filters: { ownerId: string; skip: number; take: number }): Promise<{ id: string; name: string }[]> => {
            return db.workspace.findMany({
                where: {
                    ownerId: filters.ownerId
                },
                skip: filters.skip,
                take: filters.take
            });
        },
        'WorkspaceService.getAll'
    );

    public findById = AsyncWrapper.service(async (workspaceId: string): Promise<{ id: string; name: string } | null> => {
        return db.workspace.findFirst({
            where: {
                id: workspaceId
            }
        });
    }, 'WorkspaceService.getById');

    public findByName = AsyncWrapper.service(async (data: { name: string; orgId: string }): Promise<{ id: string; name: string } | null> => {
        return db.workspace.findFirst({
            where: {
                name: data.name,
                ownerId: data.orgId
            }
        });
    }, 'WorkspaceService.getById');

    public updateById = AsyncWrapper.service(
        async (workspaceId: string, workspaceData: { name: string }): Promise<{ id: string; name: string } | null> => {
            return db.workspace.update({
                where: {
                    id: workspaceId
                },
                data: workspaceData
            });
        },
        'WorkspaceService.updateById'
    );

    public deleteById = AsyncWrapper.service(async (workspaceId: string): Promise<{ id: string; name: string } | null> => {
        return db.workspace.delete({
            where: {
                id: workspaceId
            }
        });
    }, 'WorkspaceService.deleteById');
}

export default WorkspaceService;
