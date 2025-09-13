import React from "react";

const NotificationPanel: React.FC = () => {
  // Using mock notifications for now - no Redux state needed

  // Mock notifications for now
  const mockNotifications = [
    {
      id: 1,
      title: "New Appointment",
      message: "You have a new appointment scheduled for tomorrow at 10:00 AM",
      time: "2 minutes ago",
      type: "appointment",
      unread: true,
    },
    {
      id: 2,
      title: "Prescription Ready",
      message: "Your prescription is ready for pickup",
      time: "1 hour ago",
      type: "prescription",
      unread: true,
    },
    {
      id: 3,
      title: "Payment Received",
      message: "Payment of $150 has been received",
      time: "3 hours ago",
      type: "payment",
      unread: false,
    },
  ];

  return (
    <div className="fixed top-16 right-4 z-40 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Notifications
        </h3>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {mockNotifications.map((notification) => (
          <div
            key={notification.id}
            className={`p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 ${
              notification.unread ? "bg-blue-50 dark:bg-blue-900/20" : ""
            }`}
          >
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div
                  className={`h-2 w-2 rounded-full ${
                    notification.unread ? "bg-blue-500" : "bg-gray-300"
                  }`}
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {notification.title}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {notification.message}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  {notification.time}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <button className="w-full text-center text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300">
          View all notifications
        </button>
      </div>
    </div>
  );
};

export default NotificationPanel;
