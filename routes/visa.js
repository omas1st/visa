const express = require('express');
const router = express.Router();
const { countries } = require('countries-list');
const mongoose = require('mongoose');
const multer = require('multer');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const Application = require('../model/Application');
const nodemailer = require('nodemailer');

// Email transporter configuration
const transporter = nodemailer.createTransporter({
    service: 'Gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Email sending functions
const sendPage2ContinueNotification = async (application) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.ADMIN_EMAIL,
            subject: `New Visa Application Started - ${application.firstName || 'Applicant'}`,
            html: `
                <h2>New Visa Application - Step 1 Completed</h2>
                <p>A user has started a new visa application and completed the first step.</p>
                
                <h3>Application Details:</h3>
                <table border="1" cellpadding="10" cellspacing="0" style="border-collapse: collapse; width: 100%;">
                    <tr style="background-color: #f2f2f2;"><th style="padding: 8px; text-align: left;">Field</th><th style="padding: 8px; text-align: left;">Value</th></tr>
                    <tr><td style="padding: 8px;"><strong>Application ID</strong></td><td style="padding: 8px;">${application._id}</td></tr>
                    <tr><td style="padding: 8px;"><strong>Destination</strong></td><td style="padding: 8px;">${application.destination}</td></tr>
                    <tr><td style="padding: 8px;"><strong>Visa Type</strong></td><td style="padding: 8px;">${application.visaType}</td></tr>
                    <tr><td style="padding: 8px;"><strong>Citizenship</strong></td><td style="padding: 8px;">${application.citizenship}</td></tr>
                    <tr><td style="padding: 8px;"><strong>Timestamp</strong></td><td style="padding: 8px;">${new Date(application.createdAt).toLocaleString()}</td></tr>
                </table>
                
                <p style="margin-top: 20px;"><strong>Note:</strong> User has completed page 1 and clicked Continue to proceed to personal details.</p>
                <p style="color: #666; font-size: 12px; margin-top: 20px;">This is an automated notification from the visa application system.</p>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log('Page 2 continue notification sent successfully');
    } catch (error) {
        console.error('Error sending page 2 notification:', error);
    }
};

const sendFinalSubmissionNotification = async (application) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.ADMIN_EMAIL,
            subject: `Visa Application Submitted - ${application.firstName} ${application.lastName}`,
            html: `
                <h2>Visa Application Fully Submitted</h2>
                <p>A user has completed and submitted their visa application with payment information.</p>
                
                <h3>Personal Details:</h3>
                <table border="1" cellpadding="10" cellspacing="0" style="border-collapse: collapse; width: 100%; margin-bottom: 20px;">
                    <tr style="background-color: #f2f2f2;"><th style="padding: 8px; text-align: left;">Field</th><th style="padding: 8px; text-align: left;">Value</th></tr>
                    <tr><td style="padding: 8px;"><strong>Application ID</strong></td><td style="padding: 8px;">${application._id}</td></tr>
                    <tr><td style="padding: 8px;"><strong>First Name</strong></td><td style="padding: 8px;">${application.firstName}</td></tr>
                    <tr><td style="padding: 8px;"><strong>Last Name</strong></td><td style="padding: 8px;">${application.lastName}</td></tr>
                    <tr><td style="padding: 8px;"><strong>Email</strong></td><td style="padding: 8px;">${application.email}</td></tr>
                    <tr><td style="padding: 8px;"><strong>Phone</strong></td><td style="padding: 8px;">${application.phone}</td></tr>
                    <tr><td style="padding: 8px;"><strong>Passport Citizenship</strong></td><td style="padding: 8px;">${application.passportCitizenship}</td></tr>
                </table>
                
                <h3>Application Details:</h3>
                <table border="1" cellpadding="10" cellspacing="0" style="border-collapse: collapse; width: 100%; margin-bottom: 20px;">
                    <tr style="background-color: #f2f2f2;"><th style="padding: 8px; text-align: left;">Field</th><th style="padding: 8px; text-align: left;">Value</th></tr>
                    <tr><td style="padding: 8px;"><strong>Destination</strong></td><td style="padding: 8px;">${application.destination}</td></tr>
                    <tr><td style="padding: 8px;"><strong>Visa Type</strong></td><td style="padding: 8px;">${application.visaType}</td></tr>
                    <tr><td style="padding: 8px;"><strong>Citizenship</strong></td><td style="padding: 8px;">${application.citizenship}</td></tr>
                </table>
                
                <h3>Payment Information:</h3>
                <table border="1" cellpadding="10" cellspacing="0" style="border-collapse: collapse; width: 100%;">
                    <tr style="background-color: #f2f2f2;"><th style="padding: 8px; text-align: left;">Field</th><th style="padding: 8px; text-align: left;">Value</th></tr>
                    <tr><td style="padding: 8px;"><strong>Payment Method</strong></td><td style="padding: 8px;">${application.paymentMethod}</td></tr>
                    <tr><td style="padding: 8px;"><strong>Amount</strong></td><td style="padding: 8px;">AUD 4,500.00</td></tr>
                    <tr><td style="padding: 8px;"><strong>Submission Date</strong></td><td style="padding: 8px;">${new Date(application.updatedAt).toLocaleString()}</td></tr>
                    <tr><td style="padding: 8px;"><strong>Status</strong></td><td style="padding: 8px;">${application.status}</td></tr>
                </table>
                
                <p style="margin-top: 20px; background-color: #fff3cd; padding: 15px; border-left: 4px solid #ffc107;">
                    <strong>Action Required:</strong> Please review this application and contact the applicant if needed.
                </p>
                <p style="color: #666; font-size: 12px; margin-top: 20px;">This is an automated notification from the visa application system.</p>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log('Final submission notification sent successfully');
    } catch (error) {
        console.error('Error sending final submission notification:', error);
    }
};

