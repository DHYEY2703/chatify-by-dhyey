import express from "express";
import { checkAuth, login, logout, signup, updateProfile } from "../controllers/auth.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();


//user authentication routes
router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);

//user profile update route
router.put("/update-profile", protectRoute, updateProfile);

//route to check if the user is authenticated or not
router.get("/check", protectRoute, checkAuth);

export default router;
