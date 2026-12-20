/**
 * kdogu-kr-utils — 의존성 0개의 한국형 실무 유틸리티 모음
 * 1) 사업자등록번호 10자리 검증코드(Checksum) 검사
 * 2) 숫자 금액 → 일금 한글·한자 공식 표기 변환
 *
 * 웹에서 바로 써보기: https://kdogu.com/tools/biz-number-won-helper/
 */

const BIZ_NUMBER_CHECK_WEIGHTS = [1, 3, 7, 1, 3, 7, 1, 3, 5] as const;

const KOREAN_DIGITS = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'] as const;
const HANJA_DIGITS = ['', '壹', '貳', '參', '四', '伍', '六', '七', '八', '九'] as const;
const SMALL_UNITS = ['', '십', '백', '천'] as const;
const HANJA_SMALL_UNITS = ['', '拾', '百', '阡'] as const;
const LARGE_UNITS = ['', '만', '억', '조'] as const;
const HANJA_LARGE_UNITS = ['', '萬', '億', '兆'] as const;

export interface BizNumberValidationResult {
  rawInput: string;
  digits: string;
  formatted: string;
  isValidFormat: boolean;
  isValidChecksum: boolean;
  expectedCheckDigit: number | null;
  actualCheckDigit: number | null;
  taxOfficeCode: string;
  entityCategoryCode: string;
  entityHint: string;
}

export interface KoreanMoneyFormatResult {
  amountWon: number;
  numericFormatted: string;
  koreanCompact: string;
  koreanFormal: string;
  koreanSpaced: string;
  hanjaFormal: string;
  isOverflow: boolean;
}

function classifyEntityHint(middleDigits: string): string {
  const code = Number(middleDigits);
  if (!Number.isInteger(code) || middleDigits.length !== 2) {
    return '분류 확인 불가';
  }
  if (code >= 1 && code <= 79) {
    return '개인 과세사업자 번호대(참고)';
  }
  if (code === 80 || (code >= 82 && code <= 84) || (code >= 89 && code <= 99)) {
    return '면세·비영리·단체·개인면세 번호대(참고)';
  }
  if (code >= 81 && code <= 88) {
    return '영리법인(본점·지점) 번호대(참고)';
  }
  return '기타 사업자 번호대(참고)';
}

/**
 * 사업자등록번호 10자리 검증코드(Checksum)를 검사한다.
 * 주의: 번호 형식의 오타만 검출하며 실제 등록·휴폐업 상태는 국세청 홈택스에서 조회해야 한다.
 */
export function validateBusinessNumber(raw: string): BizNumberValidationResult {
  const digits = (raw ?? '').replace(/\D/g, '');
  if (digits.length !== 10) {
    return {
      rawInput: raw ?? '',
      digits,
      formatted: digits,
      isValidFormat: false,
      isValidChecksum: false,
      expectedCheckDigit: null,
      actualCheckDigit: null,
      taxOfficeCode: digits.slice(0, 3),
      entityCategoryCode: digits.slice(3, 5),
      entityHint: '10자리 숫자 입력 필요',
    };
  }

  const nums = digits.split('').map(Number);
  let sum = 0;
  for (let i = 0; i < 9; i += 1) {
    sum += nums[i] * BIZ_NUMBER_CHECK_WEIGHTS[i];
  }
  sum += Math.floor((nums[8] * 5) / 10);
  const expectedCheckDigit = (10 - (sum % 10)) % 10;
  const actualCheckDigit = nums[9];
  const isValidChecksum = expectedCheckDigit === actualCheckDigit;
  const formatted = `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits.slice(5)}`;
  const taxOfficeCode = digits.slice(0, 3);
  const entityCategoryCode = digits.slice(3, 5);

  return {
    rawInput: raw ?? '',
    digits,
    formatted,
    isValidFormat: true,
    isValidChecksum,
    expectedCheckDigit,
    actualCheckDigit,
    taxOfficeCode,
    entityCategoryCode,
    entityHint: classifyEntityHint(entityCategoryCode),
  };
}

/**
 * 0원 ~ 9999조 원 이하 정수를 한글·한자 공식 표기(`일금 ~원정`)로 변환한다.
 */
export function formatKoreanMoney(rawWon: number): KoreanMoneyFormatResult {
  const safe = Number.isFinite(rawWon) && rawWon >= 0 ? Math.floor(rawWon) : 0;
  const maxSafe = Number.MAX_SAFE_INTEGER;

  if (safe > maxSafe) {
    return {
      amountWon: safe,
      numericFormatted: `${safe.toLocaleString('ko-KR')}원`,
      koreanCompact: '변환 한도 초과(1경 원 미만 지원)',
      koreanFormal: '변환 한도 초과',
      koreanSpaced: '변환 한도 초과',
      hanjaFormal: '변환 한도 초과',
      isOverflow: true,
    };
  }

  if (safe === 0) {
    return {
      amountWon: 0,
      numericFormatted: '0원',
      koreanCompact: '영원',
      koreanFormal: '일금 영원정',
      koreanSpaced: '일금 영 원정',
      hanjaFormal: '金 零원整',
      isOverflow: false,
    };
  }

  const str = String(safe);
  const groups: string[] = [];
  for (let i = str.length; i > 0; i -= 4) {
    groups.unshift(str.slice(Math.max(0, i - 4), i));
  }

  const koChunks: string[] = [];
  const hanjaChunks: string[] = [];

  for (let gIdx = 0; gIdx < groups.length; gIdx += 1) {
    const unitIdx = groups.length - 1 - gIdx;
    const chunk = groups[gIdx].padStart(4, '0');
    let koPart = '';
    let hanjaPart = '';

    for (let dIdx = 0; dIdx < 4; dIdx += 1) {
      const digit = Number(chunk[dIdx]);
      if (digit === 0) continue;
      const smallIdx = 3 - dIdx;
      koPart += KOREAN_DIGITS[digit] + SMALL_UNITS[smallIdx];
      hanjaPart += HANJA_DIGITS[digit] + HANJA_SMALL_UNITS[smallIdx];
    }

    if (koPart) {
      koChunks.push(koPart + LARGE_UNITS[unitIdx]);
      hanjaChunks.push(hanjaPart + HANJA_LARGE_UNITS[unitIdx]);
    }
  }

  return {
    amountWon: safe,
    numericFormatted: `${safe.toLocaleString('ko-KR')}원`,
    koreanCompact: `${koChunks.join('')}원`,
    koreanFormal: `일금 ${koChunks.join('')}원정`,
    koreanSpaced: `일금 ${koChunks.join(' ')} 원정`,
    hanjaFormal: `金 ${hanjaChunks.join('')}원整`,
    isOverflow: false,
  };
}
