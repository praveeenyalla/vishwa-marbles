import { Schema, model } from 'mongoose';

const EnquirySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    projectType: { type: String, required: true },
    budget: { type: String, default: '' },
    message: { type: String, required: true },
    status: { type: String, default: 'pending', enum: ['pending', 'completed'] },
    replied: { type: Boolean, default: false },
    replyMessage: { type: String, default: '' },
  },
  { timestamps: true }
);

export default model('Enquiry', EnquirySchema);
