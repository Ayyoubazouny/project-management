package com.example.DTO;


import com.example.entities.Project;
import lombok.Getter;
import lombok.Setter;
@Getter
@Setter
public class ProjectProgressDto {
    private Long projectId;
    private String projectTitle;
    private int totalTasks;
    private int todoCount;
    private int inProgressCount;
    private int doneCount;
    private double todoPercentage;
    private double inProgressPercentage;
    private double donePercentage;

    public ProjectProgressDto(Long projectId, String projectTitle,
                              int totalTasks, int todoCount, int inProgressCount, int doneCount) {
        this.projectId = projectId;
        this.projectTitle = projectTitle;
        this.totalTasks = totalTasks;
        this.todoCount = todoCount;
        this.inProgressCount = inProgressCount;
        this.doneCount = doneCount;

        this.todoPercentage = totalTasks == 0 ? 0 : (todoCount * 100.0) / totalTasks;
        this.inProgressPercentage = totalTasks == 0 ? 0 : (inProgressCount * 100.0) / totalTasks;
        this.donePercentage = totalTasks == 0 ? 0 : (doneCount * 100.0) / totalTasks;
    }

}
