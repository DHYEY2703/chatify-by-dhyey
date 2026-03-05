import jwt from "jsonwebtoken";

// This function generates a JWT token for the authenticated user and sets it in the cookies of the response.
export const generateToken = (userId, res) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  // Set the token in the cookies of the response with appropriate options for security and expiration.
  res.cookie("jwt", token, {
    maxAge: 7 * 24 * 60 * 60 * 1000, // Milliseconds in 7 days
    httpOnly: true, // prevent XSS attacks cross-site scripting attacks
    sameSite: "strict", // CSRF attacks cross-site request forgery attacks
    secure: process.env.NODE_ENV !== "development",
  });

  return token;
}; 



  
