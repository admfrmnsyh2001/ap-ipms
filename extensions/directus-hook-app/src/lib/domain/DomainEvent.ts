export interface DomainEvent {
  name: string;
  collection: string;
  key: string;
  at: Date;
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  payload: any;
}
