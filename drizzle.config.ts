import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: ['./src/entities/chat/api/schema.ts', './src/entities/verse/api/schema.ts'],
  out: './drizzle',
  dialect: 'sqlite',
  driver: 'expo',
});
