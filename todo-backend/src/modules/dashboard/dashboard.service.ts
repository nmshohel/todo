import mongoose from 'mongoose';
import { Todo } from '../todo/todo.model.js';
import { Bill } from '../bill/bill.model.js';
import { BillService, paisaToBdt } from '../bill/bill.service.js';

export class DashboardService {
  public static async getSummary(userId: string) {
    const userObjectId = new mongoose.Types.ObjectId(userId);

    // 1. Fetch Todo statistics
    const [todoStats, recentTodos] = await Promise.all([
      Todo.aggregate([
        { $match: { createdBy: userObjectId } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]),
      Todo.find({ createdBy: userObjectId }).sort({ createdAt: -1 }).limit(5),
    ]);

    let totalTodos = 0;
    const todoStatusBreakdown: Record<string, number> = {
      Pending: 0,
      Ongoing: 0,
      Done: 0,
    };

    for (const item of todoStats) {
      totalTodos += item.count;
      if (todoStatusBreakdown[item._id] !== undefined) {
        todoStatusBreakdown[item._id] = item.count;
      }
    }

    // 2. Fetch Bill statistics & Recent Bills
    const [billStats, recentBills] = await Promise.all([
      BillService.getBillStats(userId),
      Bill.find({ createdBy: userObjectId, isArchived: { $ne: true } })
        .sort({ date: -1, createdAt: -1 })
        .limit(5)
        .populate('office', 'name')
        .populate('organization', 'name'),
    ]);

    return {
      todos: {
        total: totalTodos,
        pending: todoStatusBreakdown.Pending,
        ongoing: todoStatusBreakdown.Ongoing,
        done: todoStatusBreakdown.Done,
        statusBreakdown: todoStatusBreakdown,
        recent: recentTodos,
      },
      bills: {
        totalBills: billStats.totalBills,
        totalAmountPaisa: billStats.totalAmountPaisa,
        totalAmountBDT: billStats.totalAmountBDT,
        paidAmountPaisa: billStats.paidAmountPaisa,
        paidAmountBDT: billStats.paidAmountBDT,
        unpaidAmountPaisa: billStats.unpaidAmountPaisa,
        unpaidAmountBDT: billStats.unpaidAmountBDT,
        statusBreakdown: billStats.statusBreakdown,
        recent: recentBills,
      },
    };
  }
}

