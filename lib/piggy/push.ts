import { notifications } from './api';

export const pushSupported = () =>
  typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

export async function currentSubscription() {
  if (!pushSupported()) return null;
  const registration = await navigator.serviceWorker.getRegistration();
  return (await registration?.pushManager.getSubscription()) ?? null;
}

export async function enablePush(publicKey: string) {
  if ((await Notification.requestPermission()) !== 'granted') {
    throw new Error('Allow notifications in your browser settings to turn on push messages.');
  }
  await navigator.serviceWorker.register('/sw.js');
  const registration = await navigator.serviceWorker.ready;
  const base64 = publicKey.replace(/-/g, '+').replace(/_/g, '/');
  const key = Uint8Array.from(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')), (c) => c.charCodeAt(0));
  const subscription =
    (await registration.pushManager.getSubscription()) ??
    (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }));
  await notifications.subscribe(subscription.toJSON());
}

/** Also used at sign-out, so the next person on this browser gets none of these messages. */
export async function disablePush() {
  const subscription = await currentSubscription();
  if (!subscription) return;
  await notifications.unsubscribe(subscription.endpoint);
  await subscription.unsubscribe();
}
