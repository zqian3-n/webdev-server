import EnrollmentsDao from "../Enrollments/dao";
import CoursesDao from "./dao";
import { route } from "../http";

export default function CourseRoutes(app, directory?) {
  const dao = CoursesDao();
  const enrollmentsDao = EnrollmentsDao(directory);

  app.get("/api/courses", route(async (req, res) => {
    res.json(await dao.findAllCourses());
  }));
  app.get("/api/courses/:courseId", route(async (req, res) => {
    const course = await dao.findCourseById(req.params.courseId);
    if (!course) {
      res.sendStatus(404);
      return;
    }
    res.json(course);
  }));
  app.get("/api/users/:userId/courses", route(async (req, res) => {
    const userId = req.params.userId === "current"
      ? req.session.currentUser?._id : req.params.userId;
    if (!userId) {
      res.sendStatus(401);
      return;
    }
    res.json(await dao.findCoursesForEnrolledUser(userId));
  }));
  // The general course endpoint is also used by the standalone database lab.
  app.post("/api/courses", route(async (req, res) => {
    res.json(await dao.createCourse(req.body));
  }));
  app.post("/api/users/current/courses", route(async (req, res) => {
    const currentUser = req.session.currentUser;
    if (!currentUser || !(await enrollmentsDao.userExists(currentUser._id))) {
      res.sendStatus(401);
      return;
    }
    const course = await dao.createCourse(req.body);
    await enrollmentsDao.enrollUserInCourse(currentUser._id, course._id);
    res.json(course);
  }));
  app.put("/api/courses/:courseId", route(async (req, res) => {
    const course = await dao.updateCourse(req.params.courseId, req.body);
    if (!course) {
      res.sendStatus(404);
      return;
    }
    res.json(course);
  }));
  app.delete("/api/courses/:courseId", route(async (req, res) => {
    if (!(await dao.deleteCourse(req.params.courseId))) {
      res.sendStatus(404);
      return;
    }
    res.sendStatus(200);
  }));
}
