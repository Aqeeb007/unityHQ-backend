import { Request, Response } from 'express';
import { extractZodErrors } from '../helpers/extractZodErrors';
import OrganizationService from '../services/organization.service';
import WorkspaceService from '../services/workspace.service';
import AsyncWrapper from '../utils/asyncWrapper';
import { CreateWorkspaceSchema } from '../validators/workspace.validation';

class WorkspaceController {
    constructor(
        private readonly organizationService: OrganizationService,
        private readonly workspaceService: WorkspaceService
    ) {}

    // Using TryCatch.controller wrapper
    create = AsyncWrapper.controller(async (req: Request, res: Response) => {
        // Validate request body using Zod schema
        const validationResult = CreateWorkspaceSchema.safeParse(req.body);

        if (!validationResult.success) {
            const errorMessages = extractZodErrors(validationResult.error).join(', ');
            AsyncWrapper.throwError(400, `Validation failed: ${errorMessages}`);
        }

        const { name } = validationResult.data;
        const orgId = req.orgId;
        const userId = req.user.id;

        // check user isValidOrgMember
        const isValidMember = await this.organizationService.isValidOrgMember(orgId, userId);
        if (!isValidMember) AsyncWrapper.throwError(400, 'User is not a valid organization member');

        // check if workspace already exists
        const existingWorkspace = await this.workspaceService.findByName({ name, orgId });
        if (existingWorkspace) {
            AsyncWrapper.throwError(400, 'Workspace already exists');
        }

        // create new workspace
        const workspace = await this.workspaceService.create({
            name,
            orgId
        });

        AsyncWrapper.sendSuccess(res, 201, workspace, 'Workspace created successfully');
    });

    findAll = AsyncWrapper.controller(async (req: Request, res: Response) => {
        const orgId = req.orgId;
        const userId = req.user.id;

        // check user isValidOrgMember
        const isValidMember = await this.organizationService.isValidOrgMember(orgId, userId);
        if (!isValidMember) AsyncWrapper.throwError(400, 'User is not a valid organization member');

        const skip = parseInt(req.query.skip as string) || 0;
        const take = parseInt(req.query.take as string) || 10;

        const workspaces = await this.workspaceService.findAll({ orgId, skip, take });
        AsyncWrapper.sendSuccess(res, 200, workspaces, 'Workspaces retrieved successfully');
    });
}

// Create and export an instance of AuthController
const organizationService = new OrganizationService();
const workspaceService = new WorkspaceService();
const workspaceController = new WorkspaceController(organizationService, workspaceService);

export default workspaceController;
