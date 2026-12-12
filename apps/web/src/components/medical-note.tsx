import { EMERGENCY_CONTACTS, MEDICAL_NOTE_COURSE, MEDICAL_NOTE_GENERAL } from "@/lib/site-config";
import { cn } from "@/lib/utils";

type MedicalNoteProps = {
  variant?: "course" | "general";
  showContacts?: boolean;
  className?: string;
};

/** 医療との関係の添え書き。講座ページ・レッスン再生前・着地ページで共通に使う。 */
export function MedicalNote({ variant = "general", showContacts = false, className }: MedicalNoteProps) {
  return (
    <aside
      role="note"
      className={cn(
        "rounded-2xl border border-[#f1d9a8] bg-[#fffaf0] p-4 text-left text-sm leading-relaxed text-[#5a4a42]",
        className
      )}
    >
      <p className="mb-1 text-xs font-bold text-[#a0712b]">医療を受けている方へ</p>
      <p>{variant === "course" ? MEDICAL_NOTE_COURSE : MEDICAL_NOTE_GENERAL}</p>
      {showContacts && (
        <ul className="mt-3 space-y-1 text-xs">
          {EMERGENCY_CONTACTS.map((c) => (
            <li key={c.tel}>
              {c.name}：
              <a href={`tel:${c.tel.replace(/-/g, "")}`} className="font-bold underline">
                {c.tel}
              </a>
              <span className="text-[#8b7a71]">（{c.note}）</span>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
