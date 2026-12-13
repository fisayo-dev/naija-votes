import "server-only";
import { Avatar, Style } from "@dicebear/core";
import jonna from "@dicebear/styles/jonna.json";

/** DiceBear v11 "Jonna" (CC0). Swap the import above to try another style. */
const style = new Style(jonna);

/**
 * A voter's DiceBear avatar as a data URI. Rendered here on the server from the
 * user's opaque id, so no name or email ever goes to a third party.
 */
export function userAvatar(seed: string) {
  return new Avatar(style, { seed }).toDataUri();
}
