/**
 * 두 타입이 같으면 true, 다르면 false.
 * 서로 할당 가능한지만 보지 않고 any, optional, readonly 차이까지 구분한다.
 *
 * 교차 타입은 속성이 같은 객체 타입과 다르다고 본다. (`{ a: 0 } & { b: 0 }` ≠ `{ a: 0; b: 0 }`)
 *
 * @see https://github.com/sindresorhus/type-fest/blob/main/source/is-equal.d.ts
 */
export type IsEqual<A, B> = [A] extends [B] ? ([B] extends [A] ? IsIdentical<A, B> : false) : false;

/**
 * 조건부 타입끼리는 extends 뒤의 타입이 동일(identical)해야 할당된다는 컴파일러 규칙을 이용한다.
 *
 * @see https://github.com/microsoft/TypeScript/issues/27024#issuecomment-421529650
 */
type IsIdentical<A, B> =
  (<G>() => G extends (A & G) | G ? 1 : 2) extends <G>() => G extends (B & G) | G ? 1 : 2
    ? true
    : false;

/**
 * T가 true가 아니면 컴파일 에러를 낸다.
 *
 * @example type _Check = Expect<IsEqual<Actual, Expected>>;
 * @see https://github.com/type-challenges/type-challenges/blob/main/utils/index.d.ts
 */
export type Expect<T extends true> = T;
