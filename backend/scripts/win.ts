// 윈도우에서 쓰는 명령 모음이에요. package.json의 win:db, win:studio, win:test가 이 파일을 불러요.
// 맥에서 쓰는 npm run db, db:studio, test와 하는 일이 같아요.
import { spawn } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

// 프로젝트 폴더 경로에 한글이 있으면 MySQL이 못 켜질 수 있어서, 윈도우에서는 C 드라이브에 따로 둬요
const dataDir = process.platform === 'win32' ? 'C:\\camp-mood-db' : resolve('local-mysql')
const prisma = ['node_modules/prisma/build/index.js']

// 명령 하나를 실행하고 끝날 때까지 기다려요. 실패하면 여기서 멈춰요
function run(command: string, args: string[], env: Record<string, string> = {}) {
  return new Promise<void>((done) => {
    const child = spawn(command, args, {
      stdio: 'inherit',
      env: { ...process.env, ...env },
    })
    // Ctrl+C를 누르면 스스로 정리하고 꺼질 때까지 기다려요. 5초가 지나도 안 꺼지면 강제로 꺼요
    process.once('SIGINT', () => setTimeout(() => child.kill(), 5000))
    child.on('error', (err) => {
      console.error(`실행하지 못했어요: ${command}\n${err.message}`)
      process.exit(1)
    })
    child.on('exit', (code) => (code === 0 ? done() : process.exit(code ?? 1)))
  })
}

// 설치된 MySQL에서 서버 프로그램(mysqld.exe)을 찾아요
function findMysqld() {
  if (process.platform !== 'win32') return 'mysqld'

  const root = join(process.env.ProgramFiles ?? 'C:\\Program Files', 'MySQL')
  const folders = existsSync(root) ? readdirSync(root) : []
  const found = folders
    .map((folder) => join(root, folder, 'bin', 'mysqld.exe'))
    .filter((path) => existsSync(path))
    .sort()
    .at(-1)
  if (found) return found

  console.error('MySQL을 찾지 못했어요. 먼저 설치해 주세요: winget install Oracle.MySQL')
  process.exit(1)
}

// 개발용 DB 켜기. 끄려면 Ctrl+C
async function startDb() {
  const mysqld = findMysqld()

  // mysql.ibd는 준비가 끝나면 생기는 파일이에요. 없으면 처음 켜는 거예요
  if (!existsSync(join(dataDir, 'mysql.ibd'))) {
    console.log('처음이라 DB를 준비해요. 1분쯤 걸릴 수 있어요.')
    await run(mysqld, ['--initialize-insecure', `--datadir=${dataDir}`, '--console'])
  }

  console.log('DB를 켰어요. 이 터미널은 켜 둔 채로 두고, 끄려면 Ctrl+C를 누르세요.')
  await run(mysqld, [
    `--datadir=${dataDir}`,
    '--bind-address=127.0.0.1',
    '--port=3307',
    '--mysqlx=OFF',
    '--console',
  ])
}

// 자동 검사. 시험용 DB(camp_mood_test)만 써서 개발용 DB의 내용은 그대로예요
async function runTests() {
  const env = {
    DATABASE_URL: 'mysql://root@127.0.0.1:3307/camp_mood_test',
    DEV_LOGIN: '1',
  }
  await run(process.execPath, [...prisma, 'migrate', 'deploy'], env)
  // 검사 파일들이 같은 DB를 쓰니까 한 파일씩 차례로 돌려요
  await run(
    process.execPath,
    ['--test', '--test-concurrency=1', 'src/**/*.test.ts'],
    env,
  )
}

const command = process.argv[2]
if (command === 'db') await startDb()
else if (command === 'test') await runTests()
else if (command === 'studio')
  await run(process.execPath, ['--env-file=.env', ...prisma, 'studio'], { TZ: 'UTC' })
else console.error('db, studio, test 중에 하나를 적어 주세요.')
