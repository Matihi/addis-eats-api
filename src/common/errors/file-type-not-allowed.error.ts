export class FileTypeNotAllowedError extends Error {
  constructor(readonly message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}
