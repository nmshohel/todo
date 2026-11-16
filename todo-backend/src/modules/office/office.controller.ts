import { Request, Response } from 'express';
import { OfficeService } from './office.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendResponse } from '../../utils/response.js';

export const createOffice = asyncHandler(async (req: Request, res: Response) => {
  const office = await OfficeService.createOffice(req.user!.id, req.body);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Office created successfully',
    data: office,
  });
});

export const getOffices = asyncHandler(async (req: Request, res: Response) => {
  const offices = await OfficeService.getOffices(req.user!.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Offices retrieved successfully',
    data: offices,
  });
});

export const updateOffice = asyncHandler(async (req: Request, res: Response) => {
  const office = await OfficeService.updateOffice(
    req.user!.id,
    req.params.id,
    req.body
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Office updated successfully',
    data: office,
  });
});

export const deleteOffice = asyncHandler(async (req: Request, res: Response) => {
  await OfficeService.deleteOffice(req.user!.id, req.params.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Office deleted successfully',
  });
});

