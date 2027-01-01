import { app } from './app.ts'

const port = Number(process.env.PORT ?? 3000)
app.listen(port, (err) => {
  if (err) throw err // 이미 다른 서버가 이 포트를 쓰고 있을 때 등
  console.log(`서버가 켜졌어요: http://localhost:${port}`)
})
