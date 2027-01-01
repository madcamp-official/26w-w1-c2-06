import type { Mood } from './moodList'

type Props = {
  mood: Mood
  characterSize: { width: number; height: number }
  ratio: number // 캐릭터 너비에 대한 이모티콘의 크기
}

// 캐릭터 머리 오른쪽에 뜨는 이모티콘. 캐릭터의 발밑 가운데가 (0, 0)이에요.
export default function MoodBadge({ mood, characterSize, ratio }: Props) {
  const { width, height } = characterSize
  const size = width * ratio

  return (
    <image
      href={`/assets/moods/${mood}.svg`}
      x={width * 0.24}
      y={-height - size * 0.1}
      width={size}
      height={size}
    />
  )
}
