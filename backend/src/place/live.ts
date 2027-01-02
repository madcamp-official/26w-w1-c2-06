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

function send(text: string) {
  for (const screen of screens) screen.write(text)
}

// 지도에 보이는 것만 담아요. 실명과 사용자 번호는 넣지 않아요
type ChangedPerson = {
  classNo: number
  nickname: string
  placeId: string | null // 캠퍼스 밖이면 null
  status: string
  mood: string | null
}

// 한 사람이 바뀌었을 때. 바뀐 내용을 바로 보내서 화면이 지도를 다시 받지 않아도 돼요
export function tellPersonChanged(person: ChangedPerson) {
  send(`event: person\ndata: ${JSON.stringify(person)}\n\n`)
}

// 모임이 바뀌었을 때. 알림을 받은 모임 화면이 다시 받아 가요
export function tellMeetingsChanged() {
  send('event: meetings\ndata: changed\n\n')
}

// 지도를 통째로 다시 받아야 할 때
export function tellMapChanged() {
  send('data: changed\n\n')
}

// 시간이 다 돼서 사라지는 사람도 있으니, 아무도 안 눌러도 1분마다 알려요
setInterval(tellMapChanged, 60 * 1000).unref()
