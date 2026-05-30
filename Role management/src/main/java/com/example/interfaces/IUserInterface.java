package com.example.interfaces;

import com.example.entities.User;

import java.util.List;
import java.util.Optional;

public interface IUserInterface {
    User createUser(User user);
    List<User> getAllUsers();
    Optional<User> getUserById(Long id);
    User updateUser(Long id, User updatedUser);
    void deleteUser(Long id);
    List<User> getUsersWithoutTask();
}
