/**
 * Wspólne typy dla warstwy Server Actions.
 * Każda akcja zwraca spójny ActionResult<T>, co ułatwia
 * obsługę stanu w formularzach (useActionState).
 */

export type ActionResult<T = void> =
  | (T extends void ? { success: true } : { success: true; data: T })
  | { success: false; error: string }
  | null;

/** Pomocnik do sprawdzenia sukcesu z typowaniem. */
export function isSuccess<T>(
  result: ActionResult<T>
): result is T extends void ? { success: true } : { success: true; data: T } {
  return result !== null && result.success === true;
}

/** Pomocnik do sprawdzenia błędu z typowaniem. */
export function isError(
  result: ActionResult<unknown>
): result is { success: false; error: string } {
  return result !== null && result.success === false;
}
