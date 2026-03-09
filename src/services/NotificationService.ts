import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const NotificationService = {
  async requestPermissions(): Promise<boolean> {
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  },

  async scheduleRentReminder(
    paymentId: string,
    month: string,
    amount: number,
    dueDate: Date,
    type: 'before' | 'due' | 'overdue'
  ): Promise<void> {
    let trigger: Date;
    let title: string;
    let body: string;
    if (type === 'before') {
      trigger = new Date(dueDate);
      trigger.setDate(trigger.getDate() - 3);
      title = 'Rent due soon';
      body = `Your rent of $${amount} for ${month} is due in 3 days.`;
    } else if (type === 'due') {
      trigger = new Date(dueDate);
      title = 'Rent due today';
      body = `Your rent of $${amount} for ${month} is due today.`;
    } else {
      trigger = new Date(dueDate);
      trigger.setDate(trigger.getDate() + 3);
      title = 'Rent overdue';
      body = `Your rent of $${amount} for ${month} is overdue. Please pay as soon as you can.`;
    }
    if (trigger.getTime() <= Date.now()) return;
    await Notifications.scheduleNotificationAsync({
      content: { title, body, data: { paymentId } },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: trigger,
      },
      identifier: `rent-${paymentId}-${type}`,
    });
  },

  async cancelRentReminder(paymentId: string): Promise<void> {
    await Notifications.cancelScheduledNotificationAsync(`rent-${paymentId}-before`);
    await Notifications.cancelScheduledNotificationAsync(`rent-${paymentId}-due`);
    await Notifications.cancelScheduledNotificationAsync(`rent-${paymentId}-overdue`);
  },
};
