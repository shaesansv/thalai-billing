import type { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { Product } from '../models/Product';

export const getProducts = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const products = await Product.find().sort({ slNo: 1, createdAt: 1 });
    res.status(200).json({ success: true, count: products.length, data: products });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404).json({ success: false, error: 'Product not found' });
      return;
    }
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

export const bulkCreateProducts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const items = Array.isArray(req.body?.products) ? req.body.products : [];
    if (items.length === 0) {
      res.status(400).json({ success: false, error: 'Please provide a non-empty products array' });
      return;
    }

    const lastProduct = await Product.findOne().sort({ slNo: -1 }).select('slNo').lean();
    let nextSlNo = (lastProduct?.slNo || 0) + 1;

    const docsToInsert: Array<Record<string, unknown>> = [];
    let skippedCount = 0;

    for (const raw of items) {
      const name = String(raw?.name ?? '').trim();
      if (!name) {
        skippedCount += 1;
        continue;
      }

      const slNo = Number(raw?.slNo) > 0 ? Number(raw.slNo) : nextSlNo++;
      const productId = String(raw?.productId ?? raw?.code ?? slNo).trim();
      const particularRate = Number(raw?.particularRate ?? raw?.rate) || 0;
      const billRate = Number(raw?.billRate) || 0;
      const per = String(raw?.per ?? raw?.pktUnit ?? '').trim();
      const rateUm = String(raw?.rateUm || 'BOX').trim().toUpperCase() || 'BOX';

      docsToInsert.push({
        slNo,
        productId,
        code: productId,
        name,
        group: String(raw?.group || 'NA').trim() || 'NA',
        caseContents: String(raw?.caseContents ?? '').trim(),
        particularRate,
        billRate,
        rate: particularRate || billRate,
        per,
        pktUnit: per || '1',
        rateUm,
      });
    }

    if (docsToInsert.length === 0) {
      res.status(400).json({ success: false, error: 'No valid products found (product name is required)' });
      return;
    }

    const created = await Product.insertMany(docsToInsert);
    res.status(201).json({
      success: true,
      data: {
        insertedCount: created.length,
        skippedCount,
        products: created,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) {
      res.status(404).json({ success: false, error: 'Product not found' });
      return;
    }
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      res.status(404).json({ success: false, error: 'Product not found' });
      return;
    }
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

export const bulkDeleteProducts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const deleteAll = req.body?.deleteAll === true;
    if (deleteAll) {
      const result = await Product.deleteMany({});
      res.status(200).json({
        success: true,
        data: { deletedCount: result.deletedCount || 0 },
      });
      return;
    }

    const rawIds = Array.isArray(req.body?.ids) ? req.body.ids : [];
    const validIds = rawIds
      .map((id: unknown) => String(id || '').trim())
      .filter((id: string) => mongoose.Types.ObjectId.isValid(id));

    if (validIds.length === 0) {
      res.status(400).json({
        success: false,
        error: 'Please provide valid product IDs to delete or set deleteAll: true',
      });
      return;
    }

    const result = await Product.deleteMany({ _id: { $in: validIds } });
    res.status(200).json({
      success: true,
      data: { deletedCount: result.deletedCount || 0 },
    });
  } catch (error) {
    next(error);
  }
};
