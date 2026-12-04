import { z } from "zod";

export const checkoutSchema = z.object({
  firstName: z.string().trim().min(1, "Indiquez votre prénom.").max(80),
  lastName: z.string().trim().min(1, "Indiquez votre nom.").max(80),
  email: z.email("Indiquez un e-mail valide."),
  address1: z.string().trim().min(4, "Indiquez votre adresse.").max(160),
  zip: z.string().trim().regex(/^\d{5}$/, "Indiquez un code postal à 5 chiffres."),
  city: z.string().trim().min(1, "Indiquez votre ville.").max(80),
  country: z.literal("France"),
});

export const returnCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(4, "Indiquez le code inscrit sous le pot.")
    .max(40)
    .transform((value) => value.toUpperCase()),
});

export const slimCartSchema = z.object({
  id: z.string().min(1).max(200),
  lines: z
    .array(
      z.object({
        id: z.string().min(1).max(240),
        merchandiseId: z.string().min(1).max(200),
        quantity: z.number().int().positive().max(99),
        attributes: z.array(z.object({ key: z.string().max(40), value: z.string().max(200) })).max(8),
      }),
    )
    .max(40),
});

export const voucherSchema = z.object({
  code: z.string().min(4).max(40),
  cents: z.number().int().positive().max(100_000),
  jarCode: z.string().min(4).max(40),
});

export const orderSchema = z.object({
  number: z.string().min(4).max(40),
  createdAt: z.string(),
  email: z.string(),
  buyerName: z.string(),
  address: z.string(),
  lines: z.array(
    z.object({
      title: z.string(),
      variantTitle: z.string(),
      quantity: z.number().int().positive(),
      unitPrice: z.number().int().nonnegative(),
      isDeposit: z.boolean(),
    }),
  ),
  returnCodes: z.array(
    z.object({
      code: z.string(),
      cents: z.number().int().nonnegative(),
      label: z.string(),
    }),
  ),
  subtotal: z.number().int().nonnegative(),
  deposit: z.number().int().nonnegative(),
  discount: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
  voucherCode: z.string().nullable(),
});

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (key && !fields[key]) fields[key] = issue.message;
  }
  return fields;
}
