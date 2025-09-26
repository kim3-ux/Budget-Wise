// src/ai/flows/export-to-google-sheet.ts
'use server';
/**
 * @fileOverview Exports a daily task report to a Google Sheet.
 *
 * - exportToGoogleSheet - A function that writes task data to a Google Sheet.
 * - ExportToGoogleSheetInput - The input type for the exportToGoogleSheet function.
 * - ExportToGoogleSheetOutput - The return type for the exportToGoogleSheet function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { google } from 'googleapis';

const TaskSchema = z.object({
  id: z.string(),
  description: z.string(),
  estimatedTime: z.number(),
  priority: z.string(),
  completed: z.boolean(),
  startTime: z.string(),
});

export const ExportToGoogleSheetInputSchema = z.object({
  tasks: z.array(TaskSchema),
  spreadsheetId: z.string().describe('The ID of the Google Sheet.'),
});
export type ExportToGoogleSheetInput = z.infer<
  typeof ExportToGoogleSheetInputSchema
>;

export const ExportToGoogleSheetOutputSchema = z.object({
  updatedRange: z.string(),
  updatedRows: z.number(),
  updatedCells: z.number(),
});
export type ExportToGoogleSheetOutput = z.infer<
  typeof ExportToGoogleSheetOutputSchema
>;

async function writeToSheet(
  input: ExportToGoogleSheetInput
): Promise<ExportToGoogleSheetOutput> {
  const auth = new google.auth.GoogleAuth({
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    // You'll need to set up authentication, e.g., using a service account
    // and setting GOOGLE_APPLICATION_CREDENTIALS environment variable.
  });
  const authClient = await auth.getClient();
  const sheets = google.sheets({ version: 'v4', auth: authClient });

  const values = [
    [
      'ID',
      'Description',
      'Priority',
      'Start Time',
      'Estimated Time (min)',
      'Completed',
    ],
    ...input.tasks.map(task => [
      task.id,
      task.description,
      task.priority,
      task.startTime,
      task.estimatedTime,
      task.completed,
    ]),
  ];

  const resource = {
    values,
  };

  const sheetName = `Sheet1`; // Or make this dynamic
  const range = `${sheetName}!A1`;

  try {
    const response = await sheets.spreadsheets.values.update({
      spreadsheetId: input.spreadsheetId,
      range: range,
      valueInputOption: 'RAW',
      requestBody: resource,
    });
    return {
      updatedRange: response.data.updatedRange || '',
      updatedRows: response.data.updatedRows || 0,
      updatedCells: response.data.updatedCells || 0,
    };
  } catch (err) {
    console.error('The API returned an error: ' + err);
    throw new Error('Failed to write to Google Sheet.');
  }
}

const writeToSheetTool = ai.defineTool(
  {
    name: 'writeToSheetTool',
    description: 'Writes the provided task data to a Google Sheet.',
    inputSchema: ExportToGoogleSheetInputSchema,
    outputSchema: ExportToGoogleSheetOutputSchema,
  },
  async input => {
    return await writeToSheet(input);
  }
);

const exportToGoogleSheetFlow = ai.defineFlow(
  {
    name: 'exportToGoogleSheetFlow',
    inputSchema: ExportToGoogleSheetInputSchema,
    outputSchema: ExportToGoogleSheetOutputSchema,
  },
  async input => {
    return await writeToSheetTool(input);
  }
);

export async function exportToGoogleSheet(
  input: ExportToGoogleSheetInput
): Promise<ExportToGoogleSheetOutput> {
  return exportToGoogleSheetFlow(input);
}
