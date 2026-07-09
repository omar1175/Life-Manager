import mongoose, { Document, Schema } from 'mongoose';

export interface ILifeArea {
  area:
    | 'career'
    | 'health'
    | 'learning'
    | 'finance'
    | 'relationships'
    | 'spirituality'
    | 'productivity';
  currentLevel: number;
  targetLevel: number;
}

export interface IPersonalValue {
  name: string;
  order: number;
}

export interface ILifeProfile extends Document {
  userId: mongoose.Types.ObjectId;
  identity: {
    preferredName: string;
    birthYear: number;
    country: string;
    timeZone: string;
    occupation: string;
  };
  dailyRoutine: {
    wakeUpTime: string;
    sleepTime: string;
    workHours: number;
    studyHours: number;
  };
  lifeAreas: ILifeArea[];
  personalValues: IPersonalValue[];
  strengths: string[];
  weaknesses: string[];
  currentChallenges: string[];
  motivationStyle: string;
  learningStyle: string;
  communicationStyle: string;
  createdAt: Date;
  updatedAt: Date;
}

function getDefaultLifeProfile(): Omit<
  ILifeProfile,
  keyof Document | 'userId' | 'createdAt' | 'updatedAt'
> {
  return {
    identity: { preferredName: '', birthYear: 0, country: '', timeZone: '', occupation: '' },
    dailyRoutine: { wakeUpTime: '', sleepTime: '', workHours: 0, studyHours: 0 },
    lifeAreas: [],
    personalValues: [],
    strengths: [],
    weaknesses: [],
    currentChallenges: [],
    motivationStyle: '',
    learningStyle: '',
    communicationStyle: '',
  };
}

const lifeAreaSchema = new Schema<ILifeArea>(
  {
    area: {
      type: String,
      enum: [
        'career',
        'health',
        'learning',
        'finance',
        'relationships',
        'spirituality',
        'productivity',
      ],
      required: true,
    },
    currentLevel: { type: Number, required: true, min: 1, max: 10 },
    targetLevel: { type: Number, required: true, min: 1, max: 10 },
  },
  { _id: false }
);

const personalValueSchema = new Schema<IPersonalValue>(
  {
    name: { type: String, required: true, trim: true },
    order: { type: Number, required: true },
  },
  { _id: false }
);

const lifeProfileSchema = new Schema<ILifeProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    identity: {
      preferredName: { type: String, default: '', trim: true },
      birthYear: { type: Number, default: 0 },
      country: { type: String, default: '', trim: true },
      timeZone: { type: String, default: '', trim: true },
      occupation: { type: String, default: '', trim: true },
    },
    dailyRoutine: {
      wakeUpTime: { type: String, default: '' },
      sleepTime: { type: String, default: '' },
      workHours: { type: Number, default: 0, min: 0, max: 24 },
      studyHours: { type: Number, default: 0, min: 0, max: 24 },
    },
    lifeAreas: { type: [lifeAreaSchema], default: [] },
    personalValues: { type: [personalValueSchema], default: [] },
    strengths: { type: [String], default: [] },
    weaknesses: { type: [String], default: [] },
    currentChallenges: { type: [String], default: [] },
    motivationStyle: { type: String, default: '' },
    learningStyle: { type: String, default: '' },
    communicationStyle: { type: String, default: '' },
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

export const LifeProfile = mongoose.model<ILifeProfile>('LifeProfile', lifeProfileSchema);
export { getDefaultLifeProfile };
