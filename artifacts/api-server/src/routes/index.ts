import { Router, type IRouter } from "express";
import healthRouter from "./health";
import checkAnswerRouter from "./checkAnswer";

const router: IRouter = Router();

router.use(healthRouter);
router.use(checkAnswerRouter);

export default router;
