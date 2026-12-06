
// import { Router } from "express";
// import authRoutes from "./auth.routes.js";
// import documentRoutes from "./document.routes.js";
// import quizRoutes from "./quiz.routes.js";
// import flashcardRoutes from "./flashcard.routes.js";
// import progressRoutes from "./progress.routes.js";

// const router = Router();

// router.get("/health", (req, res) => res.json({ status: "ok" }));
// router.use("/auth", authRoutes);
// router.use("/documents", documentRoutes);
// router.use("/quizzes", quizRoutes);
// router.use("/flashcards", flashcardRoutes);
// router.use("/progress", progressRoutes);

// export default router;
import { Router } from "express";
import authRoutes from "./auth.routes.js";
import documentRoutes from "./document.routes.js";
import quizRoutes from "./quiz.routes.js";
import flashcardRoutes from "./flashcard.routes.js";
import progressRoutes from "./progress.routes.js";
import scheduleRoutes from "./schedule.routes.js";

const router = Router();

router.get("/health", (req, res) => res.json({ status: "ok" }));
router.use("/auth", authRoutes);
router.use("/documents", documentRoutes);
router.use("/quizzes", quizRoutes);
router.use("/flashcards", flashcardRoutes);
router.use("/progress", progressRoutes);
router.use("/schedule", scheduleRoutes);

export default router;