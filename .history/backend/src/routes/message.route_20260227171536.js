import express from "express";

import { protectRoute } from "../middleware/auth.middleware.js";

import {
    getMessages,
    getUsersForSidebar,
    sendMessage,
    clearChat,
    toggleLike,
} from "../controllers/message.controller.js";

const router = express.Router();

// route to get users for sidebar
router.get("/users", protectRoute, getUsersForSidebar);


// route to clear chat
router.delete("/clear/:id", protectRoute, clearChat);

// route to toggle like
router.put("/like/:id", protectRoute, toggleLike);

// route to send message
router.post("/send/:id", protectRoute, sendMessage);


// route to get messages
router.get("/:id", protectRoute, getMessages);



export default router;
