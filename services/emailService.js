const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
    service: 'Gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Email service functions
const emailService = {
    // Send notification when user clicks Continue on page2
    async sendPage2ContinueNotification(application) {
        try {
            const mailOptions = {
                from: process.env.EMAIL_USER,
                to: process.env.ADMIN_EMAIL,
                subject: `New Visa Application Started - ${application.firstName} ${application.lastName}`,
                html: `
                    <h2>New Visa Application - Step 1 Completed</h2>
                    <p>A user has started a new visa application and completed the first step.</p>
                    
                    <h3>Application Details:</h3>
                    <table border="1" cellpadding="10" cellspacing="0" style="border-collapse: collapse;">
                        <tr><th>Field</th><th>Value</th></tr>
                        <tr><td>Application ID</td><td>${application._id}</td></tr>
                        <tr><td>Destination</td><td>${application.destination}</td></tr>
                        <tr><td>Visa Type</td><td>${application.visaType}</td></tr>
                        <tr><td>Citizenship</td><td>${application.citizenship}</td></tr>
                        <tr><td>Timestamp</td><td>${new Date(application.createdAt).toLocaleString()}</td></tr>
                    </table>
                    
                    <p><strong>Note:</strong> User has completed page 1 and clicked Continue to proceed to personal details.</p>
                `
            };

            await transporter.sendMail(mailOptions);
            console.log('Page 2 continue notification sent successfully');
        } catch (error) {
            console.error('Error sending page 2 notification:', error);
        }
    },

    // Send notification when user submits final application
    async sendFinalSubmissionNotification(application) {
        try {
            const mailOptions = {
                from: process.env.EMAIL_USER,
                to: process.env.ADMIN_EMAIL,
                subject: `Visa Application Submitted - ${application.firstName} ${application.lastName}`,
                html: `
                    <h2>Visa Application Fully Submitted</h2>
                    <p>A user has completed and submitted their visa application with payment information.</p>
                    
                    <h3>Personal Details:</h3>
                    <table border="1" cellpadding="10" cellspacing="0" style="border-collapse: collapse;">
                        <tr><th>Field</th><th>Value</th></tr>
                        <tr><td>Application ID</td><td>${application._id}</td></tr>
                        <tr><td>First Name</td><td>${application.firstName}</td></tr>
                        <tr><td>Last Name</td><td>${application.lastName}</td></tr>
                        <tr><td>Email</td><td>${application.email}</td></tr>
                        <tr><td>Phone</td><td>${application.phone}</td></tr>
                        <tr><td>Passport Citizenship</td><td>${application.passportCitizenship}</td></tr>
                    </table>
                    
                    <h3>Application Details:</h3>
                    <table border="1" cellpadding="10" cellspacing="0" style="border-collapse: collapse;">
                        <tr><th>Field</th><th>Value</th></tr>
                        <tr><td>Destination</td><td>${application.destination}</td></tr>
                        <tr><td>Visa Type</td><td>${application.visaType}</td></tr>
                        <tr><td>Citizenship</td><td>${application.citizenship}</td></tr>
                    </table>
                    
                    <h3>Payment Information:</h3>
                    <table border="1" cellpadding="10" cellspacing="0" style="border-collapse: collapse;">
                        <tr><th>Field</th><th>Value</th></tr>
                        <tr><td>Payment Method</td><td>${application.paymentMethod}</td></tr>
                        <tr><td>Amount</td><td>AUD 4,500.00</td></tr>
                        <tr><td>Submission Date</td><td>${new Date(application.updatedAt).toLocaleString()}</td></tr>
                        <tr><td>Status</td><td>${application.status}</td></tr>
                    </table>
                    
                    <p><strong>Action Required:</strong> Please review this application and contact the applicant if needed.</p>
                `
            };

            await transporter.sendMail(mailOptions);
            console.log('Final submission notification sent successfully');
        } catch (error) {
            console.error('Error sending final submission notification:', error);
        }
    }
};

module.exports = emailService;