export interface DomainEvent {
  name: string;
  collection?: string;
  key?: string;
  at: Date;
}
