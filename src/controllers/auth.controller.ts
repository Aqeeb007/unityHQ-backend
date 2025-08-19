import { Request, Response } from 'express';
import UserService from '../services/user.service';
import AsyncWrapper from '../utils/asyncWrapper';

interface RegisterRequestBody {
    email: string;
    password: string;
    username?: string;
    name?: string;
}

class AuthController {
    constructor(private readonly userService: UserService) {}

    // Using TryCatch.controller wrapper
    register = AsyncWrapper.controller(async (req: Request<object, object, RegisterRequestBody>, res: Response) => {
        const { email, password, username, name } = req.body;

        if (!email || !password) {
            AsyncWrapper.throwError(400, 'Email and password are required');
        }

        // check email is valid and already in used
        if (!this.userService.isValidEmail(email)) {
            AsyncWrapper.throwError(400, 'Invalid email format');
        }

        // check email is already in used
        const existingUser = await this.userService.findUserByEmail(email);
        if (existingUser) {
            AsyncWrapper.throwError(400, 'Email is already in use');
        }

        // create new user
        const user = await this.userService.create({
            email,
            password,
            username,
            name
        });

        if (!user) {
            AsyncWrapper.throwError(500, 'Failed to create user');
        }

        return AsyncWrapper.sendSuccess(res, 201, user, 'User created successfully');
    });
}

// Create and export an instance of AuthController
const userService = new UserService();
const authController = new AuthController(userService);

export default authController;
