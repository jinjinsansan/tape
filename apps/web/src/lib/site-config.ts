// サイト全体で使う連絡先・運営者情報。ここ1か所を直せば全ページに反映されます。

/** ミシェルのLINE相談室（無料）。サイト内のLINE友だち追加先はすべてここに統一。 */
export const LINE_ID = "@231bgxmq";
export const LINE_NAME = "ミシェルのLINE相談室";
export const LINE_URL = "https://line.me/R/ti/p/%40231bgxmq";

/** 運営者（特定商取引法に基づく表示・利用規約で使用） */
export const OPERATOR_NAME = "一般社団法人NAMIDAサポート協会";
export const OPERATOR_ADDRESS = "東京都港区南青山1丁目20番12号";
export const OPERATOR_EMAIL = "lselfloveself@gmail.com";
export const DISCLOSE_ON_REQUEST = "請求があれば遅滞なく開示します";

/** 規約類の最終更新日 */
export const LEGAL_UPDATED_AT = "2026年12月12日";

/** 医療との関係の添え書き */
export const MEDICAL_NOTE_COURSE =
  "この講座は、医師の治療に代わるものではありません。通院や服薬をしている方も、治療と並行して受けていただけます。お薬は自分の判断でやめたり減らしたりせず、必ず主治医と相談してください。つらさが強いときや命の危険を感じるときは、すぐに医療機関や相談窓口に連絡してください。";

export const MEDICAL_NOTE_GENERAL =
  "本サービスは医療行為ではなく、医師の治療に代わるものではありません。通院や服薬をしている方は、自分の判断でやめたり減らしたりせず、必ず主治医と相談してください。";

/** 緊急時の相談窓口（公開前に番号が最新か確認すること） */
export const EMERGENCY_CONTACTS: { name: string; tel: string; note: string }[] = [
  { name: "救急", tel: "119", note: "命の危険があるとき" },
  { name: "よりそいホットライン", tel: "0120-279-338", note: "24時間・無料" },
  { name: "こころの健康相談統一ダイヤル", tel: "0570-064-556", note: "お住まいの地域の窓口につながります" }
];

/** 非公開にする講座（作り直すまで一覧にも個別ページにも出さない） */
export const HIDDEN_COURSE_SLUGS = ["psychiatry-cancel"];

/** 添え書きを出す講座 */
export const MEDICAL_NOTE_COURSE_SLUGS = ["psychiatry-cancel"];
