export class UserNotFoundError extends Error {
  constructor(readonly id: number) {
    super(`User with id ${id} was not found.`);
    this.name = this.constructor.name;
  }
}
