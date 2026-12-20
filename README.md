# kdogu-kr-utils

의존성 0개의 한국형 실무 유틸리티 TypeScript 함수 모음입니다.

- **사업자등록번호 10자리 체크섬 검증** (`validateBusinessNumber`)
- **숫자 금액 → 일금 한글·한자 공식 표기 변환** (`formatKoreanMoney`)

> 웹에서 로그인·설치 없이 바로 써보기: **[K도구 사업자번호·금액변환·영수증](https://kdogu.com/tools/biz-number-won-helper/)**  
> 전체 한국형 생활금융·세무·서류 도구 허브: **[K도구 (kdogu.com)](https://kdogu.com/)**

## 사용 예시

```ts
import { validateBusinessNumber, formatKoreanMoney } from './index.ts';

const biz = validateBusinessNumber('124-81-00998');
console.log(biz.isValidChecksum); // true
console.log(biz.entityHint);      // 영리법인(본점·지점) 번호대(참고)

const money = formatKoreanMoney(217_391_304);
console.log(money.koreanFormal);  // 일금 이억일천칠백삼십구만일천삼백사원정
console.log(money.hanjaFormal);   // 金 貳億壹阡七百參拾九萬壹阡參百四원整
```

## 테스트

Node.js 22+(TypeScript 타입 스트리핑 지원)에서 별도 설치 없이 실행할 수 있습니다.

```bash
npm test
```

## 주의사항

- `validateBusinessNumber`는 공개된 10자리 검증코드(가중치 `[1, 3, 7, 1, 3, 7, 1, 3, 5]`) 규칙으로 오타만 검사합니다. 실제 사업자 등록 여부·휴폐업·과세유형은 국세청 홈택스에서 직접 조회하세요.
- `formatKoreanMoney`는 0원 이상 `Number.MAX_SAFE_INTEGER`(약 9,007조 원) 이하 정수를 지원합니다.

## License

MIT — [KDogu (kdogu.com)](https://kdogu.com/)
