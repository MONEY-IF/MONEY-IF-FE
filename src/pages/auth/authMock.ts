// 로그인 API에 연결하기 전까지 쓰는 가짜 요청. 공통 요청 함수(#85)가 들어오면 바꾼다.
const wait = () => new Promise((resolve) => setTimeout(resolve, 600))

/** 이메일과 비밀번호가 맞으면 true. 비밀번호가 moa12345일 때만 맞다고 한다 */
export async function login(_email: string, password: string) {
  await wait()
  return password === 'moa12345'
}

/** 카카오로 로그인했으면 true. 카카오에 연결하기 전이라 늘 실패한다 */
export async function loginWithKakao() {
  await wait()
  return false
}
