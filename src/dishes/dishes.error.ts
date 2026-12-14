export class DishNotFoundError extends Error {
  constructor(readonly id: number) {
    super(`Dish with id ${id} was not found.`);
    this.name = this.constructor.name;
  }
}
