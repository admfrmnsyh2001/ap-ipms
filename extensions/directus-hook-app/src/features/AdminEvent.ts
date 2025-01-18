export interface AdminEvent {
  id?: number;
  name: string;
  collection: string;
  key: string;
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  payload?: any;
  at: Date;
}
