import mongoose from 'mongoose';
import { Organization, IOrganization } from './organization.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { CreateOrganizationInput, UpdateOrganizationInput } from './organization.validation.js';

export class OrganizationService {
  public static async createOrganization(
    userId: string,
    data: CreateOrganizationInput
  ): Promise<IOrganization> {
    const normalizedName = data.name.trim().toLowerCase();

    const existing = await Organization.findOne({
      createdBy: userId,
      normalizedName,
    });

    if (existing) {
      throw new ApiError(409, 'An organization with this name already exists');
    }

    const organization = await Organization.create({
      name: data.name.trim(),
      normalizedName,
      createdBy: userId,
    });

    return organization;
  }

  public static async getOrganizations(userId: string): Promise<IOrganization[]> {
    return Organization.find({ createdBy: userId }).sort({ name: 1 });
  }

  public static async updateOrganization(
    userId: string,
    organizationId: string,
    data: UpdateOrganizationInput
  ): Promise<IOrganization> {
    const normalizedName = data.name.trim().toLowerCase();

    const duplicate = await Organization.findOne({
      _id: { $ne: organizationId },
      createdBy: userId,
      normalizedName,
    });

    if (duplicate) {
      throw new ApiError(409, 'An organization with this name already exists');
    }

    const organization = await Organization.findOneAndUpdate(
      { _id: organizationId, createdBy: userId },
      { $set: { name: data.name.trim(), normalizedName } },
      { returnDocument: 'after', runValidators: true }
    );

    if (!organization) {
      throw new ApiError(404, 'Organization not found');
    }

    return organization;
  }

  public static async deleteOrganization(
    userId: string,
    organizationId: string
  ): Promise<void> {
    const organization = await Organization.findOne({
      _id: organizationId,
      createdBy: userId,
    });

    if (!organization) {
      throw new ApiError(404, 'Organization not found');
    }

    const billCount = await mongoose.connection.collection('bills').countDocuments({
      createdBy: new mongoose.Types.ObjectId(userId),
      organization: new mongoose.Types.ObjectId(organizationId),
    });

    if (billCount > 0) {
      throw new ApiError(
        400,
        `Cannot delete organization '${organization.name}' because it is referenced by ${billCount} existing bill(s)`
      );
    }

    await Organization.deleteOne({ _id: organizationId, createdBy: userId });
  }
}

