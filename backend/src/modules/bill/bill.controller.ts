import { Request, Response } from 'express';
import { BillService } from './bill.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendResponse } from '../../utils/response.js';

export const createBill = asyncHandler(async (req: Request, res: Response) => {
  const bill = await BillService.createBill(req.user!.id, req.body);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Bill created successfully',
    data: bill,
  });
});

export const getBills = asyncHandler(async (req: Request, res: Response) => {
  const { bills, meta } = await BillService.getBills(
    req.user!.id,
    req.query as any
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Bills retrieved successfully',
    data: bills,
    meta,
  });
});

export const getBillById = asyncHandler(async (req: Request, res: Response) => {
  const bill = await BillService.getBillById(req.user!.id, req.params.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Bill retrieved successfully',
    data: bill,
  });
});

export const updateBill = asyncHandler(async (req: Request, res: Response) => {
  const bill = await BillService.updateBill(
    req.user!.id,
    req.params.id,
    req.body
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Bill updated successfully',
    data: bill,
  });
});

export const updateBillStatus = asyncHandler(async (req: Request, res: Response) => {
  const bill = await BillService.updateBillStatus(
    req.user!.id,
    req.params.id,
    req.body.status
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Bill status updated successfully',
    data: bill,
  });
});

export const deleteBill = asyncHandler(async (req: Request, res: Response) => {
  await BillService.deleteBill(req.user!.id, req.params.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Bill deleted permanently',
  });
});

export const getBillStats = asyncHandler(async (req: Request, res: Response) => {
  const stats = await BillService.getBillStats(req.user!.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Bill statistics retrieved successfully',
    data: stats,
  });
});

