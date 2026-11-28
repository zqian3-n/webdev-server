import UsersDao from "./dao";
export default function UserRoutes(app, db) {
  const dao = UsersDao(db);
  const publicUser = ({ password, ...user }) => user;
  const signin = (req, res) => {
    const { username, password } = req.body;
    if (typeof username !== "string" || typeof password !== "string" || !password) {
      return res.sendStatus(401);
    }
    const currentUser = dao.findUserByCredentials(username, password);
    if (currentUser) {
      req.session["currentUser"] = currentUser;
      res.json(publicUser(currentUser));
    } else {
      res.status(401).json({ message: "Unable to login. Try again later." });
    }
  };
  const signup = (req, res) => {
    const { username, password } = req.body;
    if (typeof username !== "string" || !username.trim() || typeof password !== "string" || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }
    const user = dao.findUserByUsername(username);
    if (user) {
      res.status(400).json({ message: "Username already in use" });
      return;
    }
    const currentUser = dao.createUser({
      username, password, role: "STUDENT", firstName: "", lastName: "", email: "",
      loginId: "", section: "", lastActivity: "", totalActivity: "",
    });
    req.session["currentUser"] = currentUser;
    res.json(publicUser(currentUser));
  };
  const profile = (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    res.json(publicUser(currentUser));
  };
  const signout = (req, res) => {
    req.session.destroy();
    res.sendStatus(200);
  };
  const updateUser = (req, res) => {
    const { userId } = req.params;
    if (req.session.currentUser?._id !== userId) return res.sendStatus(403);
    const currentUser = dao.findUserById(userId);
    if (!currentUser) return res.sendStatus(404);
    const { username, password, firstName, lastName, email, dob } = req.body;
    if (typeof username === "string" && username !== currentUser.username) {
      if (!username.trim() || dao.findUserByUsername(username)) {
        return res.status(400).json({ message: "Choose an available username" });
      }
    }
    dao.updateUser(userId, {
      ...currentUser,
      username: typeof username === "string" ? username : currentUser.username,
      password: typeof password === "string" && password ? password : currentUser.password,
      firstName: firstName ?? currentUser.firstName,
      lastName: lastName ?? currentUser.lastName,
      email: email ?? currentUser.email,
      dob: dob ?? currentUser.dob,
    });
    req.session.currentUser = dao.findUserById(userId);
    res.json(publicUser(req.session.currentUser));
  };
  app.put("/api/users/:userId", updateUser);
  app.post("/api/users/signup", signup);
  app.post("/api/users/signin", signin);
  app.post("/api/users/signout", signout);
  app.get("/api/users/profile", profile);
}
