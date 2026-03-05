import User from "../models/user.model.js";
import Message from "../models/message.model.js";

import cloudinary from "../lib/cloudinary.js";
import { getReceiverSocketId, io } from "../lib/socket.js";

// This function is used to get the list of users for the sidebar, excluding the logged-in user.
//  It retrieves all users from the database except the logged-in user and returns them in the response.
export const getUsersForSidebar = async (req, res) => {
  try {
    const loggedInUserId = req.user._id;

    // We use the $ne (not equal) operator in the MongoDB query to exclude the logged-in user from the results.
    const filteredUsers = await User.find({
      _id: { $ne: loggedInUserId },
    }).select("-password");

    res.status(200).json(filteredUsers);
  } catch (error) {
    console.error("Error in getUsersForSidebar: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// This function is used to get the messages exchanged between the authenticated user and the user with the specified id.
export const getMessages = async (req, res) => {
  try {
    const myId = req.user._id;

    const userToChatId = req.params.id;

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: userToChatId },
        { senderId: userToChatId, receiverId: myId },
      ],

      clearedBy: { $ne: myId },
    });

    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({
      message: "Error fetching messages",
    });
  }
};
// This function is used to send a message from the authenticated user to the user with the specified id.
export const sendMessage = async (req, res) => {
  try {
    const { text, image } = req.body;
    const { id: receiverId } = req.params;
    const senderId = req.user._id;

    let imageUrl;
    if (image) {
      // Upload base64 image to cloudinary.
      //  .uploader.upload() method is used to upload the image to cloudinary and it returns a response object that contains the secure URL of the uploaded image.
      const uploadResponse = await cloudinary.uploader.upload(image);
      imageUrl = uploadResponse.secure_url;
    }

    const newMessage = new Message({
      senderId,
      receiverId,
      text,
      image: imageUrl,
    });

    // We save the new message to the database using the .save() method of the Mongoose model.
    await newMessage.save();

    // After saving the message to the database, we want to emit a "newMessage" event to the receiver using Socket.IO.
    const receiverSocketId = getReceiverSocketId(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", newMessage);
    }

    res.status(201).json(newMessage);
  } catch (error) {
    console.log("Error in sendMessage controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// This clears chat for logged in user only
export const clearChat = async (req, res) => {
  try {
    const myId = req.user._id;

    const userToChatId = req.params.id;

    await Message.updateMany(
      {
        $or: [
          { senderId: myId, receiverId: userToChatId },
          { senderId: userToChatId, receiverId: myId },
        ],
      },

      {
        $addToSet: { clearedBy: myId },
      },
    );

    res.status(200).json({
      message: "Chat cleared for you",
    });
  } catch (error) {
    res.status(500).json({
      message: "Error clearing chat",
    });
  }
};

// This function toggles like and emits socket event
export const toggleLike = async (req, res) => {

  try {

    const message = await Message.findById(req.params.id);

    const userId = req.user._id;


    if (message.likedBy.includes(userId)) {

      message.likedBy.pull(userId);

    } else {

      message.likedBy.push(userId);

    }


    await message.save();


    // emit socket to both users

    const senderSocketId = getReceiverSocketId(message.senderId);

    const receiverSocketId = getReceiverSocketId(message.receiverId);


    if (senderSocketId) {

      io.to(senderSocketId).emit("messageLiked", message);

    }


    if (receiverSocketId) {

      io.to(receiverSocketId).emit("messageLiked", message);

    }


    res.json(message);

  }

  catch (error) {

    console.log(error);

  }

};