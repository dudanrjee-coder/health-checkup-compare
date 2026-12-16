import { jsonLdText, type JsonLdGraph } from "@/lib/structuredData";

/** 구조화 데이터 한 덩어리를 그린다. 서버 컴포넌트 — 정적 HTML에 그대로 들어간다. */
export default function JsonLd({ data }: { data: JsonLdGraph }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(data) }} />;
}
