import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { tmpdir } from 'os';
import { v4 as uuidv4 } from 'uuid';

const TIMEOUT_MS = 5000; // 5 second time limit

// Language config: maps frontend language name → binary + file extension
const LANG_MAP = {
  python: {
    bin: process.platform === 'win32' ? 'python' : 'python3',
    ext: '.py',
  },
  javascript: {
    bin: 'node',
    ext: '.js',
  },
};

export const runCode = (req, res) => {
  const { language = '', code = '', input = '' } = req.body;

  if (!code.trim()) {
    return res.json({ output: '', error: 'No code provided.' });
  }

  const lang = language.toLowerCase().trim();
  const config = LANG_MAP[lang];

  if (!config) {
    return res.json({
      output: '',
      error: `Language "${language}" is not supported yet.\nSupported: Python, JavaScript`,
    });
  }

  // Write code to a temp file
  const fileId = uuidv4();
  const filePath = path.join(tmpdir(), `${fileId}${config.ext}`);

  try {
    fs.writeFileSync(filePath, code, 'utf8');
  } catch (err) {
    return res.status(500).json({ output: '', error: `Could not write temp file: ${err.message}` });
  }

  let stdout = '';
  let stderr = '';
  let responded = false;

  const cleanup = () => {
    try { fs.unlinkSync(filePath); } catch {}
  };

  const respond = (output, error) => {
    if (!responded) {
      responded = true;
      cleanup();
      return res.json({ output, error });
    }
  };

  // Spawn the process
  const child = spawn(config.bin, [filePath], {
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  // Kill after timeout
  const timer = setTimeout(() => {
    child.kill('SIGKILL');
    respond('', 'Time Limit Exceeded (5 seconds)');
  }, TIMEOUT_MS);

  // Feed stdin input if any
  child.stdin.on('error', () => {}); // silence EPIPE if process exits early
  if (input) {
    child.stdin.write(input);
  }
  child.stdin.end();

  child.stdout.on('data', (d) => { stdout += d.toString(); });
  child.stderr.on('data', (d) => { stderr += d.toString(); });

  child.on('close', () => {
    clearTimeout(timer);
    respond(stdout, stderr);
  });

  child.on('error', (err) => {
    clearTimeout(timer);
    respond('', `Execution failed: ${err.message}\n\nIs "${config.bin}" installed and available in PATH?`);
  });
};
