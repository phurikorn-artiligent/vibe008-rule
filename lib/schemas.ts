import { z } from "zod";

export const assetTypeSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  description: z.string().optional(),
});

export type AssetTypeValues = z.infer<typeof assetTypeSchema>;
