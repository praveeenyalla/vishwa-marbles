import { Schema, model } from 'mongoose';

const ImageLayoutSchema = new Schema({
  id: { type: String, required: true },
  url: { type: String, required: true },
  x: { type: Number, default: 0 },
  y: { type: Number, default: 0 },
  width: { type: Number, default: 150 },
  height: { type: Number, default: 150 },
  rotation: { type: Number, default: 0 },
  caption: { type: String, default: '' }
}, { _id: false });

const PageSideSchema = new Schema({
  images: [ImageLayoutSchema],
  materialName: { type: String, default: '' },
  description: { type: String, default: '' },
  price: { type: String, default: '' },
  stock: { type: String, default: '' },
  tags: [{ type: String }]
}, { _id: false });

const PageSchema = new Schema(
  {
    bookId: { type: Schema.Types.ObjectId, ref: 'Book', required: true },
    order: { type: Number, required: true },
    front: { type: PageSideSchema, default: () => ({}) },
    back: { type: PageSideSchema, default: () => ({}) }
  },
  { timestamps: true }
);

export default model('Page', PageSchema);
