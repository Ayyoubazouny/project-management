package com.example.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class MailService {
    @Autowired
    private JavaMailSender mailSender;

    public void sendTaskAssignedEmail(String to, String username, String taskTitle, String taskDescription) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("You have been assigned a new task!");
        message.setText("Hello " + username + ",\n\n" +
                "You have been assigned a new task:\n\n" +
                "Title: " + taskTitle + "\n" +
                "Description: " + taskDescription + "\n\n" +
                "Please log in to the system to view the details.\n\n" +
                "Regards,\nTask Management Team");

        mailSender.send(message);
    }
}
