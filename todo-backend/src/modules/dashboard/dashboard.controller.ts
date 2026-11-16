import { Request, Response } from 'express';
import { DashboardService } from './dashboard.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendResponse } from '../../utils/response.js';

export const getDashboardSummary = asyncHandler(
  async (req: Request, res: Response) => {
    const summary = await DashboardService.getSummary(req.user!.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Dashboard summary retrieved successfully',
      data: summary,
    });
  }
);

