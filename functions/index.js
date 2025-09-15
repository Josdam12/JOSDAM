"use strict";

// 🔧 Import necessary modules
const { setGlobalOptions } = require("firebase-functions");
const functions = require("firebase-functions");
const admin = require("firebase-admin");
const nodemailer = require("nodemailer");
const logger = require("firebase-functions/logger");

// 🚀 Initialize Firebase Admin SDK
admin.initializeApp();

// 🌍 Global function settings
setGlobalOptions({ maxInstances: 10 });

// 🔐 Secure environment variables from Firebase config
const gmailEmail = functions.config().gmail.email;
const gmailPass = functions.config().gmail.password;
const notifyEmail = functions.config().gmail.notify;

// 📬 Configure Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: gmailEmail,
    pass: gmailPass,
  },
});

// 📩 Cloud Function: Notify on new teacher request
exports.notifyTeacherRequest = functions
  .region("europe-west1")
  .firestore.document("teacherRequests/{requestId}")
  .onCreate(async (snap) => {
    const data = snap.data();

    const mailOptions = {
      from: `JOSDAM Notifier <${gmailEmail}>`,
      to: notifyEmail,
      subject: `New Teacher Request: ${data.subject}`,
      html: `
        <h2>New Teacher Request Submitted</h2>
        <p><strong>Subject:</strong> ${data.subject}</p>
        <p><strong>Mode:</strong> ${data.mode}</p>
        <p><strong>Location:</strong> ${data.location}</p>
        <p><strong>Notes:</strong> ${data.notes}</p>
        <p><strong>From:</strong> ${data.email} (UID: ${data.uid})</p>
        <p><em>Sent automatically by JOSDAM</em></p>
      `,
    };

    try {
      await transporter.sendMail(mailOptions);
      logger.info("✅ Email sent for teacher request.");
    } catch (error) {
      logger.error("❌ Failed to send email:", error);
    }
  });
