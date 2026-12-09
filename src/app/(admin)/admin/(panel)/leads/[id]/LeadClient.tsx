"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { addLeadNote, deleteLead, deleteLeadNote } from "../../../actions";
import { Btn, Card, ConfirmDialog, useToast } from "@/components/admin/ui";

type Note = { id: string; body: string; author_id: string | null; author_name: string | null; created_at: string };

export function LeadNotes({ leadId, notes, currentUserId, canDeleteAll }: { leadId: string; notes: Note[]; currentUserId: string; canDeleteAll: boolean }) {
  const [text, setText] = useState("");
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();

  return (
    <Card title={`ملاحظات داخلية (${notes.length})`}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim() || pending) return;
          start(async () => {
            const r = await addLeadNote(leadId, text);
            if (r.ok) {
              setText("");
              router.refresh();
            } else toast("error", r.error);
          });
        }}
        className="grid gap-3"
      >
        <label className="sr-only" htmlFor="note">ملاحظة</label>
        <textarea id="note" value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={4000} placeholder="اكتب ملاحظة داخلية (لا تظهر للعميل)..." className="w-full border border-line p-3 text-sm outline-none focus:border-navy-900" />
        <div className="flex justify-end">
          <Btn loading={pending} disabled={!text.trim()}>إضافة ملاحظة</Btn>
        </div>
      </form>
      <ul className="mt-6 grid gap-3">
        {notes.map((n) => (
          <li key={n.id} className="group bg-paper p-4">
            <div className="flex items-center justify-between gap-3 text-xs text-muted">
              <span><span className="font-semibold text-navy-900">{n.author_name ?? "—"}</span> · {new Date(n.created_at).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" })}</span>
              {(canDeleteAll || n.author_id === currentUserId) && (
                <button
                  type="button"
                  aria-label="حذف الملاحظة"
                  className="text-muted opacity-0 transition-opacity group-hover:opacity-100 hover:text-danger focus:opacity-100"
                  onClick={() =>
                    start(async () => {
                      const r = await deleteLeadNote(n.id, leadId);
                      if (r.ok) router.refresh();
                      else toast("error", r.error);
                    })
                  }
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
            <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap">{n.body}</p>
          </li>
        ))}
        {notes.length === 0 && <li className="text-sm text-muted">لا توجد ملاحظات بعد.</li>}
      </ul>
    </Card>
  );
}

export function DeleteLeadButton({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();
  return (
    <>
      <Btn variant="danger" onClick={() => setOpen(true)}>
        <Trash2 className="h-4 w-4" /> حذف الطلب
      </Btn>
      <ConfirmDialog
        open={open}
        danger
        title="حذف الطلب نهائيًا؟"
        body="سيتم حذف الطلب وكل الملاحظات والمرفقات المرتبطة به. لا يمكن التراجع عن هذا الإجراء."
        confirmLabel="حذف نهائي"
        loading={pending}
        onCancel={() => setOpen(false)}
        onConfirm={() =>
          start(async () => {
            const r = await deleteLead(id);
            if (r.ok) {
              toast("ok", r.message ?? "تم الحذف");
              router.push("/admin/leads");
              router.refresh();
            } else {
              toast("error", r.error);
              setOpen(false);
            }
          })
        }
      />
    </>
  );
}
