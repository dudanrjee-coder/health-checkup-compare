/**
 * 외국인용 다국어 페이지(/en, /zh …)의 화면 문구. README 77번.
 *
 * - 병원 데이터(data/international.json)는 모든 언어가 같이 쓴다. 병원명·센터명은
 *   병원이 공식 영문 사이트에 쓴 영문 표기를 그대로 두고(고유명사), 한글 병원명을 함께 보인다.
 * - 여기 문구는 영어 원문을 옮긴 것이다. 원문을 바꾸면 모든 언어를 같이 고친다.
 * - 클라이언트 컴포넌트로 넘기므로 함수 없이 문자열만 둔다. `{n}`, `{date}`는 자리표시자.
 */

export const INTL_LOCALES = ["en", "zh", "zh-tw", "ja", "ru", "mn", "ar"] as const;
export type IntlLocale = (typeof INTL_LOCALES)[number];

export interface IntlLabels {
  /** <html lang>·hreflang 값 */
  langTag: string;
  /** 언어 전환 메뉴에 보이는 이 언어의 이름(그 언어로) */
  selfName: string;
  dir: "ltr" | "rtl";
  /** 목록 구분 기호(언어 이름 나열) */
  listSep: string;
  ogLocale: string;
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  lead: string;
  pillHospitals: string;
  pillRegions: string;
  pillChecked: string;
  filterRegion: string;
  filterLanguage: string;
  all: string;
  countHospitals: string;
  tertiary: string;
  /** 지방의료원(tier "의료원") 배지 */
  publicMedicalCenter: string;
  intlCenterBadge: string;
  officialButton: string;
  languagesLabel: string;
  reportLabel: string;
  contactLabel: string;
  notStated: string;
  seeOfficial: string;
  reportYes: string;
  reportNo: string;
  reportNotStated: string;
  detailLink: string;
  checkedOn: string;
  howTitle: string;
  steps: string[];
  independentTitle: string;
  independentBody: string;
  preparing: string;
  languageMenu: string;
  /** "맨 위로" 버튼 라벨(aria-label·title). components/BackToTop.tsx */
  backToTop: string;
  /** 통역 언어 이름: 데이터의 영문 값 → 이 언어 표기 */
  languageNames: Record<string, string>;
  /** 지역 이름: 영문 시·도 → 이 언어 표기(없으면 영문) */
  regionNames: Record<string, string>;
  /** 병원별 메모: 병원 id → 이 언어 문장(영어 원문은 international.json의 noteEn) */
  notes: Record<string, string>;
}

const LANGS_EN = ["Arabic", "Chinese", "English", "Japanese", "Mongolian", "Russian", "Spanish", "Vietnamese"];

