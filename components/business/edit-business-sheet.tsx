"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useDataApi } from "@/components/data/data-provider";
import type { BusinessInput, LoadBusinessResult } from "@/lib/data-api";
import { Button } from "@/components/ui/button";
import { ChipGroup } from "@/components/ui/chip";
import { Field, TextArea } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import {
  BUSINESS_TYPE_OPTIONS,
  DEMO_FOCUS_OPTIONS,
  MONTHLY_SKU_OPTIONS,
  PHOTO_METHOD_OPTIONS,
  PRODUCT_CATEGORY_OPTIONS,
} from "@/lib/airtable/schema";
import type { Business } from "@/lib/types";
import { Sheet } from "@/components/ui/sheet";

type Mode = "modal" | "page";

type Props = {
  mode: Mode;
  /** Null while the route params load. */
  id: string | null;
};

const FORM_ID = "edit-business-form";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function toInput(b: Business): BusinessInput {
  return {
    name: b.name,
    contactName: b.contactName ?? "",
    role: b.role ?? "",
    phone: b.phone ?? "",
    email: b.email ?? "",
    address: b.address ?? "",
    instagram: b.instagram ?? "",
    productCategories: b.productCategories,
    businessType: b.businessType,
    photoMethod: b.photoMethod,
    monthlySkus: b.monthlySkus,
    painPoint: b.painPoint ?? "",
    demoFocus: b.demoFocus,
  };
}

type Loaded = { id: string; result: LoadBusinessResult; at: number };

export function EditBusinessSheet({ mode, id }: Props) {
  const router = useRouter();
  const { loadBusinessForEdit } = useDataApi();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [saving, setSaving] = useState(false);

  // Next keeps a closed route mounted (hidden), and React re-runs effects each time it shows again.
  // So this loads fresh values on every open, never a copy from before the last save.
  useEffect(() => {
    if (!id) return;
    let live = true;
    loadBusinessForEdit(id)
      .catch((): LoadBusinessResult => ({ ok: false, missing: false }))
      .then((result) => live && setLoaded({ id, result, at: Date.now() }));
    return () => {
      live = false;
    };
  }, [id, loadBusinessForEdit]);

  const result = loaded && loaded.id === id ? loaded.result : null;
  const business = result?.ok ? result.business : null;

  const close = useCallback(() => {
    setLoaded(null);
    if (mode === "modal") router.back();
    else router.replace(id ? `/business/${id}` : "/businesses");
  }, [mode, router, id]);

  return (
    <Sheet
      title="Edit business"
      subtitle={business?.name}
      onClose={close}
      footer={
        <>
          <Button variant="secondary" className="flex-1" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} className="flex-1" disabled={!business || saving} aria-busy={saving}>
            {saving ? "Saving" : "Save changes"}
          </Button>
        </>
      }
    >
      {business && loaded ? (
        <EditForm key={loaded.at} business={business} onSaved={close} onSavingChange={setSaving} />
      ) : result && !result.ok ? (
        <p className="py-10 text-center text-[15px] text-ink-muted">
          {result.missing ? "This business doesn\u2019t exist or was archived." : "Couldn\u2019t reach the database. Try again."}
        </p>
      ) : (
        <div aria-busy="true" aria-label="Loading" className="animate-pulse space-y-5 pt-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-[50px] rounded-chip bg-card" />
          ))}
        </div>
      )}
    </Sheet>
  );
}

function EditForm({
  business,
  onSaved,
  onSavingChange,
}: {
  business: Business;
  onSaved: () => void;
  onSavingChange: (saving: boolean) => void;
}) {
  const toast = useToast();
  const { updateBusiness } = useDataApi();
  const [v, setV] = useState<BusinessInput>(() => toInput(business));
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const set = <K extends keyof BusinessInput>(key: K) => (value: BusinessInput[K]) => setV((s) => ({ ...s, [key]: value }));

  function setPhotoMethod(next: string[]) {
    // "None" can't go with other methods: picking it clears the rest, and the rest clear it.
    const added = next.find((m) => !v.photoMethod.includes(m));
    if (added === "None") set("photoMethod")(["None"]);
    else set("photoMethod")(next.filter((m) => m !== "None"));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next = {
      ...(!v.name.trim() && { name: "Add a brand name." }),
      ...(v.email.trim() && !EMAIL.test(v.email.trim()) && { email: "Check the email address." }),
    };
    setErrors(next);
    if (Object.keys(next).length) return;
    onSavingChange(true);
    const result = await updateBusiness(business.id, v).catch(() => null);
    onSavingChange(false);
    if (result?.ok) {
      toast({ message: "Changes saved." });
      onSaved();
    } else {
      const message = result?.message ?? "Couldn't update. Try again.";
      if (message.includes("name")) setErrors({ name: message });
      toast({ message, tone: "error" });
    }
  }

  const text = (key: "name" | "contactName" | "role" | "phone" | "email" | "address" | "instagram" | "painPoint") => ({
    value: v[key],
    onChange: (e: { target: { value: string } }) => set(key)(e.target.value),
  });

  return (
    <form id={FORM_ID} onSubmit={onSubmit} noValidate className="space-y-5 pt-1">
      <div>
        <Field label="Brand name" required autoComplete="off" aria-invalid={!!errors.name} {...text("name")} />
        {errors.name && <FieldError>{errors.name}</FieldError>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Contact name" autoComplete="off" {...text("contactName")} />
        <Field label="Role / Title" autoComplete="off" {...text("role")} />
      </div>
      <Field label="Phone" type="tel" inputMode="tel" autoComplete="off" {...text("phone")} />
      <div>
        <Field
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="off"
          aria-invalid={!!errors.email}
          {...text("email")}
        />
        {errors.email && <FieldError>{errors.email}</FieldError>}
      </div>
      <TextArea label="Address" rows={2} {...text("address")} />
      <Field label="Instagram" placeholder="@handle or link" autoComplete="off" {...text("instagram")} />

      <Group label="Product category">
        <ChipGroup
          multi
          label="Product category"
          options={PRODUCT_CATEGORY_OPTIONS}
          value={v.productCategories}
          onChange={set("productCategories")}
        />
      </Group>
      <Group label="Business type">
        <ChipGroup
          label="Business type"
          options={BUSINESS_TYPE_OPTIONS}
          value={v.businessType}
          onChange={set("businessType")}
        />
      </Group>
      <Group label="Current photo method">
        <ChipGroup
          multi
          label="Current photo method"
          options={PHOTO_METHOD_OPTIONS}
          value={v.photoMethod}
          onChange={setPhotoMethod}
        />
      </Group>
      <Group label="Monthly SKU volume">
        <ChipGroup
          label="Monthly SKU volume"
          options={MONTHLY_SKU_OPTIONS}
          value={v.monthlySkus}
          onChange={set("monthlySkus")}
        />
      </Group>
      <TextArea label="Pain point" rows={3} {...text("painPoint")} />
      <Group label="Recommended demo focus">
        <ChipGroup
          multi
          label="Recommended demo focus"
          options={DEMO_FOCUS_OPTIONS}
          value={v.demoFocus}
          onChange={set("demoFocus")}
        />
      </Group>
    </form>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-ink" aria-hidden>
        {label}
      </p>
      {children}
    </div>
  );
}

function FieldError({ children }: { children: ReactNode }) {
  return <p className="mt-2 text-[13px] text-rose-deep">{children}</p>;
}
