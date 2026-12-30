import mongoose, { Schema, Document } from 'mongoose';

export interface IParticularProductItem {
  particular: string;
  quantity: string;
  rate: string;
  pktUnit: string;
  amount: string;
}

export interface IParticular extends Document {
  customerName: string;
  caseCount: string;
  companyName?: string;
  discount: string;
  transport: string;
  packing: string;
  billNo: string;
  tax: string;
  amount: string;
  total: string;
  date: string;
  pdfData?: string;
  pdfName?: string;
  pdfPublicId?: string;
  preparedBy?: string;
  salesType?: string;
  hsnCode?: string;
  lrNo?: string;
  vehicleNo?: string;
  ewayBill?: string;
  copies?: number;
  distance?: string;
  agentName?: string;
  taxType?: string;
  products: IParticularProductItem[];
  createdAt: Date;
  updatedAt: Date;
}

const ParticularProductItemSchema: Schema = new Schema({
  particular: { type: String, required: true },
  quantity: { type: String, default: '' },
  rate: { type: String, default: '' },
  pktUnit: { type: String, default: '' },
  amount: { type: String, default: '' },
});

const ParticularSchema: Schema = new Schema(
  {
    customerName: { type: String, required: true, trim: true },
    caseCount: { type: String, default: '0' },
    companyName: { type: String, default: '', trim: true },
    discount: { type: String, default: '' },
    transport: { type: String, default: '' },
    packing: { type: String, default: '' },
    billNo: { type: String, required: true, trim: true },
    tax: { type: String, default: '' },
    amount: { type: String, default: '0.00' },
    total: { type: String, default: '0.00' },
    date: { type: String, required: true },
    pdfData: { type: String, default: '' },
    pdfName: { type: String, default: '' },
    pdfPublicId: { type: String, default: '' },
    preparedBy: { type: String, default: '', trim: true },
    salesType: { type: String, default: '', trim: true },
    hsnCode: { type: String, default: '', trim: true },
    lrNo: { type: String, default: '', trim: true },
    vehicleNo: { type: String, default: '', trim: true },
    ewayBill: { type: String, default: '', trim: true },
    copies: { type: Number, default: 1 },
    distance: { type: String, default: '', trim: true },
    agentName: { type: String, default: '', trim: true },
    taxType: { type: String, default: '', trim: true },
    products: [ParticularProductItemSchema],
  },
  { timestamps: true }
);

export const Particular = mongoose.model<IParticular>('Particular', ParticularSchema);
