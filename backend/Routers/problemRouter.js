import {Router} from 'express';
import { getProblemsController } from '../controllers/getProblems.js';
import runController from '../controllers/codeRun.js';
import aiReviewController from '../controllers/aiReview.js';
import submitController from '../controllers/submitController.js';

const problemRouter=Router();

problemRouter.get('/',getProblemsController);
problemRouter.post('/run',runController);
problemRouter.post('/submit',submitController);

// problemRouter.post('/aiReview', aiReviewController);
export default problemRouter;