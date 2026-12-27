import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
export const collections = {
  projects: defineCollection({
    loader: glob({ pattern: "*.json", base: "./src/projects" }),
    schema: z.object({
      name: z.string(),
      order: z.number(),
      platform: z.enum(["Web", "Móvil", "Escritorio", "Backend"]),
      also: z.array(z.string()).optional(),
      stages: z
        .array(
          z.object({
            period: z.string(),
            title: z.string(),
            description: z.string(),
            tech: z.array(z.string()).optional(),
          }),
        )
        .optional(),
      cover: z.string(),
      color: z.string(),
      summary: z.string(),
      description: z.string(),
      tech: z.array(z.string()),
      platforms: z.array(z.string()).optional(),
      features: z.array(z.string()),
      github: z.url().optional(),
      period: z.string().optional(),
      demoLabel: z.string().optional(),
      related: z.object({ slug: z.string(), label: z.string() }).optional(),
      demo: z.url().optional(),
      landing: z.url().optional(),
      galleryLayout: z.object({
        mobile: z.boolean().optional(),
        wide: z.array(z.number().int().positive()).optional(),
      }).optional(),
      captions: z.array(z.string()).optional(),
      gallery: z.array(z.string()).default([]),
      highlight: z.number().optional(),
    }),
  }),
};
