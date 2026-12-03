"use client";

import { useState } from "react";
import { Sheet } from "./sheet";
import { Button, Field, Textarea } from "./ui";
import { useT } from "@/lib/i18n/client";

export function ReplySheet({ open, onClose, onSend }: { open: boolean; onClose: () => void; onSend: (text: string) => void }) {
  const t = useT();
  const [text, setText] = useState("");
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t("תגובה לביקורת")}
      footer={
        <Button
          className="w-full"
          disabled={!text.trim()}
          onClick={() => {
            onSend(text);
            setText("");
          }}
        >
          {t("פרסום התגובה")}
        </Button>
      }
    >
      <p className="mb-3 text-[15px] text-muted">{t("התגובה תופיע מתחת לביקורת בכרטיס המפעיל. אפשר להגיב פעם אחת, אז כדאי לכתוב בנחת.")}</p>
      <Field label={t("התגובה שלכם")} htmlFor="reply-text">
        <Textarea id="reply-text" rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder={t("תודה! שמחנו לחגוג איתכם.")} />
      </Field>
    </Sheet>
  );
}
