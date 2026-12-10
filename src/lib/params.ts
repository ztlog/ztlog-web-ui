// 백엔드 목록 페이지 크기(ztlog-core CommonConstants.PAGE_SIZE). 바뀌면 함께 맞출 것.
export const PAGE_SIZE = 5;

// 백엔드 검색어 최대 길이(ztlog-core CommonConstants.SEARCH_PARAM_MAX_SIZE). 넘으면 400을 돌려준다.
export const SEARCH_PARAM_MAX_LENGTH = 100;

// URL의 page 쿼리를 1 이상의 정수로 해석한다. 숫자가 아니거나 1보다 작으면 1(백엔드는 page < 1이면 400).
export const parsePage = (value: string | null): number => {
  const page = Number(value);
  return Number.isInteger(page) && page >= 1 ? page : 1;
};
