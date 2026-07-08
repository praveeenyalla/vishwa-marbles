import { Schema, model } from 'mongoose';

const MediaSchema = new Schema(
  {
    url: { type: String, required: true },
    filename: { type: String, required: true },
    fileType: { type: String, required: true }, // 'image' | 'video' | 'pdf' | '3d'
    folder: { type: String, default: '/' },     // Folder layout support
    size: { type: Number },
  },
  { timestamps: true }
);

export default model('Media', MediaSchema);
