/** 카카오로 로그인했으면 true. 카카오에 연결하기 전이라 늘 실패한다 */
export async function loginWithKakao() {
  await new Promise((resolve) => setTimeout(resolve, 600))
  return false
}
