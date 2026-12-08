const path = require('path');

const isDev = process.env.NODE_ENV !== 'production';

// API를 다른 출처로 직접 호출하는 경우(로컬 .env에서 http://localhost:8086/... 등)에만 그 출처를 connect-src에 추가한다.
// 운영(Docker) 빌드는 /front/api/v1 프록시를 쓰므로 'self'로 충분하다.
const apiOrigin = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_BE_API_URL || '').origin;
  } catch {
    return '';
  }
})();

// 본문 이미지 출처. 어드민 에디터가 S3 업로드 API(/admin/api/v1/file/upload)로 올린 이미지의 URL이 본문에 들어간다.
// 버킷·리전·CDN이 바뀌면 빌드 시 IMAGE_ORIGINS(공백 구분, 여러 개 가능)로 덮어쓴다. headers()는 빌드 시점에 고정되므로 런타임 env로는 바뀌지 않는다.
// 어드민(ztlog-web-console) next.config.js의 img-src와 같은 값을 유지할 것.
const IMAGE_ORIGINS = process.env.IMAGE_ORIGINS || 'https://ztlog-s3-bucket.s3.ap-northeast-2.amazonaws.com';

// Google Analytics(gtag) 수집 요청 출처. Google Signals가 켜져 있으면 doubleclick·google.com으로도 전송한다.
const GA = [
  'https://*.google-analytics.com',
  'https://analytics.google.com',
  'https://*.analytics.google.com',
  'https://*.googletagmanager.com',
  'https://*.g.doubleclick.net',
  'https://www.google.com',
].join(' ');

const csp = [
  "default-src 'self'",
  // 'unsafe-inline': Next.js 인라인 부트스트랩 스크립트, layout.tsx의 테마 초기화·GA 초기화 스크립트
  // 'unsafe-eval': 개발 서버(HMR/React Refresh)에서만 필요
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://www.googletagmanager.com`,
  // Bootstrap CDN, Google Fonts CSS, NanumSquareNeo CSS
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net",
  "font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net",
  // 본문 이미지(IMAGE_ORIGINS)와 GA 픽셀만 허용한다. 그 외 외부 이미지 URL은 차단된다.
  // GA(Google Signals)는 방문자 국가의 google.<TLD>로 픽셀을 보낸다. 한국 도메인만 허용하고, 다른 국가는 이 픽셀만 차단된다(수집 자체는 정상).
  `img-src 'self' data: blob: ${IMAGE_ORIGINS} ${GA} https://www.google.co.kr`,
  `connect-src 'self'${apiOrigin ? ` ${apiOrigin}` : ''} ${GA}`,
  // Giscus 댓글 위젯
  'frame-src https://giscus.app',
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  outputFileTracingRoot: path.join(__dirname),
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

module.exports = nextConfig;
