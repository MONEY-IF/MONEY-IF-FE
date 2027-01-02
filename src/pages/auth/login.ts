import { api, ApiError, setAccessToken } from '../../api/client.ts'

/** wrong 이메일이나 비밀번호가 틀림, kakao 카카오로 가입한 계정, offline 서버에 닿지 못함, server 서버 문제 */
export type LoginResult = 'ok' | 'wrong' | 'kakao' | 'offline' | 'server'

/** 이메일로 로그인한다. 성공하면 받은 토큰을 보관한다 */
export async function login(
  email: string,
  password: string,
): Promise<LoginResult> {
  try {
    const { accessToken } = await api<{ accessToken: string }>(
      '/api/auth/login',
      { method: 'POST', body: { email, password } },
    )
    setAccessToken(accessToken)
    return 'ok'
  } catch (error) {
    if (!(error instanceof ApiError)) throw error
    if (error.code === 'AUTH_401_6') return 'kakao'
    // 400은 이메일 모양이 아닐 때다
    if (error.code === 'AUTH_401_4' || error.status === 400) return 'wrong'
    return error.status === 0 ? 'offline' : 'server'
  }
}
