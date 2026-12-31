import mongoose, { Schema, Document } from 'mongoose';

export interface IPerformaProductItem {
  productId?: mongoose.Types.ObjectId | string;
  productSnapshot: {
    productCode?: string;
    productName: string;
    companyName?: string;
    category?: string;
  };
  requiredCases: number;
  usedCases: number;
  remainingCases: number;
  caseOut: number;
  rate: number;
  pktPerUnit: number;
  per?: number;
  uom?: string;
  quantity?: number;
  perUnit?: number;
  totalQuantity?: number;
  allocatedAmount: number;
  usedAmount: number;
  remainingAmount: number;
}

export type PerformaStatus = 'ACTIVE' | 'PARTIALLY_USED' | 'COMPLETED' | 'CANCELLED';

export interface IPerforma extends Document {
  performaNumber: string;
  customerId: mongoose.Types.ObjectId | string;
  companyName?: string;
  customerSnapshot: {
    name: string;
    phone: string;
    companyName: string;
    address: string;
    gst?: string;
  };
  advanceAmount: number;
  additionalCredits?: number;
  totalAdvanceReceived?: number;
  advanceUsedAmount: number;
  remainingAdvanceAmount: number;
  products: IPerformaProductItem[];
  totalRequiredCases: number;
  totalUsedCases: number;
  totalRemainingCases: number;
  subtotal?: number;
  discount?: string | number;
  discountAmount?: number;
  packing?: string | number;
  packingAmount?: number;
  commission?: string | number;
  commissionAmount?: number;
  taxableAmount?: number;
  salesType?: 'State Sales' | 'Central Sales';
  taxType?: string;
  cgstPercent?: number;
  cgstAmount?: number;
  sgstPercent?: number;
  sgstAmount?: number;
  igstPercent?: number;
  igstAmount?: number;
  tax?: string | number;
  taxAmount?: number;
  customerState?: string;
  orderNo?: string;
  agentName?: string;
  transport?: string;
  hsnCode?: string;
  cgstRate?: number;
  sgstRate?: number;
  igstRate?: number;
  lessAdvance?: number;
  copies?: number;
  totalAllocatedAmount: number;
  totalUsedAmount: number;
  totalRemainingAmount: number;
  status: PerformaStatus;
  date: string;
  notes?: string;
  createdBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PerformaProductItemSchema: Schema = new Schema({
  productId: { type: Schema.Types.ObjectId, ref: 'Product' },
  productSnapshot: {
    productCode: { type: String, trim: true, default: '' },
    productName: { type: String, required: true, trim: true },
    companyName: { type: String, trim: true, default: '' },
    category: { type: String, trim: true, default: '' },
  },
  requiredCases: { type: Number, required: true, min: 0, default: 0, set: (v: number) => Math.max(0, Number(v) || 0) },
  usedCases: { type: Number, required: true, min: 0, default: 0, set: (v: number) => Math.max(0, Number(v) || 0) },
  remainingCases: { type: Number, required: true, min: 0, default: 0, set: (v: number) => Math.max(0, Number(v) || 0) },
  caseOut: { type: Number, required: true, min: 0, default: 0, set: (v: number) => Math.max(0, Number(v) || 0) },
  rate: { type: Number, required: true, min: 0, default: 0, set: (v: number) => Math.max(0, Number(v) || 0) },
  pktPerUnit: { type: Number, required: true, min: 0, default: 1 },
  per: { type: Number, min: 0.01, default: 1 },
  uom: { type: String, trim: true, uppercase: true, default: 'BOX' },
  quantity: { type: Number, min: 0, default: 0 },
  perUnit: { type: Number, min: 0.01, default: 1 },
  totalQuantity: { type: Number, min: 0, default: 0 },
  allocatedAmount: { type: Number, required: true, min: 0, default: 0, set: (v: number) => Math.max(0, Number(v) || 0) },
  usedAmount: { type: Number, required: true, min: 0, default: 0, set: (v: number) => Math.max(0, Number(v) || 0) },
  remainingAmount: { type: Number, required: true, min: 0, default: 0, set: (v: number) => Math.max(0, Number(v) || 0) },
});

const PerformaSchema: Schema = new Schema(
  {
    performaNumber: { type: String, required: true, unique: true, trim: true, uppercase: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
    companyName: { type: String, trim: true, default: '' },
    customerSnapshot: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, trim: true, default: '' },
      companyName: { type: String, trim: true, default: '' },
      address: { type: String, trim: true, default: '' },
      gst: { type: String, trim: true, default: '' },
    },
    advanceAmount: { type: Number, required: true, min: 0, default: 0, set: (v: number) => Math.max(0, Number(v) || 0) },
    additionalCredits: { type: Number, default: 0, min: 0, set: (v: number) => Math.max(0, Number(v) || 0) },
    totalAdvanceReceived: { type: Number, default: 0, min: 0, set: (v: number) => Math.max(0, Number(v) || 0) },
    advanceUsedAmount: { type: Number, required: true, min: 0, default: 0, set: (v: number) => Math.max(0, Number(v) || 0) },
    remainingAdvanceAmount: { type: Number, required: true, min: 0, default: 0, set: (v: number) => Math.max(0, Number(v) || 0) },
    products: [PerformaProductItemSchema],
    totalRequiredCases: { type: Number, required: true, min: 0, default: 0, set: (v: number) => Math.max(0, Number(v) || 0) },
    totalUsedCases: { type: Number, required: true, min: 0, default: 0, set: (v: number) => Math.max(0, Number(v) || 0) },
    totalRemainingCases: { type: Number, required: true, min: 0, default: 0, set: (v: number) => Math.max(0, Number(v) || 0) },
    subtotal: { type: Number, default: 0 },
    discount: { type: String, trim: true, default: '0' },
    discountAmount: { type: Number, default: 0 },
    packing: { type: String, trim: true, default: '0' },
    packingAmount: { type: Number, default: 0 },
    commission: { type: String, trim: true, default: '0' },
    commissionAmount: { type: Number, default: 0 },
    taxableAmount: { type: Number, default: 0 },
    salesType: { type: String, enum: ['State Sales', 'Central Sales'], default: 'State Sales' },
    taxType: { type: String, trim: true, default: '18% GST' },
    cgstPercent: { type: Number, default: 0 },
    cgstAmount: { type: Number, default: 0 },
    sgstPercent: { type: Number, default: 0 },
    sgstAmount: { type: Number, default: 0 },
    igstPercent: { type: Number, default: 0 },
    igstAmount: { type: Number, default: 0 },
    tax: { type: String, trim: true, default: '0' },
    taxAmount: { type: Number, default: 0 },
    customerState: { type: String, trim: true, default: '' },
    orderNo: { type: String, trim: true, default: '0' },
    agentName: { type: String, trim: true, default: '' },
    transport: { type: String, trim: true, default: '' },
    hsnCode: { type: String, trim: true, default: '3604' },
    cgstRate: { type: Number, default: 0 },
    sgstRate: { type: Number, default: 0 },
    igstRate: { type: Number, default: 0 },
    lessAdvance: { type: Number, default: 0 },
    copies: { type: Number, default: 1 },
    totalAllocatedAmount: { type: Number, required: true, min: 0, default: 0, set: (v: number) => Math.max(0, Number(v) || 0) },
    totalUsedAmount: { type: Number, required: true, min: 0, default: 0, set: (v: number) => Math.max(0, Number(v) || 0) },
    totalRemainingAmount: { type: Number, required: true, min: 0, default: 0, set: (v: number) => Math.max(0, Number(v) || 0) },
    status: {
      type: String,
      enum: ['ACTIVE', 'PARTIALLY_USED', 'COMPLETED', 'CANCELLED'],
      default: 'ACTIVE',
      index: true,
    },
    date: { type: String, required: true },
    notes: { type: String, trim: true, default: '' },
    createdBy: { type: String, trim: true, default: 'Admin' },
  },
  { timestamps: true }
);

PerformaSchema.index({ customerId: 1, status: 1, date: 1 });
PerformaSchema.index({ 'customerSnapshot.name': 1 });
PerformaSchema.index({ createdAt: -1 });

export const Performa = mongoose.model<IPerforma>('Performa', PerformaSchema);
