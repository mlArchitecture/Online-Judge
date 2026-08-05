import generateFile from "../utils/generateFile.js";
import executeCPPSubmit from "../utils/executeCppSubmit.js";
import executePythonSubmit from "../utils/executePySubmit.js";
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import Problem from '../models/problems.js'

const __filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(__filename);

const dirCodes=path.join(dirname, '../outputs');
if (!fs.existsSync(dirCodes)) {
    fs.mkdirSync(dirCodes, { recursive: true });
}

const submitController = async (req, res) => {
    const { user_id, language, code, problemId } = req.body;
    console.log(language, code, problemId);
    try {
        const problem = await Problem.findById(problemId).select('+hiddenTestCases');
        
        if (!problem) {
            return res.status(404).json({ error: 'Problem not found' });
        }

        const filePath = generateFile(language, code);
        const start = process.hrtime.bigint();
        let result;

        if (language === 'python') {
            result = await executePythonSubmit(user_id, filePath, problem.hiddenTestCases, problem.timeLimit);
        } else if (language === 'cpp') {
            result = await executeCPPSubmit(user_id, filePath, code, problem.hiddenTestCases, problem.timeLimit);
        } else {
            return res.status(400).json({ error: `Unsupported language: ${language}` });
        }

        const end = process.hrtime.bigint();
        const execTime = (Number(end - start) / 1e6).toFixed(2);

        res.json({
            verdict: result.verdict,
            passed: result.passed,
            total: result.total,
            execTime,
            error: result.error || null,
        });

    } catch (error) {
        console.error("Execution error:", error);
        res.status(500).json({
            verdict: 'RE',
            error: error.stderr || error.message || "Execution failed",
            execTime: "0"
        });
    }
};
export default submitController;