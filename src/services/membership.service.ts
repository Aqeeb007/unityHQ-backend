import { Membership, OrgRole } from '@prisma/client';
import { db } from '../database/db';
import AsyncWrapper from '../utils/asyncWrapper';

class MembershipService {
    public create = AsyncWrapper.service(async (membershipData: { userId: string; orgId: string; role: OrgRole }): Promise<Membership> => {
        return db.membership.create({
            data: {
                userId: membershipData.userId,
                orgId: membershipData.orgId,
                role: membershipData.role
            }
        });
    }, 'MembershipService.create');
}

export default MembershipService;
