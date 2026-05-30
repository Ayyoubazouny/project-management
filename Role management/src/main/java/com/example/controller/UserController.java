package com.example.controller;

import com.example.entities.User;
import com.example.interfaces.IUserInterface;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final IUserInterface userService;

    @Autowired
    public UserController(IUserInterface userService) {
        this.userService = userService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ProjectM') or hasRole('CEO')")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/without-task")
    @PreAuthorize("hasRole('ProjectM') or hasRole('CEO')")
    public ResponseEntity<List<User>> getUsersWithoutTask() {
        return ResponseEntity.ok(userService.getUsersWithoutTask());
    }

    @GetMapping("/{id:\\d+}")
    @PreAuthorize("hasRole('ProjectM') or hasRole('CEO')")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        return userService.getUserById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('CEO')")
    public ResponseEntity<User> updateUser(@PathVariable Long id, @RequestBody User user) {
        try {
            User updatedUser = userService.updateUser(id, user);
            return ResponseEntity.ok(updatedUser);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('CEO')")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        try {
            userService.deleteUser(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
