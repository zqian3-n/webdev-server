import model from "./model";
import { pickFields } from "../http";

const assignmentFields = [
  "title", "description", "points", "due", "available", "availableUntil",
  "group", "displayGradeAs", "submissionType", "textEntry", "websiteUrl",
  "mediaRecordings", "studentAnnotation", "fileUploads", "assignTo",
];

export default function AssignmentsDao() {
  const findAssignmentsForCourse = (courseId: string) => model.find({ course: courseId }).lean();
  const createAssignment = (assignment) =>
    model.create(pickFields(assignment, [...assignmentFields, "course"]));
  const updateAssignment = (assignmentId: string, updates) =>
    model.findByIdAndUpdate(
      assignmentId, { $set: pickFields(updates, assignmentFields) },
      { new: true, runValidators: true },
    );
  const deleteAssignment = (assignmentId: string) => model.findByIdAndDelete(assignmentId);
  return { findAssignmentsForCourse, createAssignment, updateAssignment, deleteAssignment };
}
