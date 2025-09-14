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

    /**
     * Checks if the organization exists and if the user is a member of it
     * Throws ApiError if not found or not a member
     */
    public isValidOrgMember = AsyncWrapper.service(async (orgId: string, userId: string) => {
        // Check if org exists
        const org = await db.organization.findUnique({ where: { id: orgId } });
        if (!org) {
            return null;
        }

        // Check if user is a member
        const membership = await db.membership.findFirst({ where: { orgId, userId } });
        if (!membership) {
            return null;
        }

        // Optionally return org and membership
        return { org, membership };
    }, 'OrganizationService.isValidOrgMember');
}

export default OrganizationService;
