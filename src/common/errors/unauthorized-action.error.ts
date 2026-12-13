export class UnauthorizedActionError extends Error {
  constructor(readonly message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}
