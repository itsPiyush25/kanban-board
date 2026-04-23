package com.vibeflow.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class EmailService {
    
    public void sendPasswordResetEmail(String toEmail, String resetToken) {
        // In a real application, this would send an actual email
        // For development, we'll log the reset link to console
        String resetLink = "http://localhost:3000/reset-password?token=" + resetToken;
        
        log.info("Password reset email would be sent to: {}", toEmail);
        log.info("Reset link: {}", resetLink);
        log.info("Reset token: {}", resetToken);
        
        // Example of actual email sending (commented out for now):
        /*
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(toEmail);
        message.setSubject("VibeFlow - Password Reset Request");
        message.setText("Click the link to reset your password: " + resetLink + 
                       "\nThis link will expire in 1 hour.");
        mailSender.send(message);
        */
    }
}