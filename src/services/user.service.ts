import bcrypt from 'bcryptjs';

import { db } from '../database/db';
import { User } from '@prisma/client';
import AsyncWrapper from '../utils/asyncWrapper';

class UserService {
    public findUserByEmail = AsyncWrapper.service(async (email: string): Promise<User | null> => {
        return db.user.findUnique({ where: { email } });
    }, 'UserService.findUserByEmail');

    public create = AsyncWrapper.service(async (userData: { email: string; password: string; username?: string; name?: string }): Promise<User> => {
        const username = userData.username || userData.email.split('@')[0];
        const name = userData.name || username;
        userData.password = this.hashPassword(userData.password);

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

    public hashPassword(password: string): string {
        const salt = bcrypt.genSaltSync(10);
        return bcrypt.hashSync(password, salt);
    }

    public isPasswordCorrect(password: string, hashedPassword: string): boolean {
        return bcrypt.compareSync(password, hashedPassword);
    }
}

export default UserService;
