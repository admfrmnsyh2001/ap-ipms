export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    readonly body: any,
  ) {
    super(message);
  }
}
