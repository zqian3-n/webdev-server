import UsersDao from "./dao";
import EnrollmentsDao from "../Enrollments/dao";
import { pickFields, route } from "../http";

export default function UserRoutes(app) {
  const dao = UsersDao();
  const enrollmentsDao = EnrollmentsDao();
  const validCredentials = (body) =>
    body && typeof body.username === "string" && body.username.trim().length > 0 &&
    typeof body.password === "string" && body.password.length > 0;
  const signedInUser = (req) =>
    req.session.currentUser?._id ? dao.findUserById(req.session.currentUser._id) : null;
  const requireAdmin = async (req, res) => {
    const user = await signedInUser(req);
    if (user?.role === "ADMIN") return true;
    res.sendStatus(user ? 403 : 401);
    return false;
  };

  app.post("/api/users/signin", route(async (req, res) => {
    if (!validCredentials(req.body)) {
      res.sendStatus(401);
      return;
    }
    const currentUser = await dao.findUserByCredentials(req.body.username, req.body.password);
    if (!currentUser) {
      res.status(401).json({ message: "Unable to login. Try again later." });
      return;
    }
    req.session.currentUser = currentUser;
    res.json(currentUser);
  }));
  app.post("/api/users/signup", route(async (req, res) => {
    if (!validCredentials(req.body)) {
      res.status(400).json({ message: "Username and password are required" });
      return;
    }
    if (await dao.findUserByUsername(req.body.username)) {
      res.status(400).json({ message: "Username already in use" });
      return;
    }
    // Public signup retains the A5 default student role.
    const user = await dao.createUser({
      username: req.body.username, password: req.body.password, role: "STUDENT",
    });
    req.session.currentUser = user;
    res.json(user);
  }));
  app.post("/api/users/signout", route(async (req, res) => {
    await new Promise<void>((resolve, reject) =>
      req.session.destroy((error) => error ? reject(error) : resolve()),
    );
    res.sendStatus(200);
  }));
  app.get("/api/users/profile", route(async (req, res) => {
    const user = await signedInUser(req);
    if (!user) {
      res.sendStatus(401);
      return;
    }
    req.session.currentUser = user;
    res.json(user);
  }));
  app.get("/api/users", route(async (req, res) => {
    const { role, name } = req.query;
    if ((role !== undefined && typeof role !== "string") ||
        (name !== undefined && typeof name !== "string")) {
      res.status(400).json({ message: "Filters must be text" });
      return;
    }
    res.json(await dao.findAllUsers({ role, name }));
  }));
  app.get("/api/users/:userId", route(async (req, res) => {
    const user = await dao.findUserById(req.params.userId);
    if (!user) {
      res.sendStatus(404);
      return;
    }
    res.json(user);
  }));
  app.post("/api/users", route(async (req, res) => {
    if (!(await requireAdmin(req, res))) return;
    if (!validCredentials(req.body)) {
      res.status(400).json({ message: "Username and password are required" });
      return;
    }
    if (await dao.findUserByUsername(req.body.username)) {
      res.status(400).json({ message: "Username already in use" });
      return;
    }
    res.json(await dao.createUser(req.body));
  }));
  app.put("/api/users/:userId", route(async (req, res) => {
    const currentUser = await signedInUser(req);
    if (!currentUser || (currentUser.role !== "ADMIN" && currentUser._id !== req.params.userId)) {
      res.sendStatus(403);
      return;
    }
    if (!req.body || (req.body.username !== undefined &&
        (typeof req.body.username !== "string" || !req.body.username.trim())) ||
        (req.body.password !== undefined && typeof req.body.password !== "string")) {
      res.status(400).json({ message: "Invalid username or password" });
      return;
    }
    const updates = currentUser.role === "ADMIN" ? req.body : pickFields(req.body, [
      "username", "password", "firstName", "lastName", "email", "dob",
    ]);
    const user = await dao.updateUser(req.params.userId, updates);
    if (!user) {
      res.sendStatus(404);
      return;
    }
    if (req.session.currentUser?._id === user._id) req.session.currentUser = user;
    res.json(user);
  }));
  app.delete("/api/users/:userId", route(async (req, res) => {
    const currentUser = await signedInUser(req);
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    if (currentUser.role !== "ADMIN" && currentUser._id !== req.params.userId) {
      res.sendStatus(403);
      return;
    }
    const deleted = await dao.deleteUser(req.params.userId);
    if (!deleted) {
      res.sendStatus(404);
      return;
    }
    if (req.session.currentUser?._id === deleted._id) req.session.currentUser = null;
    res.sendStatus(200);
  }));
  app.get("/api/courses/:courseId/users", route(async (req, res) => {
    res.json(await dao.findUsersForCourse(req.params.courseId));
  }));
  app.post("/api/courses/:courseId/users", route(async (req, res) => {
    const currentUser = await signedInUser(req);
    if (!currentUser || !["ADMIN", "FACULTY"].includes(currentUser.role)) {
      res.sendStatus(currentUser ? 403 : 401);
      return;
    }
    if (!validCredentials(req.body)) {
      res.status(400).json({ message: "Username and password are required" });
      return;
    }
    if (await dao.findUserByUsername(req.body.username)) {
      res.status(400).json({ message: "Username already in use" });
      return;
    }
    if (!(await enrollmentsDao.courseExists(req.params.courseId))) {
      res.status(404).json({ message: "Course not found" });
      return;
    }
    const role = req.body.role || "STUDENT";
    if (currentUser.role !== "ADMIN" && !["STUDENT", "TA"].includes(role)) {
      res.status(403).json({ message: "Only an administrator can assign that role" });
      return;
    }
    const user = await dao.createUser({ ...req.body, role });
    await enrollmentsDao.enrollUserInCourse(user._id, req.params.courseId);
    res.json(user);
  }));
}
