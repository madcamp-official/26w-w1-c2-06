import express from 'express'
import { authRouter } from './auth/router.ts'
import { handleError, HttpError } from './global/http.ts'
import { meetingRouter } from './meeting/router.ts'
import { placeRouter } from './place/router.ts'
import { recordRouter } from './record/router.ts'
import { statusRouter } from './status/router.ts'

export const app = express()

// 요청은 위에서 아래로 차례대로 지나가요
app.use(express.json())
app.use(authRouter)
app.use(placeRouter)
app.use(statusRouter)
app.use(meetingRouter)
app.use(recordRouter)

// 여기까지 왔으면 맞는 주소가 없었던 거예요
app.use(() => {
  throw new HttpError(404, '없는 주소입니다.')
})
app.use(handleError)
