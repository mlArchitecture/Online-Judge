import fs from 'fs';
import path from 'path';
import { exec, spawn } from 'child_process';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const outDir = path.join(__dirname, '../outputs');
if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
}

const compilationCache = new Map();

const compileCPP = (filepath) => {
    const jobId = path.basename(filepath).split('.')[0];
    const outputPath = path.join(outDir, jobId);
    return new Promise((resolve, reject) => {
        exec(`g++ ${filepath} -o ${outputPath}`, (error, stdout, stderr) => {
            if (error) { reject({ error, stderr, verdict: 'CE' }); return; }
            resolve(outputPath);
        });
    });
};

const runWithInput = (outputPath, stdin, timeLimit) => {
    return new Promise((resolve, reject) => {
        const proc = spawn(outputPath, [], { stdio: ['pipe', 'pipe', 'pipe'] });

        let stdout = '';
        let stderr = '';
        let timedOut = false;

        const timer = setTimeout(() => {
            timedOut = true;
            proc.kill('SIGKILL');
            reject({ verdict: 'TLE', stderr: 'Time limit exceeded' });
        }, timeLimit);

        proc.stdout.on('data', (data) => { stdout += data.toString(); });
        proc.stderr.on('data', (data) => { stderr += data.toString(); });

        proc.on('close', (code) => {
            clearTimeout(timer);
            if (timedOut) return;
            if (code !== 0) {
                reject({ verdict: 'RE', stderr });
                return;
            }
            resolve(stdout);
        });

        proc.on('error', (err) => {
            clearTimeout(timer);
            reject({ verdict: 'RE', stderr: err.message });
        });

        if (stdin) proc.stdin.write(stdin);
        proc.stdin.end();
    });
};

const executeCPPSubmit = async (filepath, code, hiddenTestCases, timeLimit = 2000) => {
    // Step 1: Compile (with cache)
    let outputPath;
    const hash = crypto.createHash('md5').update(code).digest('hex');

    try {
        if (compilationCache.has(hash)) {
            outputPath = compilationCache.get(hash);
        } else {
            outputPath = await compileCPP(filepath);
            compilationCache.set(hash, outputPath);
        }
    } catch (err) {
        return {
            verdict: 'CE',
            passed: 0,
            total: hiddenTestCases.length,
            error: err.stderr || 'Compilation failed',
            results: [],
        };
    }

    // Step 2: Run each test case sequentially
    let passed = 0;
    const results = [];

    for (let i = 0; i < hiddenTestCases.length; i++) {
        const { input, output: expectedOutput } = hiddenTestCases[i];

        try {
            const actualOutput = await runWithInput(outputPath, input, timeLimit);
            const isCorrect = actualOutput.trim() === expectedOutput.trim();

            if (isCorrect) passed++;

            results.push({
                tc: i + 1,
                passed: isCorrect,
                verdict: isCorrect ? 'AC' : 'WA',
            });

        } catch (err) {
            // TLE or RE — stop early
            results.push({
                tc: i + 1,
                passed: false,
                verdict: err.verdict || 'RE',
            });

            return {
                verdict: err.verdict || 'RE',
                passed,
                total: hiddenTestCases.length,
                error: err.stderr || '',
                results,
            };
        }
    }

    return {
        verdict: passed === hiddenTestCases.length ? 'AC' : 'WA',
        passed,
        total: hiddenTestCases.length,
        results,
    };
};

export default executeCPPSubmit;