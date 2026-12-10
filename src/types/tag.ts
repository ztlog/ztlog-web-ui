// 태그 목록 응답 타입(GET /tags → TagResDto[]). 백엔드 DTO를 그대로 옮겼다.
export type Tag = {
  tagNo: number;
  tagName: string;
  // 이 태그가 붙은 게시물 수
  count: number;
};
