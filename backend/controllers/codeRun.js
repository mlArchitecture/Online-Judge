import generateFile from "../utils/generateFile.js";
import executeCPP from "../utils/executeCpp.js";
import executeJava from "../utils/executeJava.js";
import executePython from "../utils/executePy.js";
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(__filename);

const dirCodes=path.join(dirname, '../outputs');
if (!fs.existsSync(dirCodes)) {
    fs.mkdirSync(dirCodes, { recursive: true });
}

const runController = async (req, res) => {
    const { language, code, stdin } = req.body;
    
    try {
        const filePath = generateFile(language, code);
        console.log(filePath);
        let stdout;
        const start = process.hrtime.bigint();

        if (language === 'python') {
            stdout = await executePython(filePath, stdin, code);
        } else if (language === 'java') {
            const javaPath = path.join(dirCodes, 'Main.java');
            stdout = await executeJava(javaPath, stdin, code);
        } else if (language === 'cpp') {
            stdout = await executeCPP(filePath, stdin, code);
        } else {
            return res.status(400).json({ error: `Unsupported language: ${language}` });
        }

        const end = process.hrtime.bigint();
        const execTime = (Number(end - start) / 1e6).toFixed(2);
        res.json({ filePath, stdout, execTime });

    } catch (error) {
        console.error("Execution error:", error);
        res.status(500).json({ 
            stdout: error.stderr || error.message || "Execution failed",
            execTime: "0"
        });
    }
};
export default runController;