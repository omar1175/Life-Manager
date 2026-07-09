import mongoose, { Document, Schema } from 'mongoose';

export interface IGoal extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  status: 'planned' | 'active' | 'completed' | 'paused' | 'cancelled';
  targetDate?: Date;
  progress: number;
  archived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const goalSchema = new Schema<IGoal>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'career',
        'learning',
        'health',
        'finance',
        'relationships',
        'spirituality',
        'productivity',
        'personal',
      ],
    },
    priority: {
      type: String,
      required: true,
      enum: ['low', 'medium', 'high'],
    },
    status: {
      type: String,
      required: true,
      enum: ['planned', 'active', 'completed', 'paused', 'cancelled'],
      default: 'planned',
    },
    targetDate: {
      type: Date,
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    archived: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc: unknown, ret: Record<string, unknown>) {
        ret.id = ret._id as string;
        delete ret._id;
        delete ret.__v;
        if (ret.targetDate) {
          ret.targetDate = (ret.targetDate as Date).toISOString().split('T')[0];
        }
        return ret;
      },
    },
  }
);

goalSchema.index({ userId: 1, status: 1 });
goalSchema.index({ userId: 1, category: 1 });
goalSchema.index({ userId: 1, archived: 1 });
goalSchema.index({ userId: 1, title: 'text' });

export const Goal = mongoose.model<IGoal>('Goal', goalSchema);