export const INTL_LABELS: Record<IntlLocale, IntlLabels> = {
  en: {
    langTag: "en",
    selfName: "English",
    dir: "ltr",
    listSep: ", ",
    ogLocale: "en_US",
    title: "Health Checkups in Korea for Foreigners — Compare Hospitals",
    description:
      "Compare Korean hospitals that offer health checkups to international patients: international centers, interpreter languages, English result reports and official contacts.",
    eyebrow: "Health screening in Korea",
    h1: "Compare hospitals that offer health checkups to foreigners",
    lead: "See which Korean hospitals have an international center, which languages their coordinators speak, and whether you can get your checkup report in English. Then contact the hospital directly — we take no fees.",
    pillHospitals: "{n} hospitals",
    pillRegions: "{n} regions",
    pillChecked: "Checked on official hospital sites",
    filterRegion: "Region",
    filterLanguage: "Language support",
    all: "All",
    countHospitals: "{n} hospitals",
    tertiary: "Tertiary hospital",
    publicMedicalCenter: "Public medical center",
    intlCenterBadge: "International center",
    officialButton: "Official international page ↗",
    languagesLabel: "Languages",
    reportLabel: "Checkup report",
    contactLabel: "International contact",
    notStated: "Not stated",
    seeOfficial: "See official page",
    reportYes: "English report available",
    reportNo: "Report in Korean only",
    reportNotStated: "Report language not stated",
    detailLink: "Checkup prices & directions (Korean page) ›",
    checkedOn: "Checked on {date} from the hospital's official site",
    howTitle: "How a health checkup in Korea usually works",
    steps: [
      "Choose a hospital and contact its international center by email or phone. Many ask for your passport details and preferred date.",
      "Confirm the package, price and what language support you will get. Prices are set by each hospital.",
      "Fast from 9 pm the night before (water is usually allowed until midnight). Follow the hospital's own instructions.",
      "Bring your passport. Most checkups finish within one morning.",
      "Results usually come after one to two weeks, by consultation, email or post, depending on the hospital.",
    ],
    independentTitle: "Independent information",
    independentBody:
      "We list hospitals for free and never take money from them, and we do not book or arrange treatment. Prices, language support and procedures can change, so please confirm with the hospital before you travel.",
    preparing: "The hospital list is being prepared.",
    languageMenu: "Language",
    backToTop: "Back to top",
    languageNames: Object.fromEntries(LANGS_EN.map((l) => [l, l])),
    regionNames: {},
    notes: {},
  },

  zh: {
    langTag: "zh-Hans",
    selfName: "简体中文",
    dir: "ltr",
    listSep: "、",
    ogLocale: "zh_CN",
    title: "外国人在韩国做体检 — 医院比较",
    description: "比较为外国患者提供体检的韩国医院：国际医疗中心、翻译语言、英文体检报告及官方联系方式。",
    eyebrow: "韩国体检",
    h1: "比较为外国人提供体检的韩国医院",
    lead: "查看哪些韩国医院设有国际医疗中心、协调员会说哪些语言，以及能否拿到英文体检报告。然后直接联系医院——我们不收取任何费用。",
    pillHospitals: "{n} 家医院",
    pillRegions: "{n} 个地区",
    pillChecked: "均已核对医院官方网站",
    filterRegion: "地区",
    filterLanguage: "语言支持",
    all: "全部",
    countHospitals: "共 {n} 家医院",
    tertiary: "三级综合医院",
    publicMedicalCenter: "地方公立医院",
    intlCenterBadge: "国际医疗中心",
    officialButton: "官方国际页面 ↗",
    languagesLabel: "语言",
    reportLabel: "体检报告",
    contactLabel: "国际联系方式",
    notStated: "未注明",
    seeOfficial: "请查看官方页面",
    reportYes: "可提供英文报告",
    reportNo: "仅提供韩文报告",
    reportNotStated: "报告语言未注明",
    detailLink: "体检价格与交通（韩文页面）›",
    checkedOn: "{date} 依据医院官网核对",
    howTitle: "在韩国做体检的一般流程",
    steps: [
      "选择医院，通过邮件或电话联系其国际医疗中心。很多医院会询问护照信息和希望的日期。",
      "确认体检套餐、价格以及可获得的语言支持。价格由各医院自行制定。",
      "前一天晚上 9 点后禁食（通常午夜前可以喝水）。请遵循医院自己的说明。",
      "请携带护照。大多数体检在一个上午内完成。",
      "结果通常在一到两周后通过当面咨询、电子邮件或邮寄方式告知，具体因医院而异。",
    ],
    independentTitle: "独立信息",
    independentBody:
      "我们免费收录医院，从不向医院收取任何费用，也不代为预约或安排治疗。价格、语言支持和流程可能会变化，出行前请务必向医院确认。",
    preparing: "医院列表正在准备中。",
    languageMenu: "语言",
    backToTop: "返回顶部",
    languageNames: {
      Arabic: "阿拉伯语",
      Chinese: "中文",
      English: "英语",
      Japanese: "日语",
      Mongolian: "蒙古语",
      Russian: "俄语",
      Spanish: "西班牙语",
      Vietnamese: "越南语",
    },
    regionNames: {
      Seoul: "首尔",
      Busan: "釜山",
      Daegu: "大邱",
      Incheon: "仁川",
      Daejeon: "大田",
      "Gyeonggi-do": "京畿道",
      Ulsan: "蔚山",
      Chungbuk: "忠清北道",
      Chungnam: "忠清南道",
      Jeonbuk: "全北特别自治道",
      "Jeonnam-Gwangju": "全南光州统合特别市",
    },
    notes: {
      "seoul-snu": "不会说韩语的人士的综合体检由首尔大学医院江南中心负责（+82-2-2112-5503）。",
      "seoul-kangbuk-samsung": "翻译服务需付费。可付费将报告翻译成任何语言（20 万韩元）。",
      "seoul-samsung-medical": "正式报告提供韩文和英文。如有需要，可将医生总结翻译成其他语言。",
      "seoul-asan": "体检套餐由健康检查与促进中心负责；国际医疗中心负责签证及就业体检。",
      "seoul-chungang-univ": "主要提供签证申请和留学生体检。",
      "busan-inje-paik": "体检通过国际门诊的家庭医学科提供，不是单独的体检套餐。",
      "daegu-knu": "官网上的英文体检价格表为 2021 年版本，请确认当前价格。",
      "chungbuk-cbnu": "可凭护照号码通过邮件预约。",
      "seoul-korea-anam": "国际医疗中心将健康检查与评估列入服务范围；体检本身由健康增进中心负责（+82-2-920-5106）。",
      "seoul-catholic-seoul-st-marys": "健康增进中心英文网站列出九种“International”体检套餐。体检预约：+82-2-2258-3030。",
      "gyeonggi-schmc-bucheon": "医院的俄语国际网站设有专门的体检栏目，英文国际网站则没有。国际部：+82-32-621-6933。",
      "busan-pnu": "国际诊疗中心将定期体检列入一站式服务，并可用英文出具证明文件。",
      "daegu-yeungnam": "英文医疗观光页面列出包含 PET-MR 的综合体检套餐；中心协调员使用韩语和英语。",
      "gwangju-chosun": "英文网站设有个人体检页面，列出基本套餐的检查项目；健康增进中心电话 +82-62-220-3030。",
      "ulsan-uuh": "英文网站设有体检栏目，介绍健康增进中心的体检套餐和就业体检。",
      "chungnam-dankook": "英文网站设有体检中心入口，并介绍健康增进中心的综合体检；国际网站另有中文、日文和蒙古文版本。",
      "chungbuk-chungju-medical-center":
        "医院英文网站的“Health Screening”页面介绍了定制型及癌症专项体检项目。上方电话为健康增进中心；总机：+82-43-871-0114。",
      "chungbuk-cheongju-medical-center":
        "医院设有英文和俄文网站；英文网站的“Comprehensive examination”栏目列有 VIP、Premium 综合体检项目、检查说明及检查前注意事项。上方电话为医疗翻译协调员；总机：+82-43-279-0114。",
    },
  },

  "zh-tw": {
    langTag: "zh-Hant",
    selfName: "繁體中文",
    dir: "ltr",
    listSep: "、",
    ogLocale: "zh_TW",
    title: "外國人在韓國做健康檢查 — 醫院比較",
    description: "比較為外國病患提供健康檢查的韓國醫院：國際醫療中心、口譯語言、英文報告及官方聯絡方式。",
    eyebrow: "韓國健康檢查",
    h1: "比較為外國人提供健康檢查的韓國醫院",
    lead: "查看哪些韓國醫院設有國際醫療中心、協調員會說哪些語言，以及能否取得英文健檢報告。然後直接聯絡醫院——我們不收取任何費用。",
    pillHospitals: "{n} 家醫院",
    pillRegions: "{n} 個地區",
    pillChecked: "皆已核對醫院官方網站",
    filterRegion: "地區",
    filterLanguage: "語言支援",
    all: "全部",
    countHospitals: "共 {n} 家醫院",
    tertiary: "醫學中心級醫院",
    publicMedicalCenter: "地方公立醫院",
    intlCenterBadge: "國際醫療中心",
    officialButton: "官方國際頁面 ↗",
    languagesLabel: "語言",
    reportLabel: "健檢報告",
    contactLabel: "國際聯絡方式",
    notStated: "未註明",
    seeOfficial: "請查看官方頁面",
    reportYes: "可提供英文報告",
    reportNo: "僅提供韓文報告",
    reportNotStated: "報告語言未註明",
    detailLink: "健檢價格與交通（韓文頁面）›",
    checkedOn: "{date} 依據醫院官網核對",
    howTitle: "在韓國做健康檢查的一般流程",
    steps: [
      "選擇醫院，透過電子郵件或電話聯絡其國際醫療中心。許多醫院會詢問護照資料與希望的日期。",
      "確認健檢方案、價格以及可獲得的語言支援。價格由各醫院自行訂定。",
      "前一天晚上 9 點後禁食（通常午夜前可以喝水）。請遵循醫院自己的說明。",
      "請攜帶護照。大多數健檢在一個上午內完成。",
      "結果通常在一到兩週後以面談、電子郵件或郵寄方式告知，依醫院而異。",
    ],
    independentTitle: "獨立資訊",
    independentBody:
      "我們免費收錄醫院，從不向醫院收取任何費用，也不代為預約或安排治療。價格、語言支援和流程可能會變動，出發前請務必向醫院確認。",
    preparing: "醫院清單準備中。",
    languageMenu: "語言",
    backToTop: "回到頂端",
    languageNames: {
      Arabic: "阿拉伯語",
      Chinese: "中文",
      English: "英語",
      Japanese: "日語",
      Mongolian: "蒙古語",
      Russian: "俄語",
      Spanish: "西班牙語",
      Vietnamese: "越南語",
    },
    regionNames: {
      Seoul: "首爾",
      Busan: "釜山",
      Daegu: "大邱",
      Incheon: "仁川",
      Daejeon: "大田",
      "Gyeonggi-do": "京畿道",
      Ulsan: "蔚山",
      Chungbuk: "忠清北道",
      Chungnam: "忠清南道",
      Jeonbuk: "全北特別自治道",
      "Jeonnam-Gwangju": "全南光州統合特別市",
    },
    notes: {
      "seoul-snu": "不會說韓語的人士，綜合健檢由首爾大學醫院江南中心負責（+82-2-2112-5503）。",
      "seoul-kangbuk-samsung": "口譯服務需付費。可付費將報告翻譯成任何語言（20 萬韓元）。",
      "seoul-samsung-medical": "正式報告提供韓文和英文。如有需要，可將醫師摘要翻譯成其他語言。",
      "seoul-asan": "健檢方案由健康檢查與促進中心負責；國際醫療中心負責簽證及就業體檢。",
      "seoul-chungang-univ": "主要提供簽證申請和留學生健檢。",
      "busan-inje-paik": "健檢透過國際門診的家庭醫學科提供，不是獨立的健檢方案。",
      "daegu-knu": "官網上的英文健檢價格表為 2021 年版本，請確認目前價格。",
      "chungbuk-cbnu": "可憑護照號碼以電子郵件預約。",
      "seoul-korea-anam": "國際醫療中心將健康檢查與評估列入服務範圍；健檢本身由健康增進中心負責（+82-2-920-5106）。",
      "seoul-catholic-seoul-st-marys": "健康增進中心英文網站列出九種「International」健檢方案。健檢預約：+82-2-2258-3030。",
      "gyeonggi-schmc-bucheon": "醫院的俄語國際網站設有專門的健檢欄目，英文國際網站則沒有。國際部：+82-32-621-6933。",
      "busan-pnu": "國際診療中心將定期健檢列入一站式服務，並可用英文開立證明文件。",
      "daegu-yeungnam": "英文醫療觀光頁面列出包含 PET-MR 的綜合健檢方案；中心協調員使用韓語與英語。",
      "gwangju-chosun": "英文網站設有個人健檢頁面，列出基本方案的檢查項目；健康增進中心電話 +82-62-220-3030。",
      "ulsan-uuh": "英文網站設有健檢欄目，介紹健康增進中心的健檢方案與就業體檢。",
      "chungnam-dankook": "英文網站設有健檢中心入口，並介紹健康增進中心的綜合健檢；國際網站另有中文、日文與蒙古文版本。",
      "chungbuk-chungju-medical-center":
        "醫院英文網站的「Health Screening」頁面介紹了客製化及癌症專項健檢項目。上方電話為健康增進中心；總機：+82-43-871-0114。",
      "chungbuk-cheongju-medical-center":
        "醫院設有英文與俄文網站；英文網站的「Comprehensive examination」欄目列有 VIP、Premium 綜合健檢項目、檢查說明及檢查前注意事項。上方電話為醫療口譯協調員；總機：+82-43-279-0114。",
    },
  },

  ja: {
    langTag: "ja",
    selfName: "日本語",
    dir: "ltr",
    listSep: "、",
    ogLocale: "ja_JP",
    title: "韓国で健康診断を受ける外国人向け — 病院比較",
    description: "外国人患者に健康診断を提供している韓国の病院を比較。国際診療センター、通訳言語、英文の結果報告書、公式連絡先がわかります。",
    eyebrow: "韓国の健康診断",
    h1: "外国人が健康診断を受けられる韓国の病院を比較",
    lead: "国際診療センターがある病院、コーディネーターが話せる言語、英文の健診結果報告書がもらえるかを確認できます。予約は病院に直接お問い合わせください。当サイトは手数料を一切受け取りません。",
    pillHospitals: "{n}病院",
    pillRegions: "{n}地域",
    pillChecked: "病院の公式サイトで確認済み",
    filterRegion: "地域",
    filterLanguage: "対応言語",
    all: "すべて",
    countHospitals: "{n}病院",
    tertiary: "上級総合病院",
    publicMedicalCenter: "公立病院",
    intlCenterBadge: "国際診療センター",
    officialButton: "公式の国際診療ページ ↗",
    languagesLabel: "対応言語",
    reportLabel: "健診結果報告書",
    contactLabel: "国際窓口の連絡先",
    notStated: "記載なし",
    seeOfficial: "公式ページをご覧ください",
    reportYes: "英文の報告書あり",
    reportNo: "報告書は韓国語のみ",
    reportNotStated: "報告書の言語は記載なし",
    detailLink: "健診料金とアクセス（韓国語ページ）›",
    checkedOn: "{date}に病院の公式サイトで確認",
    howTitle: "韓国での健康診断の一般的な流れ",
    steps: [
      "病院を選び、国際診療センターにメールか電話で連絡します。多くの病院でパスポート情報と希望日を聞かれます。",
      "健診コース、料金、受けられる言語サポートを確認します。料金は病院ごとに決められています。",
      "前日の夜9時以降は絶食します（水は通常、夜12時まで可）。病院の指示に従ってください。",
      "パスポートを持参します。ほとんどの健診は午前中に終わります。",
      "結果は通常1〜2週間後に、面談・メール・郵送のいずれかで届きます（病院により異なります）。",
    ],
    independentTitle: "中立的な情報",
    independentBody:
      "当サイトは病院を無料で掲載しており、病院から金銭を受け取ることはありません。予約や治療の手配も行いません。料金・言語サポート・手続きは変わることがあるため、渡航前に必ず病院にご確認ください。",
    preparing: "病院リストを準備中です。",
    languageMenu: "言語",
    backToTop: "ページの先頭へ",
    languageNames: {
      Arabic: "アラビア語",
      Chinese: "中国語",
      English: "英語",
      Japanese: "日本語",
      Mongolian: "モンゴル語",
      Russian: "ロシア語",
      Spanish: "スペイン語",
      Vietnamese: "ベトナム語",
    },
    regionNames: {
      Seoul: "ソウル",
      Busan: "釜山",
      Daegu: "大邱",
      Incheon: "仁川",
      Daejeon: "大田",
      "Gyeonggi-do": "京畿道",
      Ulsan: "蔚山",
      Chungbuk: "忠清北道",
      Chungnam: "忠清南道",
      Jeonbuk: "全北特別自治道",
      "Jeonnam-Gwangju": "全南光州統合特別市",
    },
    notes: {
      "seoul-snu": "韓国語を話さない方の総合健診は、ソウル大学病院江南センターが担当します（+82-2-2112-5503）。",
      "seoul-kangbuk-samsung": "通訳は有料です。報告書はどの言語にも有料で翻訳できます（20万ウォン）。",
      "seoul-samsung-medical": "正式な報告書は韓国語と英語です。希望すれば医師の所見要約を他の言語に翻訳します。",
      "seoul-asan": "健診コースは健康診断・健康増進センターが担当し、国際診療センターはビザ・就労用の健診を扱います。",
      "seoul-chungang-univ": "主にビザ申請用と留学生向けの健診です。",
      "busan-inje-paik": "健診は国際クリニックの家庭医学科で行われ、独立した健診コースではありません。",
      "daegu-knu": "公式サイトの英文健診料金表は2021年版のため、最新の料金をご確認ください。",
      "chungbuk-cbnu": "パスポート番号を添えてメールで予約できます。",
      "seoul-korea-anam": "国際診療センターはサービスに健康診断と評価を挙げており、健診自体は健康増進センターが担当します（+82-2-920-5106）。",
      "seoul-catholic-seoul-st-marys": "健康増進センターの英語サイトに「International」健診コースが9種類掲載されています。健診予約：+82-2-2258-3030。",
      "gyeonggi-schmc-bucheon": "ロシア語の国際サイトに健診専用のページがありますが、英語の国際サイトにはありません。国際窓口：+82-32-621-6933。",
      "busan-pnu": "国際診療センターはワンストップサービスに定期健診を挙げており、英文の書類発行にも対応します。",
      "daegu-yeungnam": "英語のメディカルツーリズムのページに、PET-MRを含む総合健診コースが掲載されています。コーディネーターは韓国語と英語に対応します。",
      "gwangju-chosun": "英語サイトに個人健診のページがあり、基本コースの検査項目が掲載されています。健康増進センター：+82-62-220-3030。",
      "ulsan-uuh": "英語サイトに健診のセクションがあり、健康増進センターのコースと雇用時健診が紹介されています。",
      "chungnam-dankook": "英語サイトから健診センターへのリンクがあり、健康増進センターの総合健診が紹介されています。国際サイトは中国語・日本語・モンゴル語版もあります。",
      "chungbuk-chungju-medical-center":
        "英語サイトの「Health Screening」ページで、オーダーメイド健診やがん重点の健診プログラムを紹介しています。上記の番号は健康増進センター、代表番号は+82-43-871-0114です。",
      "chungbuk-cheongju-medical-center":
        "英語とロシア語のサイトがあり、英語サイトの「Comprehensive examination」メニューにVIP・Premium総合健診の項目、検査案内、検査前の注意事項が掲載されています。上記の番号は医療通訳コーディネーター、代表番号は+82-43-279-0114です。",
    },
  },

  ru: {
    langTag: "ru",
    selfName: "Русский",
    dir: "ltr",
    listSep: ", ",
    ogLocale: "ru_RU",
    title: "Медицинский чекап в Корее для иностранцев — сравнение больниц",
    description:
      "Сравните корейские больницы, которые проводят чекапы для иностранных пациентов: международные центры, языки переводчиков, заключения на английском и официальные контакты.",
    eyebrow: "Чекап в Корее",
    h1: "Сравните больницы Кореи, где иностранцы могут пройти чекап",
    lead: "Узнайте, в каких корейских больницах есть международный центр, на каких языках говорят координаторы и можно ли получить заключение по чекапу на английском. Затем свяжитесь с больницей напрямую — мы не берём никаких комиссий.",
    pillHospitals: "Больниц: {n}",
    pillRegions: "Регионов: {n}",
    pillChecked: "Проверено на официальных сайтах больниц",
    filterRegion: "Регион",
    filterLanguage: "Языковая поддержка",
    all: "Все",
    countHospitals: "Больниц: {n}",
    tertiary: "Больница высшего уровня",
    publicMedicalCenter: "Государственная больница",
    intlCenterBadge: "Международный центр",
    officialButton: "Официальная страница для иностранцев ↗",
    languagesLabel: "Языки",
    reportLabel: "Заключение по чекапу",
    contactLabel: "Контакт для иностранцев",
    notStated: "Не указано",
    seeOfficial: "См. официальную страницу",
    reportYes: "Есть заключение на английском",
    reportNo: "Заключение только на корейском",
    reportNotStated: "Язык заключения не указан",
    detailLink: "Цены на чекап и как добраться (страница на корейском) ›",
    checkedOn: "Проверено {date} на официальном сайте больницы",
    howTitle: "Как обычно проходит чекап в Корее",
    steps: [
      "Выберите больницу и свяжитесь с её международным центром по электронной почте или телефону. Многие просят данные паспорта и желаемую дату.",
      "Уточните программу, цену и то, какую языковую поддержку вам предоставят. Цены устанавливает каждая больница.",
      "Не ешьте после 21:00 накануне (воду обычно можно пить до полуночи). Следуйте указаниям больницы.",
      "Возьмите с собой паспорт. Большинство чекапов завершается в течение одного утра.",
      "Результаты обычно сообщают через одну–две недели — на консультации у врача, по электронной почте или обычной почтой, в зависимости от больницы.",
    ],
    independentTitle: "Независимая информация",
    independentBody:
      "Мы размещаем больницы бесплатно и никогда не берём у них деньги. Мы не записываем на приём и не организуем лечение. Цены, языковая поддержка и процедуры могут меняться, поэтому уточняйте всё в больнице до поездки.",
    preparing: "Список больниц готовится.",
    languageMenu: "Язык",
    backToTop: "Наверх",
    languageNames: {
      Arabic: "Арабский",
      Chinese: "Китайский",
      English: "Английский",
      Japanese: "Японский",
      Mongolian: "Монгольский",
      Russian: "Русский",
      Spanish: "Испанский",
      Vietnamese: "Вьетнамский",
    },
    regionNames: {
      Seoul: "Сеул",
      Busan: "Пусан",
      Daegu: "Тэгу",
      Incheon: "Инчхон",
      Daejeon: "Тэджон",
      "Gyeonggi-do": "Кёнгидо",
      Ulsan: "Ульсан",
      Chungbuk: "Чхунчхон-Пукто",
      Chungnam: "Чхунчхон-Намдо",
      Jeonbuk: "Чолла-Пукто",
      "Jeonnam-Gwangju": "Чоннам-Кванджу",
    },
    notes: {
      "seoul-snu":
        "Комплексный чекап для тех, кто не говорит по-корейски, проводит Центр здоровья Каннам больницы Сеульского национального университета (+82-2-2112-5503).",
      "seoul-kangbuk-samsung": "Услуги переводчика платные. Заключение можно перевести на любой язык за плату (200 000 вон).",
      "seoul-samsung-medical":
        "Официальное заключение выдаётся на корейском и английском. По запросу резюме врача переводят на другие языки.",
      "seoul-asan":
        "Программы чекапа ведёт Центр медицинских осмотров и укрепления здоровья; международный центр занимается осмотрами для визы и трудоустройства.",
      "seoul-chungang-univ": "В основном осмотры для оформления визы и для иностранных студентов.",
      "busan-inje-paik": "Чекап проводится в отделении семейной медицины международной клиники, а не как отдельная программа.",
      "daegu-knu": "Английский прайс-лист на чекапы на официальном сайте датирован 2021 годом — уточните актуальные цены.",
      "chungbuk-cbnu": "Запись по электронной почте с указанием номера паспорта.",
      "seoul-korea-anam":
        "Международный центр указывает медицинское обследование и оценку среди своих услуг; сам чекап проводит Центр укрепления здоровья (+82-2-920-5106).",
      "seoul-catholic-seoul-st-marys":
        "На английском сайте Центра укрепления здоровья указаны девять программ чекапа «International». Запись на чекап: +82-2-2258-3030.",
      "gyeonggi-schmc-bucheon":
        "На русскоязычном международном сайте больницы есть отдельный раздел о чекапе, на английском его нет. Международный отдел: +82-32-621-6933.",
      "busan-pnu":
        "Международный центр указывает регулярный чекап среди услуг «одного окна» и выдаёт документы на английском языке.",
      "daegu-yeungnam":
        "На английской странице о медицинском туризме указаны программы комплексного обследования, включая PET-MR; координаторы говорят по-корейски и по-английски.",
      "gwangju-chosun":
        "На английском сайте есть страница индивидуального чекапа с перечнем базовой программы; Центр укрепления здоровья: +82-62-220-3030.",
      "ulsan-uuh":
        "На английском сайте есть раздел о чекапе с программами Центра укрепления здоровья и профосмотрами при трудоустройстве.",
      "chungnam-dankook":
        "С английского сайта есть ссылка на центр чекапа и описан комплексный чекап Центра укрепления здоровья; международный сайт доступен также на китайском, японском и монгольском.",
      "chungbuk-chungju-medical-center":
        "На английском сайте на странице «Health Screening» описаны индивидуальные программы чекапа и программы, ориентированные на выявление рака. Номер выше — Центр укрепления здоровья; основной номер: +82-43-871-0114.",
      "chungbuk-cheongju-medical-center":
        "У больницы есть сайты на английском и русском языках; в разделе «Comprehensive examination» английского сайта перечислены пункты комплексного чекапа VIP и Premium, описание обследований и рекомендации перед их прохождением. Номер выше — координатор по медицинскому переводу; основной номер: +82-43-279-0114.",
    },
  },

  mn: {
    langTag: "mn",
    selfName: "Монгол",
    dir: "ltr",
    listSep: ", ",
    ogLocale: "mn_MN",
    title: "Гадаадынханд зориулсан Солонгосын эрүүл мэндийн үзлэг — эмнэлгүүдийг харьцуулах",
    description:
      "Гадаад өвчтөнд эрүүл мэндийн үзлэг хийдэг Солонгосын эмнэлгүүдийг харьцуулаарай: олон улсын төв, орчуулгын хэл, англи хэл дээрх дүгнэлт, албан ёсны холбоо барих мэдээлэл.",
    eyebrow: "Солонгост эрүүл мэндийн үзлэг",
    h1: "Гадаадын иргэдэд эрүүл мэндийн үзлэг хийдэг Солонгосын эмнэлгүүдийг харьцуулах",
    lead: "Солонгосын аль эмнэлэг олон улсын төвтэй, зохицуулагч нь ямар хэлээр ярьдаг, үзлэгийн дүгнэлтийг англиар авч болох эсэхийг харна уу. Дараа нь эмнэлэгтэй шууд холбогдоорой — бид ямар ч хураамж авдаггүй.",
    pillHospitals: "{n} эмнэлэг",
    pillRegions: "{n} бүс",
    pillChecked: "Эмнэлгийн албан ёсны сайтаас шалгасан",
    filterRegion: "Бүс",
    filterLanguage: "Хэлний дэмжлэг",
    all: "Бүгд",
    countHospitals: "{n} эмнэлэг",
    tertiary: "Гуравдугаар шатлалын эмнэлэг",
    publicMedicalCenter: "Төрийн эмнэлэг",
    intlCenterBadge: "Олон улсын төв",
    officialButton: "Албан ёсны олон улсын хуудас ↗",
    languagesLabel: "Хэл",
    reportLabel: "Үзлэгийн дүгнэлт",
    contactLabel: "Олон улсын холбоо барих",
    notStated: "Заагаагүй",
    seeOfficial: "Албан ёсны хуудсыг үзнэ үү",
    reportYes: "Англи хэл дээрх дүгнэлттэй",
    reportNo: "Дүгнэлт зөвхөн солонгос хэлээр",
    reportNotStated: "Дүгнэлтийн хэл заагаагүй",
    detailLink: "Үзлэгийн үнэ, хаяг (солонгос хуудас) ›",
    checkedOn: "{date}-нд эмнэлгийн албан ёсны сайтаас шалгасан",
    howTitle: "Солонгост эрүүл мэндийн үзлэг ихэвчлэн хэрхэн явагддаг вэ",
    steps: [
      "Эмнэлгээ сонгоод олон улсын төвтэй нь и-мэйл эсвэл утсаар холбогдоно. Олон эмнэлэг паспортын мэдээлэл, хүссэн өдрийг тань асуудаг.",
      "Үзлэгийн багц, үнэ, ямар хэлний дэмжлэг авахаа тодруулна. Үнийг эмнэлэг бүр өөрөө тогтоодог.",
      "Өмнөх өдрийн орой 21 цагаас хойш юм идэхгүй (ус ихэвчлэн шөнө дунд хүртэл ууж болно). Эмнэлгийн зааврыг дагана уу.",
      "Паспортоо авч ирнэ. Ихэнх үзлэг нэг өглөөний дотор дуусдаг.",
      "Хариу ихэвчлэн нэгээс хоёр долоо хоногийн дараа зөвлөгөө, и-мэйл эсвэл шуудангаар ирдэг бөгөөд эмнэлгээс хамаарна.",
    ],
    independentTitle: "Хараат бус мэдээлэл",
    independentBody:
      "Бид эмнэлгүүдийг үнэгүй байршуулдаг, тэднээс хэзээ ч мөнгө авдаггүй, цаг захиалах эсвэл эмчилгээ зохион байгуулдаггүй. Үнэ, хэлний дэмжлэг, журам өөрчлөгдөж болох тул аялахаасаа өмнө эмнэлгээс заавал лавлана уу.",
    preparing: "Эмнэлгийн жагсаалтыг бэлтгэж байна.",
    languageMenu: "Хэл",
    backToTop: "Дээш буцах",
    languageNames: {
      Arabic: "Араб",
      Chinese: "Хятад",
      English: "Англи",
      Japanese: "Япон",
      Mongolian: "Монгол",
      Russian: "Орос",
      Spanish: "Испани",
      Vietnamese: "Вьетнам",
    },
    regionNames: {
      Jeonbuk: "Хойд Жолла муж",
      Chungbuk: "Хойд Чүнчон муж",
      Chungnam: "Өмнөд Чүнчон муж",
      "Gyeonggi-do": "Гёнги муж",
      "Jeonnam-Gwangju": "Жоннам-Гванжү",
      Seoul: "Сөүл",
      Busan: "Пусан",
      Daegu: "Тэгү",
      Incheon: "Инчон",
      Daejeon: "Тэжон",
      Ulsan: "Ульсан",
    },
    notes: {
      "seoul-snu":
        "Солонгос хэл мэдэхгүй хүмүүсийн иж бүрэн үзлэгийг Сөүлийн Үндэсний Их Сургуулийн эмнэлгийн Гангнам төв хариуцдаг (+82-2-2112-5503).",
      "seoul-kangbuk-samsung": "Хэлмэрчийн үйлчилгээ төлбөртэй. Дүгнэлтийг ямар ч хэл рүү төлбөртэй орчуулж болно (200,000 вон).",
      "seoul-samsung-medical":
        "Албан ёсны дүгнэлт солонгос, англи хэлээр гардаг. Хүсвэл эмчийн хураангуйг өөр хэл рүү орчуулна.",
      "seoul-asan":
        "Үзлэгийн багцыг Эрүүл мэндийн үзлэг, дэмжлэгийн төв хариуцдаг; олон улсын төв виз, ажилд орох үзлэгийг хийдэг.",
      "seoul-chungang-univ": "Голчлон виз мэдүүлэх болон гадаад оюутнуудын үзлэг хийдэг.",
      "busan-inje-paik": "Үзлэгийг олон улсын клиникийн өрхийн анагаах ухааны тасаг хийдэг бөгөөд тусдаа багц биш.",
      "daegu-knu": "Албан ёсны сайт дахь англи хэл дээрх үнийн жагсаалт 2021 оных тул одоогийн үнийг тодруулна уу.",
      "chungbuk-cbnu": "Паспортын дугаараа бичээд и-мэйлээр цаг захиална.",
      "seoul-korea-anam":
        "Олон улсын төв эрүүл мэндийн үзлэг, үнэлгээг үйлчилгээндээ дурдсан; үзлэгийг Эрүүл мэндийг дэмжих төв гүйцэтгэдэг (+82-2-920-5106).",
      "seoul-catholic-seoul-st-marys":
        "Эрүүл мэндийг дэмжих төвийн англи сайтад «International» үзлэгийн есөн багц бий. Үзлэгийн захиалга: +82-2-2258-3030.",
      "gyeonggi-schmc-bucheon":
        "Эмнэлгийн орос хэлний олон улсын сайтад үзлэгийн тусдаа хэсэг бий, англи сайтад байхгүй. Олон улсын хэлтэс: +82-32-621-6933.",
      "busan-pnu":
        "Олон улсын төв тогтмол үзлэгийг нэг цэгийн үйлчилгээндээ оруулсан бөгөөд баримт бичгийг англиар олгодог.",
      "daegu-yeungnam":
        "Англи хэлний эмнэлгийн аялалын хуудсанд PET-MR багтсан иж бүрэн үзлэгийн багцуудыг жагсаасан; зохицуулагчид солонгос, англи хэлээр ярьдаг.",
      "gwangju-chosun":
        "Англи сайтад хувийн үзлэгийн хуудас байх ба үндсэн багцын шинжилгээг жагсаасан; Эрүүл мэндийг дэмжих төв: +82-62-220-3030.",
      "ulsan-uuh":
        "Англи сайтад үзлэгийн хэсэг байх ба Эрүүл мэндийг дэмжих төвийн багц болон ажилд орох үзлэгийг тайлбарласан.",
      "chungnam-dankook":
        "Англи сайтаас үзлэгийн төв рүү холбоос бий бөгөөд Эрүүл мэндийг дэмжих төвийн иж бүрэн үзлэгийг тайлбарласан; олон улсын сайт хятад, япон, монгол хэлээр бас бий.",
      "chungbuk-chungju-medical-center":
        "Англи сайтын «Health Screening» хуудсанд хувь хүнд тохирсон болон хорт хавдрын чиглэлийн үзлэгийн хөтөлбөрүүдийг танилцуулсан. Дээрх дугаар нь Эрүүл мэндийг дэмжих төв; үндсэн дугаар: +82-43-871-0114.",
      "chungbuk-cheongju-medical-center":
        "Эмнэлэг англи, орос хэлний сайттай; англи сайтын «Comprehensive examination» цэсэнд VIP, Premium иж бүрэн үзлэгийн бүрэлдэхүүн, шинжилгээний заавар, шинжилгээний өмнөх анхааруулгыг оруулсан. Дээрх дугаар нь эмнэлгийн орчуулгын зохицуулагч; үндсэн дугаар: +82-43-279-0114.",
    },
  },

  ar: {
    langTag: "ar",
    selfName: "العربية",
    dir: "rtl",
    listSep: "، ",
    ogLocale: "ar_AR",
    title: "الفحص الطبي الشامل في كوريا للأجانب — قارن المستشفيات",
    description:
      "قارن المستشفيات الكورية التي تقدم الفحص الطبي الشامل للمرضى الأجانب: المراكز الدولية، ولغات الترجمة، والتقارير باللغة الإنجليزية، وبيانات التواصل الرسمية.",
    eyebrow: "الفحص الطبي في كوريا",
    h1: "قارن المستشفيات الكورية التي تقدم الفحص الطبي الشامل للأجانب",
    lead: "اعرف أي المستشفيات الكورية لديها مركز للمرضى الدوليين، وما اللغات التي يتحدثها منسقوها، وهل يمكنك الحصول على تقرير الفحص باللغة الإنجليزية. ثم تواصل مع المستشفى مباشرة — نحن لا نتقاضى أي رسوم.",
    pillHospitals: "عدد المستشفيات: {n}",
    pillRegions: "عدد المناطق: {n}",
    pillChecked: "تم التحقق منها عبر المواقع الرسمية للمستشفيات",
    filterRegion: "المنطقة",
    filterLanguage: "اللغات المتاحة",
    all: "الكل",
    countHospitals: "عدد المستشفيات: {n}",
    tertiary: "مستشفى رعاية ثالثية",
    publicMedicalCenter: "مستشفى حكومي",
    intlCenterBadge: "مركز المرضى الدوليين",
    officialButton: "الصفحة الدولية الرسمية ↗",
    languagesLabel: "اللغات",
    reportLabel: "تقرير الفحص",
    contactLabel: "التواصل للمرضى الدوليين",
    notStated: "غير مذكور",
    seeOfficial: "راجع الصفحة الرسمية",
    reportYes: "يتوفر تقرير بالإنجليزية",
    reportNo: "التقرير بالكورية فقط",
    reportNotStated: "لغة التقرير غير مذكورة",
    detailLink: "أسعار الفحص والوصول (صفحة بالكورية) ‹",
    checkedOn: "تم التحقق في {date} من الموقع الرسمي للمستشفى",
    howTitle: "كيف يتم الفحص الطبي الشامل في كوريا عادةً",
    steps: [
      "اختر مستشفى وتواصل مع مركزه الدولي عبر البريد الإلكتروني أو الهاتف. كثير من المستشفيات تطلب بيانات جواز السفر والموعد المفضل.",
      "تأكد من الباقة والسعر ونوع الدعم اللغوي الذي ستحصل عليه. يحدد كل مستشفى أسعاره بنفسه.",
      "امتنع عن الطعام بعد الساعة 9 مساءً في الليلة السابقة (يُسمح عادةً بشرب الماء حتى منتصف الليل). اتبع تعليمات المستشفى.",
      "أحضر جواز سفرك. تنتهي معظم الفحوصات خلال صباح واحد.",
      "تصل النتائج عادةً بعد أسبوع إلى أسبوعين، عبر استشارة أو بريد إلكتروني أو بريد عادي، حسب المستشفى.",
    ],
    independentTitle: "معلومات مستقلة",
    independentBody:
      "نعرض المستشفيات مجانًا ولا نتقاضى منها أي أموال، ولا نحجز المواعيد أو نرتب العلاج. قد تتغير الأسعار والدعم اللغوي والإجراءات، لذا يُرجى التأكد من المستشفى قبل السفر.",
    preparing: "قائمة المستشفيات قيد الإعداد.",
    languageMenu: "اللغة",
    backToTop: "العودة إلى الأعلى",
    languageNames: {
      Arabic: "العربية",
      Chinese: "الصينية",
      English: "الإنجليزية",
      Japanese: "اليابانية",
      Mongolian: "المنغولية",
      Russian: "الروسية",
      Spanish: "الإسبانية",
      Vietnamese: "الفيتنامية",
    },
    regionNames: {
      Jeonbuk: "جولا الشمالية",
      Chungbuk: "تشونغتشونغ الشمالية",
      Chungnam: "تشونغتشونغ الجنوبية",
      "Gyeonggi-do": "غيونغي",
      "Jeonnam-Gwangju": "جولا الجنوبية-غوانغجو",
      Seoul: "سيول",
      Busan: "بوسان",
      Daegu: "دايغو",
      Incheon: "إنتشون",
      Daejeon: "دايجون",
      Ulsan: "أولسان",
    },
    notes: {
      "seoul-snu":
        "يتولى مركز غانغنام الصحي التابع لمستشفى جامعة سيول الوطنية الفحص الشامل لغير المتحدثين بالكورية (⁦+82-2-2112-5503⁩).",
      "seoul-kangbuk-samsung": "خدمة الترجمة الشفوية مدفوعة. يمكن ترجمة التقرير إلى أي لغة مقابل رسوم (200,000 وون).",
      "seoul-samsung-medical": "يصدر التقرير الرسمي بالكورية والإنجليزية. وعند الطلب يُترجم ملخص الطبيب إلى لغات أخرى.",
      "seoul-asan":
        "يدير مركز الفحص وتعزيز الصحة باقات الفحص، بينما يتولى المركز الدولي فحوصات التأشيرة والتوظيف.",
      "seoul-chungang-univ": "يقدم أساسًا فحوصات طلبات التأشيرة والطلاب الدوليين.",
      "busan-inje-paik": "تُقدَّم الفحوصات عبر قسم طب الأسرة في العيادة الدولية، وليست باقة مستقلة.",
      "daegu-knu": "قائمة أسعار الفحص الإنجليزية على الموقع الرسمي تعود إلى عام 2021، لذا تحقق من الأسعار الحالية.",
      "chungbuk-cbnu": "الحجز عبر البريد الإلكتروني مع ذكر رقم جواز السفر.",
      "seoul-korea-anam":
        "يذكر المركز الصحي الدولي الفحص والتقييم الطبي ضمن خدماته، ويتولى مركز تعزيز الصحة إجراء الفحص نفسه (⁦+82-2-920-5106⁩).",
      "seoul-catholic-seoul-st-marys":
        "يعرض الموقع الإنجليزي لمركز تعزيز الصحة تسع باقات فحص باسم «International». حجز الفحص: ⁦+82-2-2258-3030⁩.",
      "gyeonggi-schmc-bucheon":
        "يضم الموقع الدولي باللغة الروسية قسمًا مخصصًا للفحص الطبي، ولا يوجد ما يماثله في الموقع الإنجليزي. القسم الدولي: ⁦+82-32-621-6933⁩.",
      "busan-pnu": "يذكر المركز الصحي الدولي الفحوص الدورية ضمن خدماته المتكاملة، ويصدر المستندات بالإنجليزية.",
      "daegu-yeungnam":
        "تسرد صفحة السياحة العلاجية الإنجليزية باقات فحص شامل تشمل PET-MR، ويعمل منسقو المركز بالكورية والإنجليزية.",
      "gwangju-chosun":
        "يحتوي الموقع الإنجليزي على صفحة للفحص الشخصي تسرد بنود الباقة الأساسية، ومركز تعزيز الصحة على الرقم ⁦+82-62-220-3030⁩.",
      "ulsan-uuh":
        "يحتوي الموقع الإنجليزي على قسم للفحص الطبي يشرح باقات مركز تعزيز الصحة وفحوص ما قبل التوظيف.",
      "chungnam-dankook":
        "يربط الموقع الإنجليزي بمركز الفحص الطبي ويصف الفحوص الشاملة في مركز تعزيز الصحة، كما يتوفر الموقع الدولي بالصينية واليابانية والمنغولية.",
      "chungbuk-chungju-medical-center":
        "تعرض صفحة «Health Screening» في الموقع الإنجليزي برامج فحص مخصّصة وبرامج تركّز على السرطان. الرقم أعلاه لمركز تعزيز الصحة، والرقم الرئيسي ⁦+82-43-871-0114⁩.",
      "chungbuk-cheongju-medical-center":
        "للمستشفى موقعان باللغتين الإنجليزية والروسية، وتعرض قائمة «Comprehensive examination» في الموقع الإنجليزي بنود الفحص الشامل VIP وPremium وإرشادات الفحوص والتعليمات قبل الفحص. الرقم أعلاه لمنسق الترجمة الشفوية الطبية، والرقم الرئيسي ⁦+82-43-279-0114⁩.",
    },
  },
};

/**
 * hreflang 묶음 — 한국어 홈(`/`) + 외국어 페이지 7개 + `x-default`.
 *
 * 한국어 홈(app/page.tsx)과 외국어 페이지(app/[lang]/page.tsx)가 **같은 값을 쓴다.**
 * hreflang은 서로를 가리켜야 하므로(한쪽만 걸면 구글이 묶음으로 보지 않는다)
 * 두 곳에 따로 적지 않고 여기 한 곳에 둔다.
 *
 * `x-default`는 다른 언어가 없을 때 보낼 곳이다. 이 사이트의 기본은 한국어라 `/`로 둔다.
 */
export const LANGUAGE_ALTERNATES: Record<string, string> = {
  ko: "/",
  ...Object.fromEntries(INTL_LOCALES.map((l) => [INTL_LABELS[l].langTag, `/${l}`])),
  "x-default": "/",
};

/** URL 경로 → 언어. 없으면 null */
export function intlLocaleFrom(value: string): IntlLocale | null {
  return (INTL_LOCALES as readonly string[]).includes(value) ? (value as IntlLocale) : null;
}

/** `{n}`·`{date}` 자리표시자 채우기 */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ""));
}
