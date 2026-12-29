import mongoose, { Schema, Document } from 'mongoose';

/* -------------------- TAX MASTER -------------------- */
export interface ITaxMaster extends Document {
  gstTaxRate: string;
  cgst: string;
  cgstAccount: string;
  sgst: string;
  sgstAccount: string;
  igst: string;
  igstAccount: string;
  taxDetails: string;
  localSales: string;
  interStateSales: string;
}

const TaxMasterSchema = new Schema(
  {
    gstTaxRate: { type: String, required: true, trim: true },
    cgst: { type: String, default: '0', trim: true },
    cgstAccount: { type: String, default: '', trim: true },
    sgst: { type: String, default: '0', trim: true },
    sgstAccount: { type: String, default: '', trim: true },
    igst: { type: String, default: '0', trim: true },
    igstAccount: { type: String, default: '', trim: true },
    taxDetails: { type: String, default: '', trim: true },
    localSales: { type: String, default: '', trim: true },
    interStateSales: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

export const TaxMaster = mongoose.model<ITaxMaster>('TaxMaster', TaxMasterSchema);

/* -------------------- SETUP DETAILS -------------------- */
export interface ISetupDetail extends Document {
  financialYear: string;
  invoicePrefix: string;
  performaPrefix: string;
  defaultState: string;
  defaultStateCode: string;
  enableEInvoice: boolean;
  enableEWayBill: boolean;
  roundOffInvoice: boolean;
  businessTitle: string;
  defaultFinancialYear: string;
  defaultRateType: string;
  invoicePaperSize: string;
  currencySymbol: string;
  defaultGstRate: string;
  autoPrintAfterSave: boolean;
  showGstinOnBill: boolean;
}

const SetupDetailSchema = new Schema(
  {
    financialYear: { type: String, default: '2026-2027', trim: true },
    invoicePrefix: { type: String, default: 'DT/26-27/', trim: true },
    performaPrefix: { type: String, default: 'PI/26-27/', trim: true },
    defaultState: { type: String, default: 'Tamil Nadu', trim: true },
    defaultStateCode: { type: String, default: '33', trim: true },
    enableEInvoice: { type: Boolean, default: false },
    enableEWayBill: { type: Boolean, default: true },
    roundOffInvoice: { type: Boolean, default: true },
    businessTitle: { type: String, default: 'Bala Harish Trade', trim: true },
    defaultFinancialYear: { type: String, default: '2026-2027', trim: true },
    defaultRateType: { type: String, default: 'Particular Rate', trim: true },
    invoicePaperSize: { type: String, default: 'A4', trim: true },
    currencySymbol: { type: String, default: '₹', trim: true },
    defaultGstRate: { type: String, default: '18', trim: true },
    autoPrintAfterSave: { type: Boolean, default: false },
    showGstinOnBill: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const SetupDetail = mongoose.model<ISetupDetail>('SetupDetail', SetupDetailSchema);

/* -------------------- LEDGER MASTER -------------------- */
export interface ILedger extends Document {
  accountName: string;
  groupHead: string;
  openingBalance: string;
  balanceType: 'Debit' | 'Credit';
  profitPercent: string;
  gstPercent: string;
  streetUnit: string;
  addr1Factory: string;
  addlAddr2: string;
  place: string;
  pinCode: string;
  gstinNo: string;
  aadharNo: string;
  panNo: string;
  contactPerson: string;
  explo: string;
  transport: string;
  mobileNo: string;
  phoneNo: string;
  emailId: string;
  stateName: string;
  discountPercent: string;
  agentName: string;
  priceList: string;
}

const LedgerSchema = new Schema(
  {
    accountName: { type: String, required: true, trim: true },
    groupHead: { type: String, default: 'Sundry Debtors', trim: true },
    openingBalance: { type: String, default: '0', trim: true },
    balanceType: { type: String, enum: ['Debit', 'Credit'], default: 'Debit' },
    profitPercent: { type: String, default: '0', trim: true },
    gstPercent: { type: String, default: '0', trim: true },
    streetUnit: { type: String, default: '', trim: true },
    addr1Factory: { type: String, default: '', trim: true },
    addlAddr2: { type: String, default: '', trim: true },
    place: { type: String, default: '', trim: true },
    pinCode: { type: String, default: '', trim: true },
    gstinNo: { type: String, default: '', trim: true },
    aadharNo: { type: String, default: '', trim: true },
    panNo: { type: String, default: '', trim: true },
    contactPerson: { type: String, default: '', trim: true },
    explo: { type: String, default: '', trim: true },
    transport: { type: String, default: '', trim: true },
    mobileNo: { type: String, default: '', trim: true },
    phoneNo: { type: String, default: '', trim: true },
    emailId: { type: String, default: '', trim: true },
    stateName: { type: String, default: 'Tamil Nadu - 33', trim: true },
    discountPercent: { type: String, default: '0', trim: true },
    agentName: { type: String, default: '', trim: true },
    priceList: { type: String, default: '0', trim: true },
  },
  { timestamps: true }
);

export const Ledger = mongoose.model<ILedger>('Ledger', LedgerSchema);

/* -------------------- TRANSPORT MASTER -------------------- */
export interface ITransport extends Document {
  transportId: string;
  transport: string;
  gstin: string;
}

const TransportSchema = new Schema(
  {
    transportId: { type: String, required: true, trim: true },
    transport: { type: String, required: true, trim: true },
    gstin: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

export const Transport = mongoose.model<ITransport>('Transport', TransportSchema);

/* -------------------- AGENT MASTER -------------------- */
export interface IAgent extends Document {
  agentName: string;
  agentCode: string;
  commissionPercent: string;
  phone: string;
  region: string;
}

const AgentSchema = new Schema(
  {
    agentName: { type: String, required: true, trim: true },
    agentCode: { type: String, default: '', trim: true },
    commissionPercent: { type: String, default: '0', trim: true },
    phone: { type: String, default: '', trim: true },
    region: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

export const Agent = mongoose.model<IAgent>('Agent', AgentSchema);

/* -------------------- DAYBOOK ENTRY -------------------- */
export interface IDaybookEntry extends Document {
  date: string;
  billNumber: string;
  accountName: string;
  details: string;
  debitAmount: string;
  creditAmount: string;
}

const DaybookEntrySchema = new Schema(
  {
    date: { type: String, required: true, trim: true },
    billNumber: { type: String, default: '', trim: true },
    accountName: { type: String, required: true, trim: true },
    details: { type: String, default: '', trim: true },
    debitAmount: { type: String, default: '0', trim: true },
    creditAmount: { type: String, default: '0', trim: true },
  },
  { timestamps: true }
);

export const DaybookEntry = mongoose.model<IDaybookEntry>('DaybookEntry', DaybookEntrySchema);

/* -------------------- SALE RETURN -------------------- */
export interface ISaleReturnItem {
  itemName: string;
  hsnSac: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
  gstPercent: number;
  gstAmount: number;
  amount: number;
}

export interface ISaleReturn extends Document {
  returnNo: string;
  date: string;
  customerName: string;
  customerAddress: string;
  customerState: string;
  customerGstin: string;
  placeOfSupply: string;
  invoiceNo: string;
  invoiceDate: string;
  items: ISaleReturnItem[];
  taxableAmount: number;
  totalTax: number;
  subTotal: number;
  total: number;
  paid: number;
  balance: number;
  notes: string;
}

const SaleReturnItemSchema = new Schema({
  itemName: { type: String, required: true, trim: true },
  hsnSac: { type: String, default: '3604', trim: true },
  quantity: { type: Number, default: 0 },
  unit: { type: String, default: 'Ctn', trim: true },
  pricePerUnit: { type: Number, default: 0 },
  gstPercent: { type: Number, default: 18 },
  gstAmount: { type: Number, default: 0 },
  amount: { type: Number, default: 0 },
});

const SaleReturnSchema = new Schema(
  {
    returnNo: { type: String, required: true, trim: true },
    date: { type: String, required: true, trim: true },
    customerName: { type: String, required: true, trim: true },
    customerAddress: { type: String, default: '', trim: true },
    customerState: { type: String, default: '', trim: true },
    customerGstin: { type: String, default: '', trim: true },
    placeOfSupply: { type: String, default: '', trim: true },
    invoiceNo: { type: String, default: '', trim: true },
    invoiceDate: { type: String, default: '', trim: true },
    items: [SaleReturnItemSchema],
    taxableAmount: { type: Number, default: 0 },
    totalTax: { type: Number, default: 0 },
    subTotal: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    paid: { type: Number, default: 0 },
    balance: { type: Number, default: 0 },
    notes: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

export const SaleReturn = mongoose.model<ISaleReturn>('SaleReturn', SaleReturnSchema);
