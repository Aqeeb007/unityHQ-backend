import { Workspace } from '@prisma/client';
import { db } from '../database/db';
import AsyncWrapper from '../utils/asyncWrapper';

class WorkspaceService {
    public create = AsyncWrapper.service(async (workspaceData: { name: string; orgId: string }): Promise<Workspace> => {
        return db.workspace.create({
            data: {
                name: workspaceData.name,
                orgId: workspaceData.orgId
            }
        });
    }, 'WorkspaceService.create');

    public findAll = AsyncWrapper.service(async (filters: { orgId: string; skip: number; take: number }): Promise<{ id: string; name: string }[]> => {
        return db.workspace.findMany({
            where: {
                orgId: filters.orgId
            },
            skip: filters.skip,
            take: filters.take
        });
    }, 'WorkspaceService.getAll');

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
                orgId: data.orgId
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
