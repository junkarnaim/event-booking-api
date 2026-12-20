
import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./config/db.js";
import { verifyEmailConnection } from "./services/emailService.js";

dotenv.config();

const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    await connectDB();

    // Start the API without waiting for SMTP verification.
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

    // Verify email separately in the background.
    verifyEmailConnection()
      .then(() => {
        console.log("SMTP connection successful!");
      })
      .catch((error) => {
        console.error("SMTP connection failed:", error.message);
      });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
