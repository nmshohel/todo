import mongoose from 'mongoose';
import { Office, IOffice } from './office.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { CreateOfficeInput, UpdateOfficeInput } from './office.validation.js';

export class OfficeService {
  public static async createOffice(
    userId: string,
    data: CreateOfficeInput
  ): Promise<IOffice> {
    const normalizedName = data.name.trim().toLowerCase();

    const existing = await Office.findOne({
      createdBy: userId,
      normalizedName,
    });

    if (existing) {
      throw new ApiError(409, 'An office with this name already exists');
    }

    const office = await Office.create({
      name: data.name.trim(),
      normalizedName,
      createdBy: userId,
    });

    return office;
  }

  public static async getOffices(userId: string): Promise<IOffice[]> {
    return Office.find({ createdBy: userId }).sort({ name: 1 });
  }

  public static async updateOffice(
    userId: string,
    officeId: string,
    data: UpdateOfficeInput
  ): Promise<IOffice> {
    const normalizedName = data.name.trim().toLowerCase();

    // Check if another office has the same normalized name for this user
    const duplicate = await Office.findOne({
      _id: { $ne: officeId },
      createdBy: userId,
      normalizedName,
    });

    if (duplicate) {
      throw new ApiError(409, 'An office with this name already exists');
    }

    const office = await Office.findOneAndUpdate(
      { _id: officeId, createdBy: userId },
      { $set: { name: data.name.trim(), normalizedName } },
      { returnDocument: 'after', runValidators: true }
    );

    if (!office) {
      throw new ApiError(404, 'Office not found');
    }

    return office;
  }

  public static async deleteOffice(
    userId: string,
    officeId: string
  ): Promise<void> {
    // Check if office exists
    const office = await Office.findOne({ _id: officeId, createdBy: userId });
    if (!office) {
      throw new ApiError(404, 'Office not found');
    }

    // Check if referenced by any bill
    const billCount = await mongoose.connection.collection('bills').countDocuments({
      createdBy: new mongoose.Types.ObjectId(userId),
      office: new mongoose.Types.ObjectId(officeId),
    });

    if (billCount > 0) {
      throw new ApiError(
        400,
        `Cannot delete office '${office.name}' because it is referenced by ${billCount} existing bill(s)`
      );
    }

    await Office.deleteOne({ _id: officeId, createdBy: userId });
  }
}

