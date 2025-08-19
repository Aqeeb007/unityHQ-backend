import { Request, Response } from 'express';
import { extractZodErrors } from '../helpers/extractZodErrors';
import UserService from '../services/user.service';
import AsyncWrapper from '../utils/asyncWrapper';
import { LoginRequestSchema, RegisterRequestSchema } from '../validators/auth.validation';
import OrganizationService from '../services/organization.service';
import MembershipService from '../services/membership.service';
import { OrgRole } from '@prisma/client';
import { generateToken } from '../utils/jwt.util';
import config from '../config/config';

class AuthController {
    constructor(
        private readonly userService: UserService,
        private readonly organizationService: OrganizationService,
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

        const { email, password, username, name } = validationResult.data;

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

        const organization = await this.organizationService.create({
            name: `${user.name}'s Organization`,
            ownerId: user.id
        });

        await this.membershipService.create({
            userId: user.id,
            orgId: organization.id,
            role: OrgRole.OWNER
        });

        AsyncWrapper.sendSuccess(
            res,
            201,
            {
                user: {
                    name: user.name,
                    username: user.username
                },
                organization: {
                    name: organization.name
                }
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

        // set this in secure cookies
        res.cookie('accessToken', accessToken, { httpOnly: true, secure: true });
        res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: true });

        AsyncWrapper.sendSuccess(res, 200, { user: { id: user.id, email: user.email }, accessToken, refreshToken }, 'Login successful');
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
const organizationService = new OrganizationService();
const membershipService = new MembershipService();

const authController = new AuthController(userService, organizationService, membershipService);

export default authController;
