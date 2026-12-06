import AssignmentsDao from "./dao";
import EnrollmentsDao from "../Enrollments/dao";
import { route } from "../http";

export default function AssignmentRoutes(app) {
  const dao = AssignmentsDao();
  const enrollmentsDao = EnrollmentsDao();
  app.get("/api/courses/:courseId/assignments", route(async (req, res) => {
    res.json(await dao.findAssignmentsForCourse(req.params.courseId));
  }));
  app.post("/api/courses/:courseId/assignments", route(async (req, res) => {
    if (!(await enrollmentsDao.courseExists(req.params.courseId))) {
      res.status(404).json({ message: "Course not found" });
      return;
    }
    res.json(await dao.createAssignment({ ...req.body, course: req.params.courseId }));
  }));
  app.put("/api/assignments/:assignmentId", route(async (req, res) => {
    const assignment = await dao.updateAssignment(req.params.assignmentId, req.body);
    if (!assignment) {
      res.sendStatus(404);
      return;
    }
    res.json(assignment);
  }));
  app.delete("/api/assignments/:assignmentId", route(async (req, res) => {
    if (!(await dao.deleteAssignment(req.params.assignmentId))) {
      res.sendStatus(404);
      return;
    }
    res.sendStatus(200);
  }));
}
