import { UserRole } from '@prisma/client';
import { Request, Response } from 'express';
import config from '../config/config';
import { extractZodErrors } from '../helpers/extractZodErrors';
import MembershipService from '../services/membership.service';
import UserService from '../services/user.service';
import WorkspaceService from '../services/workspace.service';
import AsyncWrapper from '../utils/asyncWrapper';
import { generateToken } from '../utils/jwt.util';
import { LoginRequestSchema, RegisterRequestSchema } from '../validators/auth.validation';

class AuthController {
    constructor(
        private readonly userService: UserService,
        private readonly workspaceService: WorkspaceService,
        private readonly membershipService: MembershipService
    ) {}

    // Using TryCatch.controller wrapper
    register = AsyncWrapper.controller(async (req: Request, res: Response) => {
        // Validate request body using Zod schema
        const validationResult = RegisterRequestSchema.safeParse(req.body);

        if (!validationResult.success) {
            const errorMessages = extractZodErrors(validationResult.error).join(', ');
            AsyncWrapper.throwError(400, `Validation failed: ${errorMessages}`);
        }

        const { email, password } = validationResult.data;

        // check email is already in used
        const existingUser = await this.userService.findUserByEmail(email);
        if (existingUser) {
            AsyncWrapper.throwError(400, 'Email is already in use');
        }

        // create new user
        const user = await this.userService.create({
            email,
            password,
            name: email.split('@')[0],
            role: UserRole.OWNER
        });

        const workspace = await this.workspaceService.create({
            name: `${user.name}'s Workspace`,
            ownerId: user.id
        });

        await this.membershipService.create({
            userId: user.id,
            workspaceId: workspace.id,
            role: UserRole.OWNER
        });

        AsyncWrapper.sendSuccess(
            res,
            201,
            {
                name: user.name,
                email: user.email,
                workspaceId: workspace.id
            },
            'User created successfully'
        );
    });

    // Login method with validation
    login = AsyncWrapper.controller(async (req: Request, res: Response) => {
        // Validate request body using Zod schema
        const validationResult = LoginRequestSchema.safeParse(req.body);

        if (!validationResult.success) {
            const errorMessages = validationResult.error.issues.map((issue) => issue.message).join(', ');
            AsyncWrapper.throwError(400, `Validation failed: ${errorMessages}`);
        }

        const { email, password } = validationResult.data;

        // Find user by email
        const user = await this.userService.findUserByEmail(email);
        if (!user) {
            AsyncWrapper.throwError(401, 'Invalid email or password');
        }

        // Password verification
        const isValidPassword = this.userService.verifyPassword(password, user.password);
        if (!isValidPassword) {
            AsyncWrapper.throwError(401, 'Invalid email or password');
        }

        // Generate JWT token
        const accessToken = generateToken(
            { userId: user.id, email: user.email },
            Number(config.JWT_SECRET_ACCESS_TOKEN_EXPIRES_IN),
            config.JWT_SECRET_ACCESS_TOKEN
        );

        const refreshToken = generateToken(
            { userId: user.id, email: user.email },
            Number(config.JWT_SECRET_REFRESH_TOKEN_EXPIRES_IN),
            config.JWT_SECRET_REFRESH_TOKEN
        );

        // user data to return (excluding password)
        let { password: _, ...userData } = user;

        // set this in secure cookies
        res.cookie('accessToken', accessToken, { httpOnly: true, secure: true });
        res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: true });

        AsyncWrapper.sendSuccess(res, 200, { user: userData, accessToken, refreshToken }, 'Login successful');
    });

    logout = AsyncWrapper.controller(async (_req: Request, res: Response) => {
        // Clear cookies
        res.clearCookie('accessToken');
        res.clearCookie('refreshToken');

        AsyncWrapper.sendSuccess(res, 200, null, 'Logout successful');
    });
}

// Create and export an instance of AuthController
const userService = new UserService();
const workspaceService = new WorkspaceService();
const membershipService = new MembershipService();

const authController = new AuthController(userService, workspaceService, membershipService);

export default authController;
