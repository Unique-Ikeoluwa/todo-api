const jwt = require("jsonwebtoken")
const bcrypt = require("bcryptjs")
const { v4: uuidv4 } = require("uuid")
const { read, write } = require("../utils/file");


const USERS_FILE = "users.json";
function createToken(payload){
    return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "1h" })
}

async function register(req, res, next) {
    try {
        const { email, username, password } = req.body;
        if (!email || !username || !password){
            return res.status(400).json({message: "All fields required"})
        }
        const users = await read(USERS_FILE);
        const existingUser = users.find(user => user.email === email);
        const userName = username.toLowerCase()
        const existingUsername = users.find(user => user.username === userName)
        if(existingUser){
            return res.status(409).json({message: "This user already exist"})
        }
        if(existingUsername){
            return res.status(409).json({message: "This username is taken"})
        }
        if (password.length < 7){
            return res.status(409).json({ message: "Password is too weak/short" });
        }
        const hashedPassword = await bcrypt.hash(password, 10)
        const newUser = {
            id: uuidv4(),
            email,
            username: userName,
            password: hashedPassword,
            createdAt: new Date().toISOString()
        }
        users.push(newUser)
        await write(USERS_FILE, users)
        const payload = {id: newUser.id, username: newUser.username}
        const token = createToken(payload)
        res.status(201).json({ user: {username: newUser.username, email: newUser.email}, token})
    } catch (err){
        next(err)
    }
}
async function login(req, res, next) {
    try{
        const { email, password } = req.body;
        if(!email || !password){
            return res.status(400).json({ message: "All fields required"})
        }
        const users = await read(USERS_FILE)
        const validUser = users.find(user => user.email === email)
        if (!validUser){
            return res.status(401).json({message: "Invalid user"})
        }
        const validPassword = await bcrypt.compare(password, validUser.password);
        if(!validPassword){
            return res.status(401).json({message: "Password is incorrect"})
        }
        const payload = {id: validUser.id, username: validUser.username}
        const token = createToken(payload)
        res.status(200).json({ message: "Login successful", token})
    } catch(err){
        next(err)
    }
}

module.exports = { register, login }