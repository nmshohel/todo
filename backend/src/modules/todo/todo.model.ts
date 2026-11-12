import { Schema, model, Document, Types } from 'mongoose';

export type TodoStatus = 'Pending' | 'Ongoing' | 'Done';

export interface ITodo extends Document {
  title: string;
  description?: string;
  status: TodoStatus;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const todoSchema = new Schema<ITodo>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: ['Pending', 'Ongoing', 'Done'],
        message: '{VALUE} is not a valid todo status',
      },
      default: 'Pending',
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

// Compound index for user query performance
todoSchema.index({ createdBy: 1, createdAt: -1 });

export const Todo = model<ITodo>('Todo', todoSchema);

