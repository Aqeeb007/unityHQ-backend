import { db } from '../database/db';
import { User } from '@prisma/client';
import AsyncWrapper from '../utils/asyncWrapper';

class UserService {
    public findUserByEmail = AsyncWrapper.service(async (email: string): Promise<User | null> => {
        return db.user.findUnique({ where: { email } });
    }, 'UserService.findUserByEmail');

    public create = AsyncWrapper.service(async (userData: { email: string; password: string; username?: string; name?: string }): Promise<User> => {
        const username = userData.username || userData.email.split('@')[0] + Math.random().toString(36).substring(2, 15);
        const name = userData.name || username;

        return db.user.create({
            data: {
                email: userData.email,
                password: userData.password,
                username: username,
                name: name
            }
        });
    }, 'UserService.create');

    public isValidEmail(email: string): boolean {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
}

export default UserService;
