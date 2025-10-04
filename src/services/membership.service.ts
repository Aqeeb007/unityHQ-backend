import { Membership, UserRole } from '@prisma/client';
import { db } from '../database/db';
import AsyncWrapper from '../utils/asyncWrapper';

class MembershipService {
    public create = AsyncWrapper.service(async (membershipData: { userId: string; workspaceId: string; role: UserRole }): Promise<Membership> => {
        return db.membership.create({
            data: {
                userId: membershipData.userId,
                workspaceId: membershipData.workspaceId,
                role: membershipData.role
            }
        });
    }, 'MembershipService.create');
}

export default MembershipService;
