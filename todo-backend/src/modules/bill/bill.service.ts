import mongoose from 'mongoose';
import { Bill, IBill, BillStatus } from './bill.model.js';
import { Office } from '../office/office.model.js';
import { Organization } from '../organization/organization.model.js';
import { ApiError } from '../../utils/ApiError.js';
import {
  CreateBillInput,
  UpdateBillInput,
  BillQueryInput,
  LedgerQueryInput,
} from './bill.validation.js';

export const bdtToPaisa = (amount: number): number => Math.round(amount * 100);
export const paisaToBdt = (paisa: number): number => paisa / 100;

export class BillService {
  private static async verifyReferencesOwnership(
    userId: string,
    officeId?: string,
    organizationId?: string
  ): Promise<void> {
    if (officeId) {
      const office = await Office.findOne({ _id: officeId, createdBy: userId });
      if (!office) {
        throw new ApiError(
          400,
          'Selected Office is invalid or does not belong to your account'
        );
      }
    }

    if (organizationId) {
      const org = await Organization.findOne({
        _id: organizationId,
        createdBy: userId,
      });
      if (!org) {
        throw new ApiError(
          400,
          'Selected Organization is invalid or does not belong to your account'
        );
      }
    }
  }

  public static async createBill(
    userId: string,
    data: CreateBillInput
  ): Promise<IBill> {
    // 1. Validate ownership of office and organization
    await this.verifyReferencesOwnership(userId, data.office, data.organization);

    // 2. Resolve amount & paidAmount in paisa
    const amountPaisa =
      data.amountPaisa !== undefined
        ? data.amountPaisa
        : bdtToPaisa(data.amount!);

    const paidAmountPaisa =
      data.paidAmountPaisa !== undefined
        ? data.paidAmountPaisa
        : data.paidAmount !== undefined
          ? bdtToPaisa(data.paidAmount)
          : 0;

    const bill = await Bill.create({
      date: data.date,
      office: data.office,
      userName: data.userName,
      description: data.description,
      amountPaisa,
      paidAmountPaisa,
      paidDate: data.paidDate ?? null,
      organization: data.organization,
      status: data.status || 'Note Not Given',
      comments: data.comments || '',
      isArchived: false,
      archivedAt: null,
      createdBy: userId,
    });

    return (await bill.populate([
      { path: 'office', select: 'name' },
      { path: 'organization', select: 'name' },
    ]));
  }

