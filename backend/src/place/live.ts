import type { Response } from 'express'

// 지금 지도를 보고 있는 화면들. 연결을 끊지 않고 두었다가 지도가 바뀌면 알려 줘요 (SSE)
// 참고: 서버가 한 대일 때만 모두에게 전해져요. 여러 대로 늘리면 서버끼리 알리는 방법이 필요해요
const screens = new Set<Response>()

export function addScreen(res: Response) {
  res.writeHead(200, {
    'content-type': 'text/event-stream',
    'cache-control': 'no-cache',
  })
  res.write(': 연결됐어요\n\n')
  screens.add(res)
  res.on('close', () => screens.delete(res))
}

// 누가 무엇을 바꿨는지는 보내지 않아요. 알림을 받은 화면이 지도를 다시 받아 가요
export function tellMapChanged() {
  for (const screen of screens) screen.write('data: changed\n\n')
}

// 시간이 다 돼서 사라지는 사람도 있으니, 아무도 안 눌러도 1분마다 알려요
setInterval(tellMapChanged, 60 * 1000).unref()
