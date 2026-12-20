import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./config/db.js";
import { verifyEmailConnection } from "./services/emailService.js";


dotenv.config();

const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    await connectDB();
    try {
      await verifyEmailConnection();
      console.log("SMTP connection successful!");
    } catch (emailError) {
      console.error("SMTP connection failed:", emailError.message);
    }


    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();