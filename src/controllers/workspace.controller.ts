import { Request, Response } from 'express';
import { extractZodErrors } from '../helpers/extractZodErrors';
import WorkspaceService from '../services/workspace.service';
import AsyncWrapper from '../utils/asyncWrapper';
import { CreateWorkspaceSchema } from '../validators/workspace.validation';

class WorkspaceController {
    constructor(private readonly workspaceService: WorkspaceService) {}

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

        // check user isValidOrgMember
        // const isValidMember = await this.organizationService.isValidOrgMember(orgId, userId);
        // if (!isValidMember) AsyncWrapper.throwError(400, 'User is not a valid organization member');

        // check if workspace already exists
        const existingWorkspace = await this.workspaceService.findByName({ name, orgId });
        if (existingWorkspace) {
            AsyncWrapper.throwError(400, 'Workspace already exists');
        }

        // create new workspace
        // const workspace = await this.workspaceService.create({
        //     name,
        //     orgId
        // });

        AsyncWrapper.sendSuccess(res, 201, null, 'Workspace created successfully');
    });

    findAll = AsyncWrapper.controller(async (req: Request, res: Response) => {
        const orgId = req.orgId;

        // check user isValidOrgMember
        // const isValidMember = await this.organizationService.isValidOrgMember(orgId, userId);
        // if (!isValidMember) AsyncWrapper.throwError(400, 'User is not a valid organization member');

        const skip = parseInt(req.query.skip as string) || 0;
        const take = parseInt(req.query.take as string) || 10;

        const workspaces = await this.workspaceService.findAll({ ownerId: orgId, skip, take });
        AsyncWrapper.sendSuccess(res, 200, workspaces, 'Workspaces retrieved successfully');
    });
}

// Create and export an instance of AuthController
const workspaceService = new WorkspaceService();
const workspaceController = new WorkspaceController(workspaceService);

export default workspaceController;
