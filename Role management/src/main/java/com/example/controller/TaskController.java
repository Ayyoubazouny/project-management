package com.example.controller;

import com.example.DTO.StatusUpdateRequest;
import com.example.DTO.TaskDto;
import com.example.entities.Task;
import com.example.entities.TaskStatus;
import com.example.interfaces.ITaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/tasks")
public class TaskController {


        private final ITaskService taskService;

        @Autowired
        public TaskController(ITaskService taskService) {
            this.taskService = taskService;
        }

        // Create a new task
        @PostMapping
        public ResponseEntity<Task> createTask(@RequestBody Task task) {
            Task createdTask = taskService.createTask(task);
            return ResponseEntity.ok(createdTask);
        }
        @PutMapping("/{taskId}/project/{projectId}")
        public ResponseEntity<Task> assignTaskToProject(@PathVariable Long taskId,
                                                        @PathVariable Long projectId) {
            Task updatedTask = taskService.assignTaskToProject(taskId, projectId);
            return ResponseEntity.ok(updatedTask);
        }
        @PutMapping("/{taskId}/assign/{userId}") // Changed from "/tasks/{taskId}/assign/{userId}"
        public ResponseEntity<Task> assignUserToTask(@PathVariable Long taskId,
                                                     @PathVariable Long userId) {
            Task updatedTask = taskService.assignUserToTask(taskId, userId);
            return ResponseEntity.ok(updatedTask);
        }
        @GetMapping("/unassigned")
        public ResponseEntity<List<Task>> getUnassignedTasks(@RequestParam Long projectId) {
            List<Task> tasks = taskService.getUnassignedTasks(projectId);
            return ResponseEntity.ok(tasks);
        }
        @PutMapping("/{taskId}/status")
        public Task updateTaskStatus(@PathVariable Long taskId, @RequestParam String status) {
            return taskService.updateStatus(taskId, status);
        }
        // Get all tasks
        @GetMapping
        public ResponseEntity<List<Task>> getAllTasks() {
            return ResponseEntity.ok(taskService.getAllTasks());
        }

        // Get a task by ID
        @GetMapping("/{id}")
        public ResponseEntity<Task> getTaskById(@PathVariable Long id) {
            Optional<Task> taskOptional = taskService.getTaskById(id);

            return taskOptional
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        }

        // Update a task
        @PutMapping("/{id}")
        public ResponseEntity<Task> updateTask(@PathVariable Long id, @RequestBody Task task) {
            try {
                Task updated = taskService.updateTask(id, task);
                return ResponseEntity.ok(updated);
            } catch (RuntimeException ex) {
                return ResponseEntity.notFound().build();
            }
        }

        // Delete a task
        @DeleteMapping("/{id}")
        public ResponseEntity<Void> deleteTask(@PathVariable Long id) {
            try {
                taskService.deleteTask(id);
                return ResponseEntity.noContent().build();
            } catch (RuntimeException ex) {
                return ResponseEntity.notFound().build();
            }
        }

}
