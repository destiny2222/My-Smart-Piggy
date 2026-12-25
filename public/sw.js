// Shows Smart Piggy push messages and opens the inbox when one is tapped.
self.addEventListener('push', (event) => {
  const { title, body, type, notification_id } = event.data.json();
  event.waitUntil(
    self.registration.showNotification(title, { body, icon: '/icon.svg', data: { type, notification_id } }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow('/notifications'));
});
