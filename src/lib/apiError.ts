import axios from 'axios';

// 응답 자체를 받지 못한 경우(브라우저 네트워크 끊김 등)에만 쓰는 문구. 프록시의 연결 실패(502) 문구와 같다.
const NO_RESPONSE_MESSAGE = '서버에 연결할 수 없습니다.';

// 오류 문구는 백엔드(또는 /front/api/v1 프록시)가 응답 본문의 message로 내려준 값을 그대로 보여준다.
export const getErrorMessage = (error: unknown): string => {
  const message = axios.isAxiosError(error) ? error.response?.data?.message : undefined;
  return typeof message === 'string' && message.trim() ? message : NO_RESPONSE_MESSAGE;
};
