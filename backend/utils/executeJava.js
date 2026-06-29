import fs from "fs";
import path from "path";
import { exec, spawn } from "child_process";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const outDir = path.join(__dirname, '../outputs');

if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
}

const compileJava = (filepath) => {
    return new Promise((resolve, reject) => {
        exec(`javac "${filepath}" -d "${outDir}"`, (error, stdout, stderr) => {
            if (error) { reject({ error, stderr }); return; }
            resolve();
        });
    });
};

const executeJava = async (filepath, stdin) => {
    const className = path.basename(filepath, ".java");

    await compileJava(filepath);

    return new Promise((resolve, reject) => {
        const process = spawn('java', ['-cp', outDir, className], { stdio: ['pipe', 'pipe', 'pipe'] });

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

        if (stdin) process.stdin.write(stdin);
        process.stdin.end();
    });
};

export default executeJava;