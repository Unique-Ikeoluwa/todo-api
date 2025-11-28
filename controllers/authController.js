const bcrypt = require("bcryptjs")
const { v4: uuidv4 } = require("uuid")
const { read, write } = require("../utils/file")
const jwt = require("jsonwebtoken")

const USERS_FILE = "users.json"

const createToken = (payload) => {
    return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN ||  "1h" })
}
async function register(req, res, next) {
    try {
        const { email, username, password } = req.body
        if(!email || !username || !password){
           return res.status(401).json({message: "All fields are required"})
        }
        const users = await read(USERS_FILE)
        const existingUser = users.find(user => user.email === email)
        if (existingUser){
           return res.status(401).json({message: "User already exist"})
        }
        const hashedPassword = await bcrypt.hash(password, 10)
        const newUser = {
            id: uuidv4(),
            email,
            username,
            password: hashedPassword,
            createdAt: new Date().toISOString()
        }
        users.push(newUser)
        await write(USERS_FILE, users)
        const payload = {id: newUser.id, username: newUser.username}
        const token = createToken(payload)
        res.status(201).json({user: payload, token})
    } catch (err) {
        next(err)
    }
}

async function login(req, res, next) {
    try{
        const { email, password } = req.body
        if(!email || !password){
           return res.status(401).json({message: "All fields required"})
        }
        const users = await read(USERS_FILE)
        const validUser = users.find(user => user.email === email)
        if (!validUser){
            return res.status(401).json({message: "User doesn't exist"})
        }
        const validPassword = await bcrypt.compare(password, validUser.password)
        if(!validPassword){
            return res.status(401).json({message: "Password is incorrect"})
        }
        const payload = {id: validUser.id, username: validUser.username}
        const token = createToken(payload)
        res.status(201).json({user: payload, token})
    }
    catch(err){
        next(err)
    }
}
module.exports = { register, login}