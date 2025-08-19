import { Organization } from '@prisma/client';
import { db } from '../database/db';
import AsyncWrapper from '../utils/asyncWrapper';

class OrganizationService {
    public create = AsyncWrapper.service(async (orgData: { name: string; ownerId: string }): Promise<Organization> => {
        return db.organization.create({
            data: {
                name: orgData.name,
                ownerId: orgData.ownerId
            }
        });
    }, 'OrganizationService.create');
}

export default OrganizationService;
