import { spawn } from "child_process";

const executePython = (filepath, stdin) => {
    return new Promise((resolve, reject) => {
        const process = spawn('python3', [filepath], { stdio: ['pipe', 'pipe', 'pipe'] });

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

export default executePython;