import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  slNo: number;
  productId?: string;
  name: string;
  group?: string;
  caseContents?: string;
  particularRate?: number;
  billRate?: number;
  per?: string;
  rateUm?: string;
  code?: string;
  category?: string;
  rate?: number;
  pktUnit?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema: Schema = new Schema(
  {
    slNo: { type: Number, required: true },
    productId: { type: String, trim: true, default: '' },
    name: { type: String, required: true, trim: true },
    group: { type: String, trim: true, default: 'NA' },
    caseContents: { type: String, trim: true, default: '' },
    particularRate: { type: Number, default: 0 },
    billRate: { type: Number, default: 0 },
    per: { type: String, trim: true, default: '' },
    rateUm: { type: String, trim: true, default: 'BOX' },
    code: { type: String, trim: true, default: '' },
    category: { type: String, trim: true, default: '' },
    rate: { type: Number, default: 0 },
    pktUnit: { type: String, trim: true, default: '1' },
  },
  { timestamps: true }
);

export const Product = mongoose.model<IProduct>('Product', ProductSchema);
