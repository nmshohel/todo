import { Schema, model, Document, Types } from 'mongoose';

export type BillStatus =
  | 'Note Not Given'
  | 'Note Initiate'
  | 'Note Approved'
  | 'Bill Submit To Accounts'
  | 'Bill Paid';

export interface IBill extends Document {
  billNumber: number;
  date: Date;
  office: Types.ObjectId;
  userName: string;
  description: string;
  amountPaisa: number;
  paidAmountPaisa: number;
  paidDate?: Date | null;
  organization: Types.ObjectId;
  status: BillStatus;
  isArchived: boolean;
  archivedAt?: Date | null;
  comments?: string;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const billSchema = new Schema<IBill>(
  {
    billNumber: {
      type: Number,
      min: 1,
    },
    date: {
      type: Date,
      required: [true, 'Bill date is required'],
    },
    office: {
      type: Schema.Types.ObjectId,
      ref: 'Office',
      required: [true, 'Office reference is required'],
    },
    userName: {
      type: String,
      required: [true, 'User name associated with bill is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    amountPaisa: {
      type: Number,
      required: [true, 'Amount in paisa is required'],
      min: [0, 'Amount must be non-negative'],
      validate: {
        validator: Number.isInteger,
        message: 'amountPaisa must be an integer',
      },
    },
    paidAmountPaisa: {
      type: Number,
      default: 0,
      min: [0, 'Paid amount must be non-negative'],
      validate: {
        validator: Number.isInteger,
        message: 'paidAmountPaisa must be an integer',
      },
    },
    paidDate: {
      type: Date,
      default: null,
    },
    organization: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: [true, 'Organization reference is required'],
    },
    status: {
      type: String,
      enum: {
        values: ['Note Not Given', 'Note Initiate', 'Note Approved', 'Bill Submit To Accounts', 'Bill Paid'],
        message: '{VALUE} is not a valid bill status',
      },
      default: 'Note Not Given',
    },
    isArchived: {
      type: Boolean,
      default: false,
      index: true,
    },
    archivedAt: {
      type: Date,
      default: null,
    },
    comments: {
      type: String,
      trim: true,
      default: '',
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner reference is required'],
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes specified in architecture.md
billSchema.index(
  { createdBy: 1, billNumber: 1 },
  { unique: true, partialFilterExpression: { billNumber: { $exists: true } } }
);
billSchema.index({ createdBy: 1, date: -1 });
billSchema.index({ createdBy: 1, status: 1, date: -1 });
billSchema.index({ createdBy: 1, office: 1, date: -1 });
billSchema.index({ createdBy: 1, isArchived: 1, date: -1 });
billSchema.index({ createdBy: 1, organization: 1, date: -1 });

export const Bill = model<IBill>('Bill', billSchema);

