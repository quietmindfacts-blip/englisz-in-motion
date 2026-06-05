import { Router, type IRouter } from "express";
import healthRouter from "./health";
import checkAnswerRouter from "./checkAnswer";
import dialogueRouter from "./dialogue";

const router: IRouter = Router();

router.use(healthRouter);
router.use(checkAnswerRouter);
router.use(dialogueRouter);

export default router;
