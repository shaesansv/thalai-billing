import mongoose, { Schema, Document } from 'mongoose';

export interface ICustomer extends Document {
  idCode?: string;
  name: string;
  avatarLetter?: string;
  avatarBg?: string;
  avatarColor?: string;
  address: string;
  mobile: string;
  gst: string;
  phone?: string;
  email?: string;
  panNo?: string;
  aadharNo?: string;
  explo?: string;
  contactPerson?: string;
  street?: string;
  addr1?: string;
  addlAddr2?: string;
  place?: string;
  pinCode?: string;
  stateName?: string;
  transport?: string;
  agentName?: string;
  discountPercent?: string;
  priceList?: string;
  openingBalance?: number;
  balanceType?: 'Debit' | 'Credit';
  accountYear?: string;
  dateFrom?: string;
  dateTo?: string;
  signature?: string;
  bankName?: string;
  bankAccountNo?: string;
  ifsc?: string;
  license1?: string;
  license2?: string;
  factory?: string;
  shortName?: string;
  web?: string;
  companyType?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CustomerSchema: Schema = new Schema(
  {
    idCode: { type: String, trim: true },
    name: { type: String, required: true, trim: true },
    avatarLetter: { type: String, trim: true },
    avatarBg: { type: String, default: '#DCFCE7' },
    avatarColor: { type: String, default: '#15803D' },
    address: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    gst: { type: String, required: true, trim: true },
    phone: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, default: '' },
    panNo: { type: String, trim: true, default: '' },
    aadharNo: { type: String, trim: true, default: '' },
    explo: { type: String, trim: true, default: '' },
    contactPerson: { type: String, trim: true, default: '' },
    street: { type: String, trim: true, default: '' },
    addr1: { type: String, trim: true, default: '' },
    addlAddr2: { type: String, trim: true, default: '' },
    place: { type: String, trim: true, default: '' },
    pinCode: { type: String, trim: true, default: '' },
    stateName: { type: String, trim: true, default: 'Tamil Nadu - 33' },
    transport: { type: String, trim: true, default: '' },
    agentName: { type: String, trim: true, default: '' },
    discountPercent: { type: String, trim: true, default: '0' },
    priceList: { type: String, trim: true, default: '0' },
    openingBalance: { type: Number, default: 0 },
    balanceType: { type: String, enum: ['Debit', 'Credit'], default: 'Debit' },
    accountYear: { type: String, trim: true, default: '' },
    dateFrom: { type: String, default: '' },
    dateTo: { type: String, default: '' },
    signature: { type: String, trim: true, default: '' },
    bankName: { type: String, trim: true, default: '' },
    bankAccountNo: { type: String, trim: true, default: '' },
    ifsc: { type: String, trim: true, default: '' },
    license1: { type: String, trim: true, default: '' },
    license2: { type: String, trim: true, default: '' },
    factory: { type: String, trim: true, default: '' },
    shortName: { type: String, trim: true, default: '' },
    web: { type: String, trim: true, default: '' },
    companyType: { type: String, trim: true, default: 'REGULAR' },
  },
  { timestamps: true }
);

export const Customer = mongoose.model<ICustomer>('Customer', CustomerSchema);
