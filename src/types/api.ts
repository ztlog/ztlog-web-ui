// API 공통 응답 타입. 응답 필드가 바뀌면 여기도 함께 고친다.

// 날짜 문자열 ('yyyy-MM-dd HH:mm:ss', 한국 시간)
export type DateTimeString = string;

// 모든 API 응답을 감싸는 형식
// 성공(2xx) 응답만 data를 담는다. 실패 응답은 axios에서 예외로 처리하고 message는 lib/apiError가 꺼낸다.
export type ApiResponse<T> = {
  status: number;
  code: 'SUCCESS' | 'FAIL';
  message: string;
  data: T;
};

// 페이지 목록 응답의 공통 부분
export type PageList<T> = {
  count: number;
  totalCount: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  hasNext: boolean;
  hasPrevious: boolean;
  list: T[];
};
