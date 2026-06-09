import { Router, type IRouter } from "express";
import healthRouter from "./health";
import checkAnswerRouter from "./checkAnswer";
import dialogueRouter from "./dialogue";
import voiceRouter from "./voice";

const router: IRouter = Router();

router.use(healthRouter);
router.use(checkAnswerRouter);
router.use(dialogueRouter);
router.use(voiceRouter);

export default router;
