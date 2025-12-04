require("dotenv").config()
const express = require("express")
const app = express()
const authRoutes = require("./routes/auth")
const todosRoutes = require("./routes/todos")
const errorHandler = require("./middleware/errorHandler")

const port = process.env.PORT || 3000

app.use(express.json())

app.get("/", (req, res) => {
    res.json({ok: true, message: "Todos api is on"})
})

app.use("/api/auth", authRoutes)
app.use("/api/todos", todosRoutes)

app.use(errorHandler)

app.listen(port, () => {
    console.log(`Server is running at port ${port}`)
})
 "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjgyODI3ZWY5LWFkMjktNDU0NC1hODJjLWJiYzEyYTUwYjI4ZiIsInVzZXJuYW1lIjoidW5pcXVlIiwiaWF0IjoxNzY0ODQ2NjE2LCJleHAiOjE3NjQ4NTAyMTZ9.7aLgW5GZiVF1LU_9wqYulHBq5LM4ZkAT2T7fPUYAB9A"