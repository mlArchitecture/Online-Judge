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
            if (error) { reject({ error, stderr }); return; }
            resolve(outputPath);
        });
    });
};

const runEXE = (outputPath, stdin) => {
    return new Promise((resolve, reject) => {
        const process = spawn(outputPath, [], { stdio: ['pipe', 'pipe', 'pipe'] });

        let stdout = '';
        let stderr = '';

        process.stdout.on('data', (data) => { stdout += data.toString(); });
        process.stderr.on('data', (data) => { stderr += data.toString(); });

        process.on('close', (code) => {
            if (code !== 0) {
                reject({ error: new Error(`Exited with code ${code}`), stderr });
                return;
            }
            resolve(stdout);
        });

        process.on('error', (err) => { reject({ error: err, stderr }); });

        if (stdin) {
            process.stdin.write(stdin);
        }
        process.stdin.end();
        console.log(stdout);
    });
};

const executeCPP = async (filepath, stdin, code) => {
    const hash = crypto.createHash('md5').update(code).digest('hex');
    let outputPath;
    if (compilationCache.has(hash)) {
        outputPath = compilationCache.get(hash);
    } else {
        outputPath = await compileCPP(filepath);
        compilationCache.set(hash, outputPath);
    }
    return await runEXE(outputPath, stdin);
};

export default executeCPP;