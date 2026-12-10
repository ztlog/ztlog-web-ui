// 분류 목록 응답 타입(GET /categories → CategoryResDto[]). 백엔드 DTO를 그대로 옮겼다.
import type { DateTimeString } from './api';

export type Category = {
  cateNo: number;
  cateNm: string;
  cateDepth: number;
  dispOrd: number;
  // 이 분류에 속한 게시물 수
  ctntCount: number;
  useYn: 'Y' | 'N';
  inpUser: string;
  updDttm: DateTimeString;
  // 하위 분류. 없으면 빈 배열
  categories: Category[];
};
