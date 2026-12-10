import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { FlatCompat } from '@eslint/eslintrc';

const __dirname = dirname(fileURLToPath(import.meta.url));

// eslint-config-next 15는 eslintrc 형식이라 FlatCompat으로 변환해서 쓴다.
// eslint-config-next 15의 peerDependencies가 eslint ^9까지라 eslint는 9를 유지한다.
const compat = new FlatCompat({ baseDirectory: __dirname });

const eslintConfig = [
  {
    // next.config.js는 Node가 직접 읽는 CommonJS 설정 파일이라 require()를 쓴다.
    ignores: ['.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'next.config.js'],
  },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    rules: {
      // Pages Router(_document.js)용 규칙. App Router의 루트 layout은 모든 페이지에 적용되므로 해당하지 않는다.
      '@next/next/no-page-custom-font': 'off',
    },
  },
];

export default eslintConfig;
