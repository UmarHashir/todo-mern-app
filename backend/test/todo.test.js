const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");

const app = require("../server");
const Todo = require("../models/Todo");

let mongo;

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  await Todo.deleteMany({});
});

test("GET /health returns ok", async () => {
  const res = await request(app).get("/health");
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { status: "ok" });
});

test("GET /todos seeds the 3 starter demo tasks when empty", async () => {
  const res = await request(app).get("/todos");
  assert.equal(res.status, 200);
  assert.equal(res.body.length, 3);
  assert.deepEqual(
    res.body.map((todo) => todo.text),
    ["Learn React", "Learn Node.js", "Build MERN Project"]
  );
  assert.equal(res.body[0].completed, true);
});

test("POST /todos creates a trimmed task with 201", async () => {
  const res = await request(app)
    .post("/todos")
    .send({ text: "  Write tests  " });
  assert.equal(res.status, 201);
  assert.equal(res.body.text, "Write tests");
  assert.equal(res.body.completed, false);
});

test("POST /todos rejects empty and overlong text", async () => {
  const empty = await request(app).post("/todos").send({ text: "   " });
  assert.equal(empty.status, 400);

  const missing = await request(app).post("/todos").send({});
  assert.equal(missing.status, 400);

  const overlong = await request(app)
    .post("/todos")
    .send({ text: "x".repeat(201) });
  assert.equal(overlong.status, 400);
});

test("PATCH /todos/:id edits text", async () => {
  const created = await Todo.create({ text: "Old text" });

  const res = await request(app)
    .patch(`/todos/${created._id}`)
    .send({ text: "New text" });

  assert.equal(res.status, 200);
  assert.equal(res.body.text, "New text");
});

test("PATCH /todos/:id updates completed and validates input", async () => {
  const created = await Todo.create({ text: "Toggle me" });

  const done = await request(app)
    .patch(`/todos/${created._id}`)
    .send({ completed: true });
  assert.equal(done.status, 200);
  assert.equal(done.body.completed, true);

  const badType = await request(app)
    .patch(`/todos/${created._id}`)
    .send({ completed: "yes" });
  assert.equal(badType.status, 400);

  const emptyBody = await request(app)
    .patch(`/todos/${created._id}`)
    .send({});
  assert.equal(emptyBody.status, 400);

  const blankText = await request(app)
    .patch(`/todos/${created._id}`)
    .send({ text: "  " });
  assert.equal(blankText.status, 400);
});

test("PATCH/PUT/DELETE return 400 for invalid id and 404 for missing todo", async () => {
  const missingId = new mongoose.Types.ObjectId();

  for (const method of ["patch", "put", "delete"]) {
    const invalid = await request(app)[method]("/todos/not-an-id").send({
      text: "x",
    });
    assert.equal(invalid.status, 400, `${method} invalid id`);

    const missing = await request(app)[method](
      `/todos/${missingId}`
    ).send({ text: "x" });
    assert.equal(missing.status, 404, `${method} missing todo`);
  }
});

test("PUT /todos/:id still toggles completion", async () => {
  const created = await Todo.create({ text: "Legacy toggle" });

  const res = await request(app).put(`/todos/${created._id}`);
  assert.equal(res.status, 200);
  assert.equal(res.body.completed, true);
});

test("DELETE /todos/:id removes the task", async () => {
  const created = await Todo.create({ text: "Delete me" });

  const res = await request(app).delete(`/todos/${created._id}`);
  assert.equal(res.status, 200);
  assert.equal(await Todo.countDocuments(), 0);
});

test("POST /todos/reset-demo restores starter tasks", async () => {
  await Todo.create({ text: "Random visitor task" });

  const res = await request(app).post("/todos/reset-demo");
  assert.equal(res.status, 200);
  assert.equal(res.body.length, 3);
  assert.deepEqual(
    res.body.map((todo) => todo.text),
    ["Learn React", "Learn Node.js", "Build MERN Project"]
  );
});

test("unknown routes return JSON 404", async () => {
  const res = await request(app).get("/nope");
  assert.equal(res.status, 404);
  assert.equal(res.body.message, "Route not found");
});
