import express from "express";

import { protectRoute } from "../middleware/auth.middleware.js";

import {
    getMessages,
    getUsersForSidebar,
    sendMessage,
    clearChat
} from "../controllers/message.controller.js";


const router = express.Router();


// route to get users for sidebar
router.get("/users", protectRoute, getUsersForSidebar);


// route to get messages
router.get("/:id", protectRoute, getMessages);


// route to send message
router.post("/send/:id", protectRoute, sendMessage);


// route to clear chat
router.delete("/clear/:id", protectRoute, clearChat);


export default router;