import model from "./model";
import { pickFields } from "../http";

export default function ModulesDao() {
  const findModulesForCourse = (courseId: string) => model.find({ course: courseId }).lean();
  const createModule = (module) =>
    model.create(pickFields(module, ["name", "description", "course", "lessons"]));
  const deleteModule = (moduleId: string) => model.findByIdAndDelete(moduleId);
  const updateModule = (moduleId: string, moduleUpdates) =>
    model.findByIdAndUpdate(
      moduleId, { $set: pickFields(moduleUpdates, ["name", "description", "lessons"]) },
      { new: true, runValidators: true },
    );
  return { findModulesForCourse, createModule, deleteModule, updateModule };
}
