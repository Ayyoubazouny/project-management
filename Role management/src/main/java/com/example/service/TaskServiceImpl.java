package com.example.service;

import com.example.entities.Project;
import com.example.entities.Task;
import com.example.entities.TaskStatus;
import com.example.entities.User;
import com.example.interfaces.ITaskService;
import com.example.repository.ProjectRepository;
import com.example.repository.TaskRepository;
import com.example.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
@Service
public class TaskServiceImpl implements ITaskService {
    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    private final MailService emailService;

    @Autowired
    public TaskServiceImpl(TaskRepository taskRepository, ProjectRepository projectRepository, UserRepository userRepository, MailService emailService) {
        this.taskRepository = taskRepository;
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    @Override
    public Task createTask(Task task) {
        return taskRepository.save(task);
    }

    @Override
    public List<Task> getAllTasks() {
        return taskRepository.findAll();
    }

    @Override
    public Optional<Task> getTaskById(Long id) {
        return taskRepository.findById(id);
    }
    @Override
    public List<Task> getUnassignedTasks(Long projectId) {
        return taskRepository.findByProjectIsNull();
    }
    @Override
        public Task updateStatus(Long taskId, String status) {

        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new EntityNotFoundException("Task not found"));

        task.setStatus(TaskStatus.valueOf(status));
        return taskRepository.save(task);
    }
    @Override
    public Task assignTaskToProject(Long taskId, Long projectId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        task.setProject(project);
        return taskRepository.save(task);
    }
    @Override
    public Task assignUserToTask(Long taskId, Long userId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Clear previous task assignment if exists
        if (user.getTask() != null) {
            User finalUser = user;
            user.getTask().setAssignedTo(
                user.getTask().getAssignedTo().stream()
                    .filter(u -> !u.getId().equals(finalUser.getId()))
                    .collect(java.util.stream.Collectors.toList())
            );
        }

        // Set new task assignment
        user.setTask(task);
        if (task.getAssignedTo() == null) {
            task.setAssignedTo(new java.util.ArrayList<>());
        }
        if (!task.getAssignedTo().contains(user)) {
            task.getAssignedTo().add(user);
        }

        // Save both entities to maintain consistency
        userRepository.save(user);
        emailService.sendTaskAssignedEmail(user.getEmail(), user.getUsername(), task.getTitle(), task.getDescription());

        return taskRepository.save(task);
    }

    @Override
    public Task updateTask(Long id, Task updatedTask) {
        return taskRepository.findById(id).map(task -> {
            task.setTitle(updatedTask.getTitle());
            task.setDescription(updatedTask.getDescription());
            task.setStatus(updatedTask.getStatus());
            task.setProject(updatedTask.getProject());
            task.setAssignedTo(updatedTask.getAssignedTo());
            task.setComments(updatedTask.getComments()); // optional, if you want to set comments directly
            return taskRepository.save(task);
        }).orElseThrow(() -> new RuntimeException("Task not found with id: " + id));
    }

    @Override
    public void deleteTask(Long id) {
        if (!taskRepository.existsById(id)) {
            throw new RuntimeException("Task not found with id: " + id);
        }
        taskRepository.deleteById(id);
    }

}
