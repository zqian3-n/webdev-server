import { randomUUID } from "node:crypto";
import { Card, Proof } from "./models";
import { hashPassword, verifyPassword } from "../Kambaz/Users/passwords";
import { pickFields, route } from "../Kambaz/http";
import Enrollments from "../Kambaz/Enrollments/model";
import EnrollmentsDao from "../Kambaz/Enrollments/dao";

const editable = ["firstName", "lastName", "email", "dob", "section"];
const validText = (value) => typeof value === "string" && value.length <= 512;
const credentials = (body) => validText(body?.username) && body.username.trim() &&
  validText(body?.password) && body.password.length > 0;

export default function classroomUsers(app, fixtureDigest: string | undefined) {
  const enrollments = EnrollmentsDao(Card);
  const getCard = (id) => Card.findById(id).lean();
  const create = async (req, res, register: boolean, courseId?: string) => {
    if (!validText(req.body?.username) || !req.body.username.trim() ||
        (register && !credentials(req.body))) return res.sendStatus(400);
    const fields = pickFields(req.body, editable);
    if (!Object.values(fields).every(validText)) return res.sendStatus(400);
    if (courseId && !(await enrollments.courseExists(courseId))) return res.sendStatus(404);
    const id = randomUUID();
    const hasProof = Boolean(credentials(req.body));
    if (hasProof) await Proof.create({ _id: id, digest: hashPassword(req.body.password) });
    try {
      await Card.create({ _id: id, username: req.body.username.trim(), ...fields });
    } catch (error) {
      if (hasProof) await Proof.deleteOne({ _id: id });
      throw error;
    }
    if (courseId) await enrollments.enrollUserInCourse(id, courseId);
    const card = await getCard(id);
    if (register) req.session.currentUser = card;
    res.json(card);
  };

  app.post("/api/users/signup", route((req, res) => create(req, res, true)));
  app.post("/api/users", route((req, res) => create(req, res, !req.session.currentUser && Boolean(req.body?.password))));
  app.post("/api/users/signin", route(async (req, res) => {
    if (!credentials(req.body)) return res.sendStatus(401);
    const card = await Card.findOne({ username: req.body.username.trim() }).select("+fixture");
    if (!card) return res.sendStatus(401);
    const proof = card.fixture ? null : await Proof.findById(card._id).select("+digest");
    const digest = card.fixture ? fixtureDigest : proof?.digest;
    if (!digest || !verifyPassword(req.body.password, digest)) return res.sendStatus(401);
    const result = await getCard(card._id);
    req.session.currentUser = result;
    res.json(result);
  }));
  app.post("/api/users/signout", route(async (req, res) => {
    await new Promise<void>((resolve, reject) => req.session.destroy(e => e ? reject(e) : resolve()));
    res.sendStatus(200);
  }));
  app.get("/api/users/profile", route(async (req, res) => {
    const card = req.session.currentUser && await getCard(req.session.currentUser._id);
    return card ? res.json(card) : res.sendStatus(401);
  }));
  app.get("/api/users", route(async (req, res) => {
    const {role, name} = req.query;
    if ([role, name].some(v => v !== undefined && !validText(v))) return res.sendStatus(400);
    const filter: Record<string, any> = {};
    if (role) filter.role = role;
    if (name) {
      const literal = new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{firstName: literal}, {lastName: literal}];
    }
    res.json(await Card.find(filter).lean());
  }));
  app.get("/api/users/:userId", route(async (req, res) => {
    const card = await getCard(req.params.userId);
    return card ? res.json(card) : res.sendStatus(404);
  }));
  app.put("/api/users/:userId", route(async (req, res) => {
    const fields = pickFields(req.body, editable);
    if (!Object.keys(fields).length || !Object.values(fields).every(validText)) return res.sendStatus(400);
    const card = await Card.findOneAndUpdate({ _id: req.params.userId, fixture: false },
      { $set: fields }, { new: true, runValidators: true });
    return card ? res.json(card) : res.sendStatus(404);
  }));
  app.delete("/api/users/:userId", route(async (req, res) => {
    const card = await Card.findOneAndDelete({ _id: req.params.userId, fixture: false });
    if (!card) return res.sendStatus(404);
    await Promise.all([Enrollments.deleteMany({ user: card._id }), Proof.deleteOne({ _id: card._id })]);
    res.json(card);
  }));
  app.get("/api/courses/:courseId/users", route(async (req, res) => {
    const ids = await Enrollments.distinct("user", {course: req.params.courseId});
    res.json(await Card.find({_id: {$in: ids}}).lean());
  }));
  app.post("/api/courses/:courseId/users", route(async (req, res) => {
    const current = req.session.currentUser && await getCard(req.session.currentUser._id);
    if (!current || !["ADMIN", "FACULTY"].includes(current.role)) return res.sendStatus(current ? 403 : 401);
    await create(req, res, false, req.params.courseId);
  }));
}
