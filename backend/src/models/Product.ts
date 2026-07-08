import { Schema, model } from 'mongoose';

const ProductSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    description: { type: String },
    images: [{ type: String }],
    price: { type: String, default: '' },
    stock: { type: String, default: 'In Stock' },
    featured: { type: Boolean, default: false },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

export default model('Product', ProductSchema);
