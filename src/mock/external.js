/**
 * The app hands over to three outside websites: bank login, Sejam payment and
 * remote identity check. In mock mode these are simulated instead of opened.
 */
import { BPI_URL, BROKER, PAYMENT_URL } from "../constants";
import { currentUser, save } from "./db";

export default function installExternal({ refreshSession, toast }) {
  document.addEventListener(
    "submit",
    event => {
      if (event.target.getAttribute("action") !== PAYMENT_URL) return;
      event.preventDefault();
      event.stopPropagation();
      currentUser().payment = 1;
      save();
      refreshSession();
    },
    true
  );

  document.addEventListener(
    "click",
    event => {
      const link = event.target.closest && event.target.closest("a[href]");
      const href = link && link.getAttribute("href");
      if (!href || href === "#") return;

      if (BPI_URL && href === BPI_URL) {
        event.preventDefault();
        const user = currentUser();
        user.claimedSpecialAccount = true;
        user.registerByLink = true;
        save();
        refreshSession();
      } else if (href === BROKER.authLink || href === BROKER.mobileAuthLink) {
        event.preventDefault();
        toast("Mock mode: the identity check website would open here.");
      }
    },
    true
  );
}
