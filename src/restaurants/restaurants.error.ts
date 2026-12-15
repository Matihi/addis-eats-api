export class RestaurantNotFoundError extends Error {
  constructor(readonly id: number) {
    super(`Restaurant with id ${id} was not found.`);
    this.name = this.constructor.name;
  }
}

export class RestaurantClosedError extends Error {
  constructor(readonly id: number) {
    super(`Restaurant with id ${id} is currently closed.`);
    this.name = this.constructor.name;
  }
}
