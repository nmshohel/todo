import { Schema, model, Types } from 'mongoose';

interface IBillCounter {
  _id: string;
  seq: number;
}

const billCounterSchema = new Schema<IBillCounter>({
  _id: { type: String, required: true },
  seq: { type: Number, required: true, default: 0 },
});

export const BillCounter = model<IBillCounter>('BillCounter', billCounterSchema);

/**
 * Atomically returns the next serial bill number (starting at 1) for a user.
 * Each user has an independent sequence.
 */
export const getNextBillNumber = async (
  userId: string | Types.ObjectId
): Promise<number> => {
  const counter = await BillCounter.findOneAndUpdate(
    { _id: `bill:${String(userId)}` },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return counter!.seq;
};
