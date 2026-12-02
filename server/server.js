import app from "./src/app.js";
import dotenv from "dotenv";
dotenv.config();

const PORT = Number(process.env.PORT);
const HOST = String(process.env.HOST);

if (!HOST || !PORT) {
    throw new Error(`Missing configuration:\ntHOST & PORT are missing.`)
}

app.listen(PORT, HOST, () => {
    console.log(`Server is running on http://${HOST}:${PORT}`)
})

