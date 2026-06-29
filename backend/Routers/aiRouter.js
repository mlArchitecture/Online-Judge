import {Router} from 'express';
import aiReviewController from '../controllers/aiReview.js';
const aiRouter = Router();

aiRouter.post('/',aiReviewController);

export default aiRouter;