import courses from "./courses.json";
import modules from "./modules.json";
import assignments from "./assignments.json";
import demoUsers from "./users.json";
import enrollments from "./enrollments.json";
const demoPassword = process.env.KAMBAZ_DEMO_PASSWORD;
const users = demoUsers.map((user) => ({ ...user, email: "", loginId: "", password: demoPassword }));

export default { courses, modules, assignments, users, enrollments };
