import { spawn } from 'child_process';

const runWithInput = (filepath, stdin, timeLimit) => {
    return new Promise((resolve, reject) => {
        const isWin = process.platform === 'win32';
        const cmd = isWin ? 'py' : 'python3';
        const args = isWin ? ['-3', filepath] : [filepath];

        const proc = spawn(cmd, args, { stdio: ['pipe', 'pipe', 'pipe'] });

        let stdout = '';
        let stderr = '';
        let settled = false;
        let timedOut = false;

        const timer = setTimeout(() => {
            timedOut = true;
            proc.kill('SIGKILL');
        }, timeLimit);

        proc.stdout.on('data', (data) => {
            stdout += data.toString();
        });

        proc.stderr.on('data', (data) => {
            stderr += data.toString();
        });

        proc.on('close', (code) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);

            if (timedOut) {
                reject({ verdict: 'TLE', stderr: 'Time limit exceeded' });
                return;
            }

            if (code !== 0) {
                reject({ verdict: 'RE', stderr });
                return;
            }

            resolve(stdout);
        });

        proc.on('error', (err) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            reject({ verdict: 'RE', stderr: err.message });
        });

        if (stdin) proc.stdin.write(stdin);
        proc.stdin.end();
    });
};

const executePythonSubmit = async (user_id,filepath, hiddenTestCases, timeLimit = 3000) => {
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

            if (!isCorrect) {
                return {
                    verdict: 'WA',
                    passed,
                    total: hiddenTestCases.length,
                    error: '',
                    results,
                };
            }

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
    if(passed === hiddenTestCases.length)
    return {
        verdict: passed === hiddenTestCases.length ? 'AC' : 'WA',
        passed,
        total: hiddenTestCases.length,
        results,
    };
};

export default executePythonSubmit;