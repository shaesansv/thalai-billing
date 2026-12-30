import { Router } from 'express';
import {
  taxMasterHandlers,
  ledgerHandlers,
  transportHandlers,
  agentHandlers,
  daybookHandlers,
  saleReturnHandlers,
  getSetupDetails,
  upsertSetupDetails,
} from '../controllers/masterDataController';

const router = Router();

router.route('/tax-masters').get(taxMasterHandlers.getAll).post(taxMasterHandlers.create);
router.route('/tax-masters/:id').put(taxMasterHandlers.update).delete(taxMasterHandlers.remove);

router.route('/setup').get(getSetupDetails).put(upsertSetupDetails).post(upsertSetupDetails);

router.route('/ledgers').get(ledgerHandlers.getAll).post(ledgerHandlers.create);
router.route('/ledgers/:id').put(ledgerHandlers.update).delete(ledgerHandlers.remove);

router.route('/transports').get(transportHandlers.getAll).post(transportHandlers.create);
router.route('/transports/:id').put(transportHandlers.update).delete(transportHandlers.remove);

router.route('/agents').get(agentHandlers.getAll).post(agentHandlers.create);
router.route('/agents/:id').put(agentHandlers.update).delete(agentHandlers.remove);

router.route('/daybook').get(daybookHandlers.getAll).post(daybookHandlers.create);
router.route('/daybook/:id').put(daybookHandlers.update).delete(daybookHandlers.remove);

router.route('/sale-returns').get(saleReturnHandlers.getAll).post(saleReturnHandlers.create);
router.route('/sale-returns/:id').put(saleReturnHandlers.update).delete(saleReturnHandlers.remove);

export default router;
