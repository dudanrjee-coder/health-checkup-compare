/**
 * webpack 로더 — `hospitals.json?card`·`hospitals.json?bounds`를 브라우저용 값으로 바꾼다.
 * next.config.mjs가 등록하고 `next dev`·`next build`가 알아서 부른다(README 81번).
 *
 * 변환 규칙은 여기 없다. `lib/clientData.ts`(와 그 파일이 쓰는 lib 파일들)를 그대로 불러 쓴다.
 * 읽은 파일을 모두 의존성으로 알려 주므로, 데이터나 규칙을 고치면 캐시가 무효가 되어 다시 만든다.
 */
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const ROOT = path.resolve(__dirname, "..");

/** 프로젝트의 .ts 파일을 CommonJS로 바꿔 실행한다. `@/` 경로의 .ts와 .json만 지원한다. */
function loadTs(file, onRead, cache = new Map()) {
  if (cache.has(file)) return cache.get(file).exports;
  onRead(file);
  const { outputText } = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    fileName: file,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  });
  const mod = { exports: {} };
  cache.set(file, mod);
  const req = (id) => {
    if (!id.startsWith("@/")) throw new Error(`${file}: 지원하지 않는 import ${id}`);
    if (id.endsWith(".json")) {
      const json = path.join(ROOT, id.slice(2));
      onRead(json);
      return { __esModule: true, default: JSON.parse(fs.readFileSync(json, "utf8")) };
    }
    return loadTs(path.join(ROOT, `${id.slice(2)}.ts`), onRead, cache);
  };
  new Function("module", "exports", "require", outputText)(mod, mod.exports, req);
  return mod.exports;
}

module.exports = function clientDataLoader(source) {
  this.addDependency(__filename);
  const { toCardHospital, coordsBounds } = loadTs(
    path.join(ROOT, "lib/clientData.ts"),
    (file) => this.addDependency(file)
  );
  const list = JSON.parse(source);
  if (this.resourceQuery === "?card") return JSON.stringify(list.map(toCardHospital));
  if (this.resourceQuery === "?bounds") return JSON.stringify(coordsBounds(list));
  throw new Error(`알 수 없는 요청: ${this.resourceQuery}`);
};
