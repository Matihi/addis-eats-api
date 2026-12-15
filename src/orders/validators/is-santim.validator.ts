import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'isSantim', async: false })
export class IsSantimConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return (
      Number.isInteger(value) &&
      (value as number) > 0 &&
      (value as number) <= 100_000_00
    );
  }
  defaultMessage(validationArguments?: ValidationArguments): string {
    return (
      `${validationArguments?.property} must be a whole number of santim, ` +
      `between 1 and 10,000,000(100,000 ETB)`
    );
  }
}
