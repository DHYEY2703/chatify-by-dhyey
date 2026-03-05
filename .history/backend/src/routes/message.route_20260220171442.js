import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { getMessages, getUsersForSidebar, sendMessage } from "../controllers/message.controller.js";

const router = express.Router();

// route to get the listof users to be displayed in the sidebar and the last message exchanged with each user
router.get("/users", protectRoute, getUsersForSidebar);

// route to get the messages exchanged between the authenticated user and the user with the specified id
router.get("/:id", protectRoute, getMessages);


// route to send a message from the authenticated user to the user with the specified id
router.post("/send/:id", protectRoute, sendMessage);

export default router;
