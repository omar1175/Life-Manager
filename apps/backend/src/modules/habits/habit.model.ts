import mongoose, { Document, Schema } from 'mongoose';

export interface IHabit extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  category: string;
  frequency: 'daily' | 'weekly' | 'custom';
  targetPerWeek?: number;
  reminderTime?: string;
  currentStreak: number;
  longestStreak: number;
  archived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const habitSchema = new Schema<IHabit>(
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
        'health',
        'learning',
        'career',
        'finance',
        'religion',
        'relationships',
        'mindfulness',
        'productivity',
        'personal',
      ],
    },
    frequency: {
      type: String,
      required: true,
      enum: ['daily', 'weekly', 'custom'],
    },
    targetPerWeek: {
      type: Number,
      min: 1,
      max: 7,
    },
    reminderTime: {
      type: String,
      trim: true,
    },
    currentStreak: {
      type: Number,
      default: 0,
    },
    longestStreak: {
      type: Number,
      default: 0,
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
        return ret;
      },
    },
  }
);

habitSchema.index({ userId: 1, archived: 1 });
habitSchema.index({ userId: 1, category: 1 });
habitSchema.index({ userId: 1, title: 'text' });

export const Habit = mongoose.model<IHabit>('Habit', habitSchema);
