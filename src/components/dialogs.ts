export const CART_ID = "cart-drawer";
export const MENU_ID = "menu-drawer";

const dialog = (id: string) => document.getElementById(id) as HTMLDialogElement | null;

export function openDialog(id: string) {
  const element = dialog(id);
  if (element && !element.open) element.showModal();
}
export const closeDialog = (id: string) => dialog(id)?.close();

let pressedOn: EventTarget | null = null;

/**
 * Closes a dialog when its backdrop is clicked. Backdrop clicks land on the dialog itself, and so
 * does a text selection dragged out of a field, so the press must have started there too.
 */
export const closeOnBackdrop = {
  onPointerDown: (event: React.PointerEvent<HTMLDialogElement>) => {
    pressedOn = event.target;
  },
  onClick: (event: React.MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget && pressedOn === event.currentTarget) event.currentTarget.close();
  },
};
