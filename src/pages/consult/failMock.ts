// API가 나올 때까지 실패 화면을 보는 방법. 주소에 ?fail=judge,save 처럼 적으면 처음 한 번만 실패한다
const left = new Set(
  new URLSearchParams(location.search).get('fail')?.split(','),
)

export function failOnce(name: 'judge' | 'save') {
  if (left.delete(name)) throw new Error(`연습용 실패: ${name}`)
}
