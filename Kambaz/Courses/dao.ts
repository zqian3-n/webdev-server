import model from "./model";
import enrollmentModel from "../Enrollments/model";
import moduleModel from "../Modules/model";
import assignmentModel from "../Assignments/model";
import { pickFields } from "../http";

const courseFields = [
  "name", "number", "startDate", "endDate", "department", "credits",
  "description", "image", "term",
];

export default function CoursesDao() {
  const findAllCourses = () => model.find().lean();
  const findCourseById = (courseId: string) => model.findById(courseId).lean();
  const findCoursesForEnrolledUser = async (userId: string) => {
    const enrollments = await enrollmentModel.find({ user: userId }).populate("course").lean();
    return enrollments.filter((item) => item.course).map((item) => item.course);
  };
  const createCourse = (course) => model.create(pickFields(course, courseFields));
  const updateCourse = (courseId: string, courseUpdates) =>
    model.findByIdAndUpdate(
      courseId, { $set: pickFields(courseUpdates, courseFields) },
      { new: true, runValidators: true },
    );
  const deleteCourse = async (courseId: string) => {
    const deleted = await model.findByIdAndDelete(courseId);
    if (deleted) {
      await Promise.all([
        enrollmentModel.deleteMany({ course: courseId }),
        moduleModel.deleteMany({ course: courseId }),
        assignmentModel.deleteMany({ course: courseId }),
      ]);
    }
    return deleted;
  };
  return {
    findAllCourses, findCourseById, findCoursesForEnrolledUser,
    createCourse, updateCourse, deleteCourse,
  };
}
