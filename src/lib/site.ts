export const SITE_URL = 'https://ztlog.io';
export const SITE_NAME = 'ztlog.io';

// 서버(사이트맵·메타데이터)에서 백엔드를 직접 호출할 때 쓰는 주소. 실행 환경에서 주입된다.
export const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8086';

// 백엔드 날짜는 시간대 없는 한국 시간(yyyy-MM-dd HH:mm:ss)이므로 +09:00으로 해석한다.
export const parseKstDate = (value?: string): Date | undefined => {
  if (!value) return undefined;
  const date = new Date(`${value.replace(' ', 'T')}+09:00`);
  return Number.isNaN(date.getTime()) ? undefined : date;
};
