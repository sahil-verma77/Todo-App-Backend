import express from "express";
import crypto from "node:crypto";
import fs from "node:fs/promises";

const app = express();
const PORT = 3000;
app.use(express.json());

app.get("/", (req, res) => {
  res.send("OK");
});

async function getTodosFromFile() {
  let data = [];
  try {
    let rawData = await fs.readFile("todos.json", "utf-8"); // Checks if file exists or not
    data = JSON.parse(rawData) || [];
  } catch (error) {
    if (error.code === "ENOENT") {
      // If no file exists
      await fs.writeFile("todos.json", "[]"); // Creates a file
    }
  }
  return data;
}

// Create Todo :-
app.post("/todos/", async (req, res) => {
  // const title = req.body?.title;
  // const description = req.body?.description;

  // if (!title?.trim()) {
  //   return res.status(400).json({
  //     // 400 Bad Request
  //     success: false,
  //     message: "Title is required.",
  //   });
  // }
  // if (!description?.trim()) {
  //   return res.status(400).json({
  //     success: false,
  //     message: "Description is required.",
  //   });
  // }

  const { title, description } = req.body || {};

  // Validation :-
  if (!title?.trim() || !description?.trim()) {
    return res.status(400).json({
      // 400 Bad Request
      success: false,
      message: `${!title?.trim() ? "Title" : "Description"} is required.`,
    });
  }

  let newTodo = {
    id: crypto.randomUUID(),
    title: title.trim(),
    description: description.trim(),
    isCompleted: false,
    createdAt: Date.now(),
  };

  let data = await getTodosFromFile();
  data.push(newTodo);
  await fs.writeFile("todos.json", JSON.stringify(data, null, 2));

  res.status(201).json({
    success: true,
    message: "Todo created succussfylly.",
    data: newTodo,
  });
});

// Get All Todos :-
app.get("/todos", async (req, res) => {
  let data = await getTodosFromFile();

  res.status(200).json({
    success: true,
    message: "Todos fetched successfully.",
    data,
  });
});

// Get A Single Todo :-
app.get("/todos/:id", async (req, res) => {
  const { id } = req.params;
  const todos = await getTodosFromFile();
  const todo = todos.find((todo) => todo.id === id);

  if (!todo) {
    return res.status(404).json({
      success: false,
      message: "Todo not found.",
    });
  }

  res.status(200).json({
    success: true,
    message: "Todos fetched successfully.",
    data: todo,
  });
});

// Update Todo :-
app.patch("/todos/:id", async (req, res) => {
  const { id } = req.params;
  const { title, description, isCompleted } = req.body || {};

  let todos = await getTodosFromFile();
  const updateTodo = todos.find((todo) => todo.id === id);

  if (!updateTodo) {
    return res.status(404).json({
      success: false,
      message: "Todo not found.",
    });
  }

  if (title?.trim()) {
    updateTodo.title = title.trim();
  }
  if (description?.trim()) {
    updateTodo.description = description.trim();
  }
  if (typeof isCompleted === "boolean") {
    updateTodo.isCompleted = isCompleted;
  }

  await fs.writeFile("todos.json", JSON.stringify(todos, null, 2));

  res.status(200).json({
    success: true,
    message: "Todos updated successfully.",
    data: updateTodo,
  });
});

// Delete Todo :-
app.delete("/todos/:id", async (req, res) => {
  const { id } = req.params;
  let todos = await getTodosFromFile();
  const deleteTodo = todos.find((todo) => todo.id === id);

  if (!deleteTodo) {
    return res.status(404).json({
      success: false,
      message: "Todo not found.",
    });
  }

  todos = todos.filter((todo) => todo.id !== id);
  await fs.writeFile("todos.json", JSON.stringify(todos, null, 2));

  res.status(200).json({
    success: true,
    message: "Todos deleted successfully.",
  });
});

app.listen(PORT, (req, res) => {
  console.log("Server is running on PORT:", PORT);
});
