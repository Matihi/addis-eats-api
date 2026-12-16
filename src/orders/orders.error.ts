export class OrderNotFoundError extends Error {
  constructor(readonly id: number) {
    super(`Order with id ${id} was not found.`);
    this.name = this.constructor.name;
  }
}

export class CourierIdNotSuppliedError extends Error {
  constructor() {
    super(`courierId was not supplied.`);
    this.name = this.constructor.name;
  }
}
