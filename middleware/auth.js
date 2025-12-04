const jwt = require("jsonwebtoken")

function auth(req, res, next){
    const authHeader = req.headers.authorization
    if(!authHeader){
        return res.status(401).json({message: "Authorization header missing"})
    }
    const [type, token] = authHeader.split(" ")
    if (type !== "Bearer" || !token){
        return res.status(401).json({message: "Invalid authorization format"})
    }
    try{
        const payload = jwt.verify(token, process.env.JWT_SECRET)
        req.user = payload
        next()
    } catch(err){
        return res.status(401).json({message: "Invalid or expired token"})
    }
}

module.exports = auth