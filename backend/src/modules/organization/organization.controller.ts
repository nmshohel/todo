import { Request, Response } from 'express';
import { OrganizationService } from './organization.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendResponse } from '../../utils/response.js';

export const createOrganization = asyncHandler(async (req: Request, res: Response) => {
  const organization = await OrganizationService.createOrganization(
    req.user!.id,
    req.body
  );

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Organization created successfully',
    data: organization,
  });
});

export const getOrganizations = asyncHandler(async (req: Request, res: Response) => {
  const organizations = await OrganizationService.getOrganizations(req.user!.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Organizations retrieved successfully',
    data: organizations,
  });
});

export const updateOrganization = asyncHandler(async (req: Request, res: Response) => {
  const organization = await OrganizationService.updateOrganization(
    req.user!.id,
    req.params.id,
    req.body
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Organization updated successfully',
    data: organization,
  });
});

export const deleteOrganization = asyncHandler(async (req: Request, res: Response) => {
  await OrganizationService.deleteOrganization(req.user!.id, req.params.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Organization deleted successfully',
  });
});

