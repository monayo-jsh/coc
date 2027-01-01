const URL_PATTERN = /(\bhttps?:\/\/[-A-Z0-9+&@#/%?=~_|!:,.;]*[-A-Z0-9+&@#/%=~_|])/gi;

/** 글 안의 http(s) 주소를 링크로 바꾼다. 괄호로 묶어 나누면 홀수 번째가 주소이다 */
export const LinkedText = ({ text }: { text: string }) =>
  text.split(URL_PATTERN).map((part, i) => (i % 2 ? <a key={i} className="link" href={part}>{part}</a> : part));
