import { z } from "zod";

export const LoginSchema = z.object({
  email: z.email(),
  password: z.string(),
});

export type loginSchemaValues = z.infer<typeof LoginSchema>;
