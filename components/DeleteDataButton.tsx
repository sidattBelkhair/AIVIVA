"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { deleteAllData } from "@/lib/storage";
import { deleteCloudSessions } from "@/lib/sync";

export function DeleteDataButton() {
  const t = useTranslations("data");
  const [open, setOpen] = useState(false);

  async function confirm() {
    setOpen(false);
    deleteAllData();
    const cloudDeleted = await deleteCloudSessions().catch(() => false);
    if (cloudDeleted) toast.success(t("deleted"));
    else toast.error(t("cloudFailed"));
  }

  return (
    <>
      <Button variant="destructive" size="lg" onClick={() => setOpen(true)}>
        <Trash2 aria-hidden="true" />
        {t("delete")}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent showCloseButton={false}>
          <DialogTitle>{t("confirmTitle")}</DialogTitle>
          <DialogDescription>{t("confirmBody")}</DialogDescription>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" size="lg" onClick={() => setOpen(false)}>
              {t("cancel")}
            </Button>
            <Button variant="destructive" size="lg" onClick={confirm}>
              {t("delete")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
