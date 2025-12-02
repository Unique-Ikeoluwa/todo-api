const bcrypt = require("bcryptjs")
const { v4: uuidv4 } = require("uuid")
const { read, write } = require("../utils/file")

const TODOS_FILE = "todos.json"

async function getTodo(req, res, next) {
    try{
        const todos = await read(TODOS_FILE)
        const userTodos = todos.filter(usertodo => usertodo.userId === req.user.id);
        if (userTodos < 1){
            return res.status(201).json({data: []})
        }
        res.status(201).json({ userTodos })
    } catch (err){
        next(err)
    }
}

async function createTodo(req, res, next) {
    try {
        const { title, description, dueDate, priority } = req.body
        if(!title || !description || !dueDate || !priority){
           return res.status(401).json({message: "All fields are required"})
        }
        const todos = await read(TODOS_FILE)
        const newTodo = {
            id: uuidv4(),
            userId: req.user.id,
            title,
            description,
            dueDate,
            priority,
            createdAt: new Date().toISOString(),
            completed: false
        }
        todos.push(newTodo)
        await write(TODOS_FILE, todos)
        res.status(201).json({message: "A new todo created successfully"})
    } catch (err) {
        next(err)
    }
}

async function getTodobyId(req, res, next) {
    try {
        const { id } = req.params
        const todos = await read(TODOS_FILE);
        const eachTodo = todos.find(todo => todo.userId === req.user.id && todo.id === id );
        if(!eachTodo){
            return res.status(404).json({message: "No todo found"})
        }
        res.status(200).json({ data: eachTodo })
    } catch(err){
        next(err)
    }
}

async function updateTodo(req, res, next) {
   try{
        const { id } = req.params
        const {title, description, dueDate, priority, completed } = req.body
        if(Object.keys(req.body).length < 1){
            return res.status(401).json({message: "No field to update"})
        }
        if(completed !== undefined && typeof completed !== "boolean"){
            return res.status(401).json({message: "Invalid format: It can either be true or false"})
        }
        const todos = await read(TODOS_FILE)
        const todoIndex = todos.findIndex(todo => todo.userId === req.user.id && todo.id === id);
        if (todoIndex === -1){
            return res.status(404).json({message: "no todo found"})
        }
        if(title !== undefined) todos[todoIndex].title = title
        if(description !== undefined) todos[todoIndex].description = description
        if(dueDate !== undefined) todos[todoIndex].dueDate = dueDate
        if(priority !== undefined) todos[todoIndex].priority = priority
        if(completed !== undefined) todos[todoIndex].completed = Boolean(completed)
        todos[todoIndex].updatedAt = new Date().toISOString()
        await write(TODOS_FILE, todos)
        res.status(200).json({data: todos[todoIndex]})
    }
    catch(err){
        next(err)
    } 
}
async function fullTodoUpdate(req, res, next) {
    try{
        const { id } = req.params
        const { title, description, dueDate, priority } = req.body
        if(!title || !description || !dueDate || !priority){
           return res.status(401).json({message: "All fields required"})
        }
        const todos = await read(TODOS_FILE)
        const todoIndex = todos.findIndex(todo => todo.userId === req.user.id && todo.id === id);
        if (todoIndex === -1){
            return res.status(404).json({message: "no todo found"})
        }
        const usertodo = todos[todoIndex];
        usertodo.title = title
        usertodo.description = description
        usertodo.dueDate = dueDate
        usertodo.priority = priority
        usertodo.updatedAt = new Date().toISOString()
        await write(TODOS_FILE, todos)
        res.status(200).json({data: usertodo})
    }
    catch(err){
        next(err)
    }
}

// async function fullTodoUpdate(req, res, next) {
//     try{
//         const { id } = req.params
//         const { title, description, dueDate, priority } = req.body
//         if(!title || !description || !dueDate || !priority){
//            return res.status(401).json({message: "All fields required"})
//         }
//         const todos = await read(TODOS_FILE)
//         const todoIndex = todos.findIndex(todo => todo.userId === req.user.id && todo.id === id);
//         if (todoIndex === -1){
//             return res.status(404).json({message: "no todo found"})
//         }
//         todos[todoIndex] = {...todos[todoIndex], title, description, dueDate, priority, updatedAt: new Date().toISOString()}
//         await write(TODOS_FILE, todos)
//         res.status(200).json({data: todos[todoIndex]})
//     }
//     catch(err){
//         next(err)
//     }
// }

async function deleteTodo(req, res, next) {
    try{
        const {id} = req.params
        const todos = await read(TODOS_FILE)
        const idx = todos.findIndex(todo => todo.id === id && todo.userId === req.user.id)
        const deletedTodo = todos.splice(idx, 1)
        await write(TODOS_FILE, todos)
        res.status(200).json({message: "Todo deleted successfully", data: deletedTodo})
    } catch(err){
        next(err)
    }
}

// async function deleteTodo(req, res, next) {
//     try{
//         const {id} = req.params
//         const todos = await read(TODOS_FILE)
//         const newTodos = todos.filter(todo => !(todo.id === id && todo.userId === req.user.id))
//         if(newTodos.length === todos.length){
//             return res.status(404).json({message: "No todo found"})
//         }
//         await write(TODOS_FILE, newTodos)
//         res.status(200).json({message: "Todo deleted successfully"})
//     } catch(err){
//         next(err)
//     }
// }
module.exports = { getTodo, createTodo, getTodobyId, fullTodoUpdate, updateTodo, deleteTodo}