export interface Message {
  type: string;
  id?: string;
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  payload?: any;
}
