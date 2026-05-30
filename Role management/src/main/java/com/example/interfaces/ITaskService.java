package com.example.interfaces;

import com.example.entities.Task;
import com.example.entities.TaskStatus;

import java.util.List;
import java.util.Optional;

public interface ITaskService {
    Task createTask(Task task);
    List<Task> getAllTasks();
    Optional<Task> getTaskById(Long id);
    Task updateTask(Long id, Task updatedTask);
    void deleteTask(Long id);
    Task assignTaskToProject(Long taskId, Long projectId);
    Task assignUserToTask(Long taskId, Long userId);
    public List<Task> getUnassignedTasks(Long projectId);
    public Task updateStatus(Long taskId, String status);

}
