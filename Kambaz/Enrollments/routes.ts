import EnrollmentsDao from "./dao";
import { route } from "../http";

export default function EnrollmentRoutes(app, directory?) {
  const dao = EnrollmentsDao(directory);
  app.post("/api/users/current/courses/:courseId", route(async (req, res) => {
    const user = req.session.currentUser;
    if (!user) {
      res.sendStatus(401);
      return;
    }
    const enrollment = await dao.enrollUserInCourse(user._id, req.params.courseId);
    if (!enrollment) {
      res.sendStatus(404);
      return;
    }
    res.json(enrollment);
  }));
  app.delete("/api/users/current/courses/:courseId", route(async (req, res) => {
    const user = req.session.currentUser;
    if (!user) {
      res.sendStatus(401);
      return;
    }
    const result = await dao.unenrollUserFromCourse(user._id, req.params.courseId);
    res.json(result);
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
    const result = await dao.unenrollUserFromCourse(req.params.userId, req.params.courseId);
    res.json(result);
  }));
}
