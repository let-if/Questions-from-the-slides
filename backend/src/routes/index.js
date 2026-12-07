
// import { Router } from "express";
// import authRoutes from "./auth.routes.js";
// import documentRoutes from "./document.routes.js";
// import quizRoutes from "./quiz.routes.js";
// import flashcardRoutes from "./flashcard.routes.js";
// import progressRoutes from "./progress.routes.js";
// import scheduleRoutes from "./schedule.routes.js";

// const router = Router();

// router.get("/health", (req, res) => res.json({ status: "ok" }));
// router.use("/auth", authRoutes);
// router.use("/documents", documentRoutes);
// router.use("/quizzes", quizRoutes);
// router.use("/flashcards", flashcardRoutes);
// router.use("/progress", progressRoutes);
// router.use("/schedule", scheduleRoutes);

// export default router;
import { Router } from "express";
import authRoutes from "./auth.routes.js";
import documentRoutes from "./document.routes.js";
import quizRoutes from "./quiz.routes.js";
import flashcardRoutes from "./flashcard.routes.js";
import progressRoutes from "./progress.routes.js";
import scheduleRoutes from "./schedule.routes.js";
import gpaRoutes from "./gpa.routes.js";
import taskRoutes from "./task.routes.js";

const router = Router();

router.get("/health", (req, res) => res.json({ status: "ok" }));
router.use("/auth", authRoutes);
router.use("/documents", documentRoutes);
router.use("/quizzes", quizRoutes);
router.use("/flashcards", flashcardRoutes);
router.use("/progress", progressRoutes);
router.use("/schedule", scheduleRoutes);
router.use("/gpa", gpaRoutes);
router.use("/tasks", taskRoutes);

export default router;