import { config } from 'dotenv';
config();

import '@/ai/flows/receive-contextual-tips.ts';
import '@/ai/flows/suggest-optimized-schedule.ts';
import '@/ai/flows/export-to-google-sheet.ts';
