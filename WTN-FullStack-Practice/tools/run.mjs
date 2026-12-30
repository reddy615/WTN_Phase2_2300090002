// Local launcher for Windows, macOS and Linux. Requires Node 22.12+, Maven and a JDK.
import { spawn, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, writeFileSync, readFileSync, mkdirSync, openSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const mode = process.argv[2] || 'demo',
  win = process.platform === 'win32',
  kids = [];
if (!['demo', 'full', 'basic', 'init', 'angular', 'seed', 'verify'].includes(mode))
  throw Error('Use demo, full, basic, init, angular, seed or verify');
if (!existsSync('.env')) {
  const names = [
    'LAB_JWT_SECRET',
    'ADMIN_PASSWORD',
    'FACULTY_PASSWORD',
    'STUDENT_PASSWORD',
    'MYSQL_ROOT_PASSWORD',
    'MYSQL_PASSWORD',
  ];
  writeFileSync(
    '.env',
    names
      .map((k) => k + '=' + randomBytes(k === 'LAB_JWT_SECRET' ? 32 : 9).toString('hex'))
      .join('\n') + '\n',
    { mode: 0o600, flag: 'wx' },
  );
}
for (const line of readFileSync('.env', 'utf8').split(/\r?\n/)) {
  const i = line.indexOf('=');
  if (i > 0 && !line.startsWith('#')) process.env[line.slice(0, i)] = line.slice(i + 1);
}
if (mode === 'init') {
  console.log('Local settings ready in .env');
  process.exit(0);
}
const runtime = '.runtime';
mkdirSync(runtime, { recursive: true });
function run(cmd, args, cwd = '.') {
  const r = spawnSync(cmd, args, { cwd, stdio: 'inherit', shell: win });
  if (r.error || r.status !== 0)
    throw Error(
      'Could not run ' + cmd + ' ' + args.join(' ') + '. Check the output above and your PATH.',
    );
}
function stop() {
  for (const kid of kids)
    if (kid.exitCode === null) {
      if (win) spawnSync('taskkill', ['/pid', String(kid.pid), '/T', '/F'], { stdio: 'ignore' });
      else kid.kill('SIGTERM');
    }
}
process.on('SIGINT', () => {
  stop();
  process.exit(0);
});
process.on('SIGTERM', () => {
  stop();
  process.exit(0);
});
async function ready(url, expected) {
  for (let i = 0; i < 150; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(1800) });
      await res.text();
      if (expected.includes(res.status)) return;
    } catch {}
    await pause(1000);
  }
  throw Error('Timed out at ' + url + '. Check .runtime logs and port conflicts.');
}
async function start(name, db) {
  const jar = 'backend/' + name + '/target/' + name + '-1.0.0-exec.jar';
  if (!existsSync(jar)) throw Error('Missing ' + jar);
  const log = openSync(runtime + '/' + name + '.log', 'w');
  const args = [
    '-Xms48m',
    '-Xmx384m',
    '-Deureka.instance.ip-address=127.0.0.1',
    '-jar',
    jar,
    '--server.address=127.0.0.1',
  ];
  if (name === 'monolith') args.push('--server.servlet.context-path=/api');
  const env = { ...process.env };
  if (db)
    Object.assign(env, {
      SPRING_DATASOURCE_URL:
        'jdbc:mysql://127.0.0.1:3306/' + db + '?allowPublicKeyRetrieval=true&useSSL=false',
      SPRING_DATASOURCE_USERNAME: 'campus',
      SPRING_DATASOURCE_PASSWORD: env.MYSQL_PASSWORD,
      LAB_KAFKA: 'true',
      SPRING_JPA_HIBERNATE_DDL_AUTO: 'validate',
    });
  console.log('Starting ' + name);
  const kid = spawn('java', args, { env, stdio: ['ignore', log, log] });
  kids.push(kid);
  kid.on('error', (e) => console.error(e.message));
  kid.on('exit', (code) => {
    if (code) console.log(name + ' stopped. See .runtime/' + name + '.log');
  });
  writeFileSync(runtime + '/' + name + '.pid', String(kid.pid));
}
function frontend(folder) {
  if (!existsSync(path.join(folder, 'node_modules')))
    run('npm', ['ci', '--no-audit', '--no-fund'], folder);
  const proc = spawn('npm', folder === 'react' ? ['run', 'dev'] : ['start'], {
    cwd: folder,
    stdio: 'inherit',
    shell: win,
  });
  kids.push(proc);
  proc.on('exit', () => stop());
}
try {
  if (mode === 'seed' || mode === 'verify') {
    run('node', mode === 'verify' ? ['tools/check.mjs','--full'] : ['tools/check.mjs']);
    process.exit(0);
  }
  if (mode === 'angular') frontend('angular');
  else {
    if (!process.argv.includes('--built'))
      run(
        'mvn',
        mode === 'basic' ? ['-pl', 'rest-basics', '-am', 'package'] : ['package'],
        'backend',
      );
    if (mode === 'basic') {
      await start('rest-basics');
      await ready('http://127.0.0.1:8090/students', [200]);
      console.log('Ready at http://localhost:8090/students. Stop with Ctrl+C.');
    } else {
      if (mode === 'full') {
        if (!process.argv.includes('--external')) run('docker', ['compose', 'up', '-d', '--wait']);
        await start('eureka-server');
        await ready('http://127.0.0.1:8761/', [200]);
        await start('course-service', 'coursedb');
        await start('student-service', 'studentdb');
        await start('marks-service', 'marksdb');
        await start('api-gateway');
      } else await start('monolith');
      for (const resource of ['students', 'marks', 'courses'])
        await ready('http://127.0.0.1:8080/api/' + resource, [401]);
      console.log(
        'API ready. Usernames are admin, faculty and student. Passwords are in your local .env file.',
      );
      console.log(
        'Use node tools/run.mjs seed in another terminal to add sample data. Ctrl+C stops the Java apps and frontend.',
      );
      frontend('react');
    }
  }
} catch (e) {
  console.error(e.message);
  stop();
  process.exitCode = 1;
}
