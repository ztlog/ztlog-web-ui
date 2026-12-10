// 백엔드(ztlog-server-release, ztlog-api 모듈) 공통 응답 타입.
// 필드는 백엔드 DTO를 그대로 옮긴 것이다. DTO가 바뀌면 여기도 함께 고친다.

// 날짜 문자열. 백엔드 CommonConstants.DEFAULT_DATETIME_FORMAT('yyyy-MM-dd HH:mm:ss', Asia/Seoul)
export type DateTimeString = string;

// ztlog-core common.dto.Response<T>
// 성공(2xx) 응답만 data를 담는다. 실패 응답은 axios에서 예외로 처리하고 message는 lib/apiError가 꺼낸다.
export type ApiResponse<T> = {
  status: number;
  code: 'SUCCESS' | 'FAIL';
  message: string;
  data: T;
};

// 페이지 목록 응답(ContentListResDto)의 공통 부분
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
