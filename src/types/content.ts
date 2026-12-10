// 게시물 상세 응답(GET /front/api/v1/contents/{ctntNo})의 data
export type ContentDetail = {
  ctntNo: number;
  title: string;
  body?: string;
  inpDttm?: string;
  updDttm?: string;
  tags?: { tagNo: number; tagName: string }[];
  category?: { cateNo: number; cateNm: string } | null;
};
