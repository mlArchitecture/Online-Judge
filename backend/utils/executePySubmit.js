import { spawn } from 'child_process';
import { fileURLToPath } from 'url';

const runWithInput = (filepath, stdin, timeLimit) => {
    return new Promise((resolve, reject) => {
        const proc = spawn('python3', [filepath], { stdio: ['pipe', 'pipe', 'pipe'] });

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

const executePythonSubmit = async (filepath, hiddenTestCases, timeLimit = 3000) => {
    const results = [];
    let passed = 0;

    for (let i = 0; i < hiddenTestCases.length; i++) {
        const { input, output: expectedOutput } = hiddenTestCases[i];

        try {
            const actualOutput = await runWithInput(filepath, input, timeLimit);
            const isCorrect = actualOutput.trim() === expectedOutput.trim();

            if (isCorrect) passed++;

            results.push({
                tc: i + 1,
                passed: isCorrect,
                verdict: isCorrect ? 'AC' : 'WA',
            });

        } catch (err) {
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

export default executePythonSubmit;