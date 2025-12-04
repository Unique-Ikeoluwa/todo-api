const express = require("express")
const router = express.Router()
const authMiddleware = require("../middleware/auth")
const { getTodo, createTodo, getTodobyId, fullTodoUpdate, updateTodo, deleteTodo } = require("../controllers/todosController")

router.use(authMiddleware)

router.get("/", getTodo)
router.post("/", createTodo)
router.get("/:id", getTodobyId)
router.put("/:id", fullTodoUpdate)
router.patch("/:id", updateTodo)
router.delete("/:id", deleteTodo)

module.exports = router