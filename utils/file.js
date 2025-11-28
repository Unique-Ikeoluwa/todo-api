const path = require("path")
const fs = require("fs").promises

const dataDir = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(process.cwd(), "data")
async function read(fileName) {
    try {
        const file = path.join(dataDir, fileName)
        const data = await fs.readFile(file, "utf8")
        return JSON.parse(data)
    } catch (err) {
        if(err.code === "ENOENT"){
            await fs.writeFile(file, "[]")
            return []
        }
        throw err
    }
}

async function write(fileName, data) {
    const file = path.join(dataDir, fileName)
    await fs.writeFile(file, JSON.stringify(data, null, 2))
}

module.exports = {read, write}