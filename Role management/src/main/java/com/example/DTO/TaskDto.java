package com.example.DTO;

import com.example.entities.TaskStatus;

public class TaskDto {
    private Long id;
    private String title;
    private String description;
    private TaskStatus status;
    private String assignedTo;
    private int commentCount;

    public TaskDto(Long id, String title, String description, TaskStatus status, String assignedTo, int commentCount) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.status = status;
        this.assignedTo = assignedTo;
        this.commentCount = commentCount;
    }
}