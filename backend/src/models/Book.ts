import { Schema, model } from 'mongoose';

const BookSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String },
    coverImage: { type: String },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default model('Book', BookSchema);
