import mongoose, { Schema, Document } from 'mongoose';

export interface ICompany extends Document {
  slNo?: string;
  name: string;
  avatarLetter?: string;
  avatarBg?: string;
  avatarColor?: string;
  address: string;
  customerName?: string;
  street?: string;
  additionalAddress?: string;
  place?: string;
  gstin: string;
  accountYear?: string;
  dateFrom?: string;
  dateTo?: string;
  mobileNo?: string;
  signature?: string;
  panNo?: string;
  phoneNos?: string;
  companyPicture?: string;
  emailId?: string;
  web?: string;
  companyType?: string;
  bankName?: string;
  bankAccountNo?: string;
  ifsc?: string;
  license1?: string;
  license2?: string;
  factory?: string;
  shortName?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CompanySchema: Schema = new Schema(
  {
    slNo: { type: String, trim: true },
    name: { type: String, required: true, trim: true },
    avatarLetter: { type: String, trim: true },
    avatarBg: { type: String, default: '#DCFCE7' },
    avatarColor: { type: String, default: '#15803D' },
    address: { type: String, required: true, trim: true },
    customerName: { type: String, trim: true, default: '' },
    street: { type: String, trim: true, default: '' },
    additionalAddress: { type: String, trim: true, default: '' },
    place: { type: String, trim: true, default: '' },
    gstin: { type: String, required: true, trim: true },
    accountYear: { type: String, trim: true, default: '' },
    dateFrom: { type: String, trim: true, default: '' },
    dateTo: { type: String, trim: true, default: '' },
    mobileNo: { type: String, trim: true, default: '' },
    signature: { type: String, default: '' },
    panNo: { type: String, trim: true, default: '' },
    phoneNos: { type: String, trim: true, default: '' },
    companyPicture: { type: String, default: '' },
    emailId: { type: String, trim: true, default: '' },
    web: { type: String, trim: true, default: '' },
    companyType: { type: String, trim: true, default: '' },
    bankName: { type: String, trim: true, default: '' },
    bankAccountNo: { type: String, trim: true, default: '' },
    ifsc: { type: String, trim: true, default: '' },
    license1: { type: String, trim: true, default: '' },
    license2: { type: String, trim: true, default: '' },
    factory: { type: String, trim: true, default: '' },
    shortName: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

export const Company = mongoose.model<ICompany>('Company', CompanySchema);
