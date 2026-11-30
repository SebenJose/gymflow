export function cn(...classes: (string | false | undefined)[]): string {
  return classes.filter((className): className is string => Boolean(className)).join(' ');
}
