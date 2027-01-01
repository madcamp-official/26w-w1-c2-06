import type { ErrorRequestHandler, Response } from 'express'

// 우리가 일부러 내는 에러. message는 화면에 그대로 보여도 돼요.
export class HttpError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

// 성공 응답. 모든 응답은 status, message, data 모양이에요.
export function sendOk(res: Response, message: string, data: unknown = null) {
  res.json({ status: 200, message, data })
}

// 어디서 에러가 나든 마지막에 여기로 와요
export const handleError: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ status: err.status, message: err.message })
    return
  }

  // 보낸 JSON의 괄호나 따옴표가 틀렸을 때
  if (err.type === 'entity.parse.failed') {
    res.status(400).json({ status: 400, message: 'JSON 형식이 올바르지 않습니다.' })
    return
  }

  // 예상 못 한 에러. 자세한 내용은 화면에 보내지 않고 서버에만 남겨요.
  console.error(err)
  res.status(500).json({ status: 500, message: '서버에 문제가 생겼습니다.' })
}
