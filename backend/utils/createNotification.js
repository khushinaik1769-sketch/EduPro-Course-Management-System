
const Notification = require("../models/Notification");

const createNotification = async ({
  recipient,
  sender,
  course,
  title,
  message,
  type,
}) => {
  try {
    const notification = await Notification.create({
      recipient,
      sender,
      course,
      title,
      message,
      type,
    });

    return notification;
  } catch (error) {
    console.error("Create Notification Error:", error);
    throw error;
  }
};

module.exports = createNotification;
