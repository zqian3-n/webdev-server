import EnrollmentsDao from "./dao";
import { route } from "../http";

export default function EnrollmentRoutes(app) {
  const dao = EnrollmentsDao();
  app.post("/api/users/current/courses/:courseId", route(async (req, res) => {
    const user = req.session.currentUser;
    if (!user) {
      res.sendStatus(401);
      return;
    }
    const enrollment = await dao.enrollUserInCourse(user._id, req.params.courseId);
    res.sendStatus(enrollment ? 200 : 404);
  }));
  app.delete("/api/users/current/courses/:courseId", route(async (req, res) => {
    const user = req.session.currentUser;
    if (!user) {
      res.sendStatus(401);
      return;
    }
    await dao.unenrollUserFromCourse(user._id, req.params.courseId);
    res.sendStatus(200);
  }));
  // Explicit IDs support the standalone database exercises.
  app.post("/api/users/:userId/courses/:courseId", route(async (req, res) => {
    const enrollment = await dao.enrollUserInCourse(req.params.userId, req.params.courseId);
    if (!enrollment) {
      res.sendStatus(404);
      return;
    }
    res.json(enrollment);
  }));
  app.delete("/api/users/:userId/courses/:courseId", route(async (req, res) => {
    await dao.unenrollUserFromCourse(req.params.userId, req.params.courseId);
    res.sendStatus(200);
  }));
}
