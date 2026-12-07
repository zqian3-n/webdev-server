import model from "./model";
import userModel from "../Users/model";
import courseModel from "../Courses/model";

export default function EnrollmentsDao(directory = userModel) {
  const userExists = async (userId: string) => Boolean(await directory.exists({ _id: userId }));
  const courseExists = async (courseId: string) => Boolean(await courseModel.exists({ _id: courseId }));
  const findAllEnrollments = () => model.find().lean();
  const enrollUserInCourse = async (userId: string, courseId: string) => {
    if (!(await userExists(userId)) || !(await courseExists(courseId))) return null;
    const query = { user: userId, course: courseId };
    try {
      return await model.findOneAndUpdate(
        query, { $setOnInsert: query },
        { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
      );
    } catch (error) {
      if (error.code === 11000) return model.findOne(query);
      throw error;
    }
  };
  const unenrollUserFromCourse = (userId: string, courseId: string) =>
    model.deleteOne({ user: userId, course: courseId });
  return {
    userExists, courseExists, findAllEnrollments, enrollUserInCourse, unenrollUserFromCourse,
  };
}
