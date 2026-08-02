/**
 * Optional markdown worker entry for large documents.
 * The main pipeline runs on the main thread with debounce today;
 * this module is ready for offloading via a Web Worker if needed.
 */
export type MarkdownWorkerRequest = {
  id: string;
  markdown: string;
  shikiTheme?: string;
};

export type MarkdownWorkerResponse = {
  id: string;
  html: string;
  error?: string;
};
