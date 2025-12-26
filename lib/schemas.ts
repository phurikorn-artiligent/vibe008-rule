import { z } from "zod";

export const assetTypeSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  description: z.string().optional(),
});

export type AssetTypeValues = z.infer<typeof assetTypeSchema>;

export const assetSchema = z.object({
  code: z.string().min(1, "Asset Code is required"),
  name: z.string().min(1, "Name is required"),
  typeId: z.number(),
  serialNumber: z.string().optional(),
  status: z.enum(["AVAILABLE", "IN_USE", "MAINTENANCE", "RETIRED"]).default("AVAILABLE"),
  purchaseDate: z.date().optional(),
  price: z.coerce.number().optional(),
});

export type AssetValues = z.infer<typeof assetSchema>;
