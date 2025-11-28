require("dotenv").config()
const express = require("express")
const app = express()
const authRoutes = require("./routes/auth")

const port = process.env.PORT || 3000

app.use(express.json())

app.get("/", (req, res) => {
    res.json({ok: true, message: "Todos api is on"})
})

app.use("/api/auth", authRoutes)

app.listen(port, () => {
    console.log(`Server is running at port ${port}`)
})
