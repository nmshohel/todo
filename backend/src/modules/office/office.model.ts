import { Schema, model, Document, Types } from 'mongoose';

export interface IOffice extends Document {
  name: string;
  normalizedName: string;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const officeSchema = new Schema<IOffice>(
  {
    name: {
      type: String,
      required: [true, 'Office name is required'],
      trim: true,
    },
    normalizedName: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner user reference is required'],
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index per user
officeSchema.index({ createdBy: 1, normalizedName: 1 }, { unique: true });

// Pre-validate hook to ensure normalizedName is always lowercase & trimmed
officeSchema.pre('validate', function () {
  if (this.name) {
    this.normalizedName = this.name.trim().toLowerCase();
  }
});

export const Office = model<IOffice>('Office', officeSchema);