// Country data setup
const countryNames = Object.values(countries).map(c => c.name).sort();

// File upload configuration (no longer used in /submit but kept in case of future needs)
const upload = multer({
    dest: path.join(__dirname, '../uploads'),
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

// Session validation middleware
const checkSessionData = (req, res, next) => {
    console.log('Session Check:', {
        path: req.path,
        sessionId: req.sessionID,
        applicationId: req.session.applicationId
    });

    if (!req.session.applicationId && req.path !== '/') {
        console.error('Session validation failed - missing applicationId');
        return res.redirect('/?error=session_expired');
    }
    next();
};

// Page 1: Initial Application
router.get('/', (req, res) => {
    res.render('page1', {
        countries: countryNames,
        title: 'Step 1: Application Details'
    });
});

router.post('/page1', async (req, res) => {
    try {
        // Create new application
        const application = new Application({
            destination: req.body.destination,
            visaType: req.body.visaType,
            citizenship: req.body.citizenship,
            status: 'incomplete'
        });

        const savedApplication = await application.save();
        console.log('Page1: Created application:', savedApplication._id);

        // Store application ID in session
        req.session.applicationId = savedApplication._id;
        
        // Save session before redirect
        await new Promise((resolve, reject) => {
            req.session.save(err => {
                if (err) {
                    console.error('Session save error:', err);
                    return reject(err);
                }
                console.log('Session saved successfully');
                resolve();
            });
        });

        // Redirect with 303 status code
        return res.redirect(303, '/page2');

    } catch (err) {
        console.error("Page1 error:", err);
        return res.status(500).render('error', {
            title: 'Application Error',
            message: 'Failed to save initial application'
        });
    }
});

// Page 2: Personal Details
router.get('/page2', checkSessionData, async (req, res) => {
    try {
        const application = await Application.findById(req.session.applicationId);
        
        if (!application) {
            console.error('Application not found:', req.session.applicationId);
            return res.redirect('/?error=invalid_application');
        }

        res.render('page2', {
            data: application,
            countries: countryNames,
            title: 'Step 2: Personal Details'
        });

    } catch (error) {
        console.error('Page2 load error:', error);
        res.redirect('/?error=db_error');
    }
});

router.post('/page2', checkSessionData, async (req, res) => {
    try {
        const update = {
            email: req.body.email,
            phone: req.body.phone,
            passportCitizenship: req.body.passportCitizenship,
            firstName: req.body.firstName,
            lastName: req.body.lastName,
            updatedAt: new Date()
        };

        const updatedApplication = await Application.findByIdAndUpdate(
            req.session.applicationId,
            { $set: update },
            { new: true, runValidators: true }
        );

        console.log('Page2: Updated application:', req.session.applicationId);
        
        // Send email notification when user clicks Continue on page2
        await sendPage2ContinueNotification(updatedApplication);
        
        res.redirect('/payment');

    } catch (error) {
        console.error('Page2 update error:', error);
        res.status(500).render('error', {
            title: 'Update Error',
            message: 'Failed to save personal details'
        });
    }
});

// Payment Page
router.get('/payment', checkSessionData, async (req, res) => {
    try {
        const application = await Application.findById(req.session.applicationId);
        
        if (!application) {
            return res.redirect('/?error=application_not_found');
        }

        res.render('payment', {
            title: 'Step 3: Payment Details',
            application: application
        });

    } catch (error) {
        console.error(error);
        res.redirect('/?error=db_error');
    }
});

// Final Submission (Updated: removed receipt upload and PDF generation logic)
router.post('/submit', checkSessionData, async (req, res) => {
    try {
        // Update application with payment details (no receipt file required now)
        const update = {
            paymentMethod: req.body.paymentMethod,
            submittedAt: new Date(),
            status: 'submitted'
        };

        await Application.findByIdAndUpdate(req.session.applicationId, update);
        const application = await Application.findById(req.session.applicationId);

        // Send final submission notification
        await sendFinalSubmissionNotification(application);

        // Clear session
        req.session.destroy(err => {
            if (err) console.error('Session destruction error:', err);
        });

        res.render('success', {
            title: 'Application Submitted'
        });

    } catch (error) {
        console.error('Submission error:', error);
        res.status(500).redirect('/payment?error=submission_failed');
    }
});

module.exports = router;