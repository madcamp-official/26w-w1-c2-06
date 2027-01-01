// 글자 크기 15일 때의 대략적인 너비.
// 한글은 넓고 영어, 숫자, 띄어쓰기는 좁아서 따로 계산해요.
export function textWidth(text: string) {
  return [...text].reduce((sum, char) => sum + (/[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(char) ? 15 : 9), 0)
}
