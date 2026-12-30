import type { Request, Response, NextFunction } from 'express';
import type { Model } from 'mongoose';
import {
  TaxMaster,
  SetupDetail,
  Ledger,
  Transport,
  Agent,
  DaybookEntry,
  SaleReturn,
} from '../models/MasterData';

const DEFAULT_TAX_SLABS = [
  {
    gstTaxRate: '0',
    cgst: '0',
    cgstAccount: 'CGST 0%',
    sgst: '0',
    sgstAccount: 'SGST 0%',
    igst: '0',
    igstAccount: 'IGST 0%',
    taxDetails: '0% GST',
    localSales: 'Local Exempted Sales',
    interStateSales: 'Inter State Exempted Sales',
  },
  {
    gstTaxRate: '5',
    cgst: '2.5',
    cgstAccount: 'CGST 2.5%',
    sgst: '2.5',
    sgstAccount: 'SGST 2.5%',
    igst: '5',
    igstAccount: 'IGST 5%',
    taxDetails: '5% GST',
    localSales: 'Local GST 5% Sales',
    interStateSales: 'IGST 5% Inter State Sales',
  },
  {
    gstTaxRate: '12',
    cgst: '6',
    cgstAccount: 'CGST 6%',
    sgst: '6',
    sgstAccount: 'SGST 6%',
    igst: '12',
    igstAccount: 'IGST 12%',
    taxDetails: '12% GST',
    localSales: 'Local GST 12% Sales',
    interStateSales: 'IGST 12% Inter State Sales',
  },
  {
    gstTaxRate: '18',
    cgst: '9',
    cgstAccount: 'CGST 9%',
    sgst: '9',
    sgstAccount: 'SGST 9%',
    igst: '18',
    igstAccount: 'IGST 18%',
    taxDetails: '18% GST',
    localSales: 'Local GST 18% Sales',
    interStateSales: 'IGST 18% Inter State Sales',
  },
  {
    gstTaxRate: '28',
    cgst: '14',
    cgstAccount: 'CGST 14%',
    sgst: '14',
    sgstAccount: 'SGST 14%',
    igst: '28',
    igstAccount: 'IGST 28%',
    taxDetails: '28% GST',
    localSales: 'Local GST 28% Sales',
    interStateSales: 'IGST 28% Inter State Sales',
  },
];

function buildCrudHandlers<T>(model: Model<T>, sortObj: Record<string, 1 | -1> = { createdAt: 1 }) {
  return {
    getAll: async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const docs = await model.find().sort(sortObj).lean();
        res.status(200).json({ success: true, count: docs.length, data: docs });
      } catch (err) {
        next(err);
      }
    },
    create: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const doc = await model.create(req.body);
        res.status(201).json({ success: true, data: doc });
      } catch (err) {
        next(err);
      }
    },
    update: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const doc = await model.findByIdAndUpdate(req.params.id, req.body, {
          new: true,
          runValidators: true,
        });
        if (!doc) {
          res.status(404).json({ success: false, error: 'Record not found' });
          return;
        }
        res.status(200).json({ success: true, data: doc });
      } catch (err) {
        next(err);
      }
    },
    remove: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const doc = await model.findByIdAndDelete(req.params.id);
        if (!doc) {
          res.status(404).json({ success: false, error: 'Record not found' });
          return;
        }
        res.status(200).json({ success: true, data: {} });
      } catch (err) {
        next(err);
      }
    },
  };
}

const baseTaxCrud = buildCrudHandlers(TaxMaster, { createdAt: 1 });
export const taxMasterHandlers = {
  ...baseTaxCrud,
  getAll: async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      let docs = await TaxMaster.find().sort({ createdAt: 1 }).lean();
      if (docs.length === 0) {
        await TaxMaster.insertMany(DEFAULT_TAX_SLABS);
        docs = await TaxMaster.find().sort({ createdAt: 1 }).lean();
      }
      res.status(200).json({ success: true, count: docs.length, data: docs });
    } catch (err) {
      next(err);
    }
  },
};

export const ledgerHandlers = buildCrudHandlers(Ledger, { accountName: 1 });
export const transportHandlers = buildCrudHandlers(Transport, { transport: 1 });
export const agentHandlers = buildCrudHandlers(Agent, { agentName: 1 });
export const daybookHandlers = buildCrudHandlers(DaybookEntry, { date: -1, createdAt: -1 });
export const saleReturnHandlers = buildCrudHandlers(SaleReturn, { createdAt: -1 });

export const getSetupDetails = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    let doc = await SetupDetail.findOne().lean();
    if (!doc) {
      const created = await SetupDetail.create({});
      doc = created.toObject();
    }
    res.status(200).json({ success: true, data: doc });
  } catch (err) {
    next(err);
  }
};

export const upsertSetupDetails = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    let doc = await SetupDetail.findOne();
    if (!doc) {
      doc = await SetupDetail.create(req.body);
    } else {
      Object.assign(doc, req.body);
      await doc.save();
    }
    res.status(200).json({ success: true, data: doc });
  } catch (err) {
    next(err);
  }
};