  public static async getBills(
    userId: string,
    query: BillQueryInput
  ): Promise<{
    bills: IBill[];
    meta: { page: number; limit: number; total: number; totalPages: number };
  }> {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const filter: any = { createdBy: userId };

    if (query.archived === 'true') {
      filter.isArchived = true;
    } else if (query.archived !== 'all') {
      filter.isArchived = { $ne: true };
    }

    if (query.status) {
      filter.status = query.status;
    }
    if (query.office) {
      filter.office = query.office;
    }
    if (query.organization) {
      filter.organization = query.organization;
    }

    if (query.startDate || query.endDate) {
      filter.date = {};
      if (query.startDate) {
        filter.date.$gte = new Date(query.startDate);
      }
      if (query.endDate) {
        const end = new Date(query.endDate);
        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }

    if (query.search) {
      const searchRegex = new RegExp(query.search, 'i');
      filter.$or = [{ userName: searchRegex }, { description: searchRegex }];
    }

    const sortOrder: Record<string, 1 | -1> =
      query.archived === 'true'
        ? { archivedAt: -1, date: -1, createdAt: -1 }
        : { date: -1, createdAt: -1 };

    const [bills, total] = await Promise.all([
      Bill.find(filter)
        .sort(sortOrder)
        .skip(skip)
        .limit(limit)
        .populate('office', 'name')
        .populate('organization', 'name'),
      Bill.countDocuments(filter),
    ]);

    return {
      bills,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  public static async getBillById(
    userId: string,
    billId: string
  ): Promise<IBill> {
    const bill = await Bill.findOne({ _id: billId, createdBy: userId })
      .populate('office', 'name')
      .populate('organization', 'name');

    if (!bill) {
      throw new ApiError(404, 'Bill not found');
    }

    return bill;
  }

  public static async updateBill(
    userId: string,
    billId: string,
    data: UpdateBillInput
  ): Promise<IBill> {
    // Verify referenced options ownership if updated
    await this.verifyReferencesOwnership(userId, data.office, data.organization);

    const updatePayload: any = { ...data };
    if (data.amountPaisa !== undefined) {
      updatePayload.amountPaisa = data.amountPaisa;
    } else if (data.amount !== undefined) {
      updatePayload.amountPaisa = bdtToPaisa(data.amount);
    }
    delete updatePayload.amount;

    if (data.paidAmountPaisa !== undefined) {
      updatePayload.paidAmountPaisa = data.paidAmountPaisa;
    } else if (data.paidAmount !== undefined) {
      updatePayload.paidAmountPaisa = bdtToPaisa(data.paidAmount);
    }
    delete updatePayload.paidAmount;

    if (updatePayload.status && updatePayload.status !== 'Bill Paid') {
      updatePayload.isArchived = false;
      updatePayload.archivedAt = null;
    }

    const bill = await Bill.findOneAndUpdate(
      { _id: billId, createdBy: userId },
      { $set: updatePayload },
      { returnDocument: 'after', runValidators: true }
    )
      .populate('office', 'name')
      .populate('organization', 'name');

    if (!bill) {
      throw new ApiError(404, 'Bill not found');
    }

    return bill;
  }

  public static async updateBillStatus(
    userId: string,
    billId: string,
    status: BillStatus
  ): Promise<IBill> {
    const updateFields: Record<string, unknown> = { status };
    if (status !== 'Bill Paid') {
      updateFields.isArchived = false;
      updateFields.archivedAt = null;
    }

    const bill = await Bill.findOneAndUpdate(
      { _id: billId, createdBy: userId },
      { $set: updateFields },
      { returnDocument: 'after', runValidators: true }
    )
      .populate('office', 'name')
      .populate('organization', 'name');

    if (!bill) {
      throw new ApiError(404, 'Bill not found');
    }

    return bill;
  }

  public static async archiveBill(
    userId: string,
    billId: string
  ): Promise<IBill> {
    const bill = await Bill.findOne({ _id: billId, createdBy: userId });

    if (!bill) {
      throw new ApiError(404, 'Bill not found');
    }

    if (bill.status !== 'Bill Paid') {
      throw new ApiError(
        400,
        'Only bills with status "Bill Paid" can be archived'
      );
    }

    bill.isArchived = true;
    bill.archivedAt = bill.archivedAt || new Date();
    await bill.save();

    return await bill.populate([
      { path: 'office', select: 'name' },
      { path: 'organization', select: 'name' },
    ]);
  }

  public static async unarchiveBill(
    userId: string,
    billId: string
  ): Promise<IBill> {
    const bill = await Bill.findOneAndUpdate(
      { _id: billId, createdBy: userId },
      { $set: { isArchived: false, archivedAt: null } },
      { returnDocument: 'after', runValidators: true }
    )
      .populate('office', 'name')
      .populate('organization', 'name');

    if (!bill) {
      throw new ApiError(404, 'Bill not found');
    }

    return bill;
  }

  public static async getOrganizationLedger(
    userId: string,
    query: LedgerQueryInput
  ) {
    let organization: { _id: any; name: string } | null = null;

    if (query.organization) {
      const foundOrg = await Organization.findOne({
        _id: query.organization,
        createdBy: userId,
      }).select('name');

      if (!foundOrg) {
        throw new ApiError(404, 'Organization not found');
      }

      organization = {
        _id: foundOrg._id,
        name: foundOrg.name,
      };
    }

    const filter: any = {
      createdBy: userId,
    };

    if (query.organization) {
      filter.organization = query.organization;
    }

    if (query.includeArchived === 'false') {
      filter.isArchived = { $ne: true };
    }

    if (query.office) {
      filter.office = query.office;
    }

    if (query.status) {
      filter.status = query.status;
    }

    if (query.startDate || query.endDate) {
      filter.date = {};
      if (query.startDate) {
        filter.date.$gte = new Date(query.startDate);
      }
      if (query.endDate) {
        const end = new Date(query.endDate);
        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }

    if (query.search) {
      const searchRegex = new RegExp(query.search, 'i');
      filter.$or = [{ userName: searchRegex }, { description: searchRegex }];
    }

    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const aggregateFilter: any = {
      ...filter,
      createdBy: new mongoose.Types.ObjectId(userId),
    };
    if (query.organization) {
      aggregateFilter.organization = new mongoose.Types.ObjectId(
        query.organization
      );
    }
    if (query.office) {
      aggregateFilter.office = new mongoose.Types.ObjectId(query.office);
    }

    const [bills, summaryAgg] = await Promise.all([
      Bill.find(filter)
        .sort({ date: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('office', 'name')
        .populate('organization', 'name'),
      Bill.aggregate([
        { $match: aggregateFilter },
        {
          $group: {
            _id: null,
            totalBills: { $sum: 1 },
            totalBillAmountPaisa: { $sum: '$amountPaisa' },
            totalPaidAmountPaisa: { $sum: { $ifNull: ['$paidAmountPaisa', 0] } },
          },
        },
      ]),
    ]);

    const agg = summaryAgg[0] || {
      totalBills: 0,
      totalBillAmountPaisa: 0,
      totalPaidAmountPaisa: 0,
    };

    const entries = bills.map((bill) => {
      const paidAmountPaisa = bill.paidAmountPaisa ?? 0;
      const duePaisa = bill.amountPaisa - paidAmountPaisa;

      return {
        ...bill.toObject(),
        paidAmountPaisa,
        paidDate: bill.paidDate ?? null,
        isArchived: Boolean(bill.isArchived),
        archivedAt: bill.archivedAt ?? null,
        duePaisa,
      };
    });

    const totalBillAmountPaisa = agg.totalBillAmountPaisa;
    const totalPaidAmountPaisa = agg.totalPaidAmountPaisa;
    const totalDueAmountPaisa = totalBillAmountPaisa - totalPaidAmountPaisa;

    return {
      organization,
      summary: {
        totalBills: agg.totalBills,
        totalBillAmountPaisa,
        totalBillAmountBDT: paisaToBdt(totalBillAmountPaisa),
        totalPaidAmountPaisa,
        totalPaidAmountBDT: paisaToBdt(totalPaidAmountPaisa),
        totalDueAmountPaisa,
        totalDueAmountBDT: paisaToBdt(totalDueAmountPaisa),
      },
      entries,
      meta: {
        page,
        limit,
        total: agg.totalBills,
        totalPages: Math.ceil(agg.totalBills / limit) || 1,
      },
    };
  }

  public static async deleteBill(
    userId: string,
    billId: string
  ): Promise<void> {
    const result = await Bill.findOneAndDelete({
      _id: billId,
      createdBy: userId,
    });

    if (!result) {
      throw new ApiError(404, 'Bill not found');
    }
  }

  public static async getBillStats(userId: string) {
    const userObjectId = new mongoose.Types.ObjectId(userId);

    const stats = await Bill.aggregate([
      { $match: { createdBy: userObjectId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmountPaisa: { $sum: '$amountPaisa' },
        },
      },
    ]);

    let totalBills = 0;
    let totalAmountPaisa = 0;
    let paidAmountPaisa = 0;
    let unpaidAmountPaisa = 0;

    const statusBreakdown: Record<string, { count: number; amountPaisa: number; amountBDT: number }> = {
      'Note Not Given': { count: 0, amountPaisa: 0, amountBDT: 0 },
      'Note Initiate': { count: 0, amountPaisa: 0, amountBDT: 0 },
      'Bill Submit To Accounts': { count: 0, amountPaisa: 0, amountBDT: 0 },
      'Bill Paid': { count: 0, amountPaisa: 0, amountBDT: 0 },
    };

    for (const item of stats) {
      totalBills += item.count;
      totalAmountPaisa += item.totalAmountPaisa;

      if (item._id === 'Bill Paid') {
        paidAmountPaisa += item.totalAmountPaisa;
      } else {
        unpaidAmountPaisa += item.totalAmountPaisa;
      }

      if (statusBreakdown[item._id]) {
        statusBreakdown[item._id] = {
          count: item.count,
          amountPaisa: item.totalAmountPaisa,
          amountBDT: paisaToBdt(item.totalAmountPaisa),
        };
      }
    }

    return {
      totalBills,
      totalAmountPaisa,
      totalAmountBDT: paisaToBdt(totalAmountPaisa),
      paidAmountPaisa,
      paidAmountBDT: paisaToBdt(paidAmountPaisa),
      unpaidAmountPaisa,
      unpaidAmountBDT: paisaToBdt(unpaidAmountPaisa),
      statusBreakdown,
    };
  }
}

