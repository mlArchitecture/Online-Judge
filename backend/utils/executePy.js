import { spawn } from "child_process";

const executePython = (filepath, stdin) => {
    return new Promise((resolve, reject) => {
        const isWin = process.platform === 'win32';
        const cmd = isWin ? 'py' : 'python3';
        const args = isWin ? ['-3', filepath] : [filepath];

        const proc = spawn(cmd, args, { stdio: ['pipe', 'pipe', 'pipe'] });

        let stdout = '';
        let stderr = '';

        proc.stdout.on('data', (data) => { stdout += data.toString(); });
        proc.stderr.on('data', (data) => { stderr += data.toString(); });

        proc.on('close', (code) => {
            if (code !== 0) {
                reject({ error: new Error(`Exited with code ${code}`), stderr });
                return;
            }
            resolve(stdout);
        });

        proc.on('error', (err) => { reject({ error: err, stderr }); });

        if (stdin) proc.stdin.write(stdin);
        proc.stdin.end();
    });
};

export default executePython;