import { z } from "zod";

export const DiscoverySchema = z.object({
  /** User IDs available in the system (e.g. "user_1001"). */
  available_users: z.array(z.string()),
});

export type Discovery = z.infer<typeof DiscoverySchema>;
