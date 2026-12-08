import mongoose from 'mongoose';
import { ENV } from '../config/env.js';
import { Bill } from '../modules/bill/bill.model.js';
import { BillCounter } from '../modules/bill/bill-counter.model.js';

/**
 * One-off, idempotent migration: assigns serial bill numbers (1..n, oldest first)
 * per user to bills that do not have one yet, and syncs the counters.
 */
const run = async () => {
  await mongoose.connect(ENV.MONGODB_URI);
  const userIds = await Bill.distinct('createdBy');

  for (const userId of userIds) {
    const last = await Bill.findOne({ createdBy: userId, billNumber: { $exists: true } })
      .sort({ billNumber: -1 })
      .select('billNumber');
    let next = (last?.billNumber ?? 0) + 1;

    const pending = await Bill.find({ createdBy: userId, billNumber: { $exists: false } })
      .sort({ createdAt: 1, _id: 1 })
      .select('_id');

    for (const b of pending) {
      await Bill.updateOne({ _id: b._id }, { $set: { billNumber: next++ } });
    }

    await BillCounter.updateOne(
      { _id: `bill:${String(userId)}` },
      { $max: { seq: next - 1 } },
      { upsert: true }
    );
    console.log(`user ${userId}: numbered ${pending.length} bills, counter=${next - 1}`);
  }

  await Bill.syncIndexes();
  await mongoose.disconnect();
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
