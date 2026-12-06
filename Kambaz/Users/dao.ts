import model from "./model";
import enrollmentModel from "../Enrollments/model";
import { pickFields } from "../http";
import { hashPassword, verifyPassword } from "./passwords";

const userFields = [
  "username", "firstName", "lastName", "email", "dob", "role", "loginId",
  "section", "lastActivity", "totalActivity",
];

export function publicUser(user) {
  if (!user) return null;
  const result = typeof user.toObject === "function" ? user.toObject() : { ...user };
  delete result.password;
  delete result.__v;
  return result;
}

export default function UsersDao() {
  const findAllUsers = (filters: { role?: string; name?: string } = {}) => {
    const query: Record<string, unknown> = {};
    const role = filters.role?.trim();
    const name = filters.name?.trim();
    if (role) query.role = role;
    if (name) {
      const pattern = name.replace(/[.*+?^$()|[\]{}\\]/g, "\\$&");
      query.$or = [
        { firstName: { $regex: pattern, $options: "i" } },
        { lastName: { $regex: pattern, $options: "i" } },
      ];
    }
    return model.find(query).lean();
  };
  const findUsersByRole = (role: string) => findAllUsers({ role });
  const findUsersByPartialName = (name: string) => findAllUsers({ name });
  const findUserByUsername = (username: string) =>
    typeof username === "string" ? model.findOne({ username }).lean() : null;
  const findUserById = (userId: string) => model.findById(userId).lean();
  const findUserByCredentials = async (username: string, password: string) => {
    if (typeof username !== "string" || typeof password !== "string") return null;
    const user = await model.findOne({ username }).select("+password");
    if (!user || !verifyPassword(password, user.password)) return null;
    if (!user.password.startsWith("scrypt:")) {
      await model.updateOne({ _id: user._id }, { $set: { password: hashPassword(password) } });
    }
    return publicUser(user);
  };
  const createUser = async (user) => {
    const created = await model.create({
      ...pickFields(user, userFields),
      password: hashPassword(user.password),
    });
    return publicUser(created);
  };
  const updateUser = async (userId: string, user) => {
    const updates = pickFields(user, userFields);
    if (typeof user.password === "string" && user.password.length > 0) {
      updates.password = hashPassword(user.password);
    }
    const updated = await model.findByIdAndUpdate(
      userId, { $set: updates }, { new: true, runValidators: true },
    );
    return publicUser(updated);
  };
  const deleteUser = async (userId: string) => {
    const deleted = await model.findByIdAndDelete(userId);
    if (deleted) await enrollmentModel.deleteMany({ user: userId });
    return publicUser(deleted);
  };
  const findUsersForCourse = async (courseId: string) => {
    const enrollments = await enrollmentModel.find({ course: courseId }).populate("user").lean();
    return enrollments.filter((item) => item.user).map((item) => publicUser(item.user));
  };
  return {
    findAllUsers, findUsersByRole, findUsersByPartialName, findUserByCredentials,
    findUserByUsername, findUserById, createUser, updateUser, deleteUser, findUsersForCourse,
  };
}
