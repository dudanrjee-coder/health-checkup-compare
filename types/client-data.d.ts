/** next.config.mjs의 로더(scripts/client-data-loader.cjs)가 만들어 주는 가상 모듈 */
declare module "@/data/hospitals.json?card" {
  const cards: import("@/lib/clientData").CardHospital[];
  export default cards;
}

declare module "@/data/hospitals.json?bounds" {
  const bounds: import("@/lib/clientData").Bounds;
  export default bounds;
}
