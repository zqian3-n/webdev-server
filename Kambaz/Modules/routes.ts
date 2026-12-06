import ModulesDao from "./dao";
import EnrollmentsDao from "../Enrollments/dao";
import { route } from "../http";

export default function ModuleRoutes(app) {
  const dao = ModulesDao();
  const enrollmentsDao = EnrollmentsDao();
  app.get("/api/courses/:courseId/modules", route(async (req, res) => {
    res.json(await dao.findModulesForCourse(req.params.courseId));
  }));
  app.post("/api/courses/:courseId/modules", route(async (req, res) => {
    if (!(await enrollmentsDao.courseExists(req.params.courseId))) {
      res.status(404).json({ message: "Course not found" });
      return;
    }
    res.json(await dao.createModule({ ...req.body, course: req.params.courseId }));
  }));
  app.delete("/api/modules/:moduleId", route(async (req, res) => {
    if (!(await dao.deleteModule(req.params.moduleId))) {
      res.sendStatus(404);
      return;
    }
    res.sendStatus(200);
  }));
  app.put("/api/modules/:moduleId", route(async (req, res) => {
    const module = await dao.updateModule(req.params.moduleId, req.body);
    if (!module) {
      res.sendStatus(404);
      return;
    }
    res.json(module);
  }));
}
