import Notification from '../models/Notification.js';
import { syncAutomationVisibility } from '../services/notificationService.js';

export const getNotifications = async (req, res, next) => {
  try {
    await syncAutomationVisibility();

    const notifications = await Notification.find({
      user: req.user._id,
    })
      .sort({ createdAt: -1 })
      .limit(25)
      .populate('classroom', 'name')
      .populate('task', 'title status')
      .populate('announcement', 'title');

    res.status(200).json({
      unreadCount: notifications.filter((notification) => !notification.readAt)
        .length,
      notifications,
    });
  } catch (error) {
    next(error);
  }
};

export const markNotificationRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id,
      },
      {
        readAt: new Date(),
      },
      {
        new: true,
      }
    );

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found.' });
    }

    res.status(200).json(notification);
  } catch (error) {
    next(error);
  }
};

export const markAllNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      {
        user: req.user._id,
        readAt: null,
      },
      {
        $set: { readAt: new Date() },
      }
    );

    res.status(200).json({ message: 'All notifications marked as read.' });
  } catch (error) {
    next(error);
  }
};
