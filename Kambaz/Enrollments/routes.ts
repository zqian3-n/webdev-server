import EnrollmentsDao from "./dao";

export default function EnrollmentRoutes(app, db) {
  const dao = EnrollmentsDao(db);
  app.post("/api/users/current/courses/:courseId", (req, res) => {
    const user = req.session.currentUser;
    if (!user) return res.sendStatus(401);
    if (!db.courses.some((course) => course._id === req.params.courseId)) {
      return res.sendStatus(404);
    }
    dao.enrollUserInCourse(user._id, req.params.courseId);
    res.sendStatus(200);
  });
  app.delete("/api/users/current/courses/:courseId", (req, res) => {
    const user = req.session.currentUser;
    if (!user) return res.sendStatus(401);
    dao.unenrollUserFromCourse(user._id, req.params.courseId);
    res.sendStatus(200);
  });
}
