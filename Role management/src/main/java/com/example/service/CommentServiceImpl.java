package com.example.service;


import com.example.DTO.CreateCommentRequest;
import com.example.DTO.UpdateCommentRequest;
import com.example.entities.Comment;
import com.example.entities.Task;
import com.example.entities.User;
import com.example.interfaces.ICommentInterface;
import com.example.repository.CommentRepository;
import com.example.repository.TaskRepository;
import com.example.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class CommentServiceImpl implements ICommentInterface {
    private final CommentRepository commentRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    @Autowired
    public CommentServiceImpl(CommentRepository commentRepository,
                              TaskRepository taskRepository,
                              UserRepository userRepository) {
        this.commentRepository = commentRepository;
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    @Override
    public Comment createComment(CreateCommentRequest request) {
        Task task = taskRepository.findById(request.getTaskId())
                .orElseThrow(() -> new RuntimeException("Task not found with id: " + request.getTaskId()));
        User user = userRepository.findById(request.getAuthorId())
                .orElseThrow(() -> new RuntimeException("User not found with id: " + request.getAuthorId()));



        Comment comment = new Comment();
        comment.setContent(request.getContent());
        comment.setTask(task);
        comment.setAuthor(user);
        comment.setCreatedAt(LocalDateTime.now());
        return commentRepository.save(comment);
    }

    @Override
    public List<Comment> getAllComments() {
        return commentRepository.findAll();
    }

    @Override
    public Optional<Comment> getCommentById(Long id) {
        return commentRepository.findById(id);
    }

    @Override
    public Comment updateComment(Long id, UpdateCommentRequest request) {
        return commentRepository.findById(id).map(comment -> {
            Task task = taskRepository.findById(request.getTaskId())
                    .orElseThrow(() -> new RuntimeException("Task not found with id: " + request.getTaskId()));
            User author = userRepository.findById(request.getAuthorId())
                    .orElseThrow(() -> new RuntimeException("User not found with id: " + request.getAuthorId()));
            // Check if the new author is assigned to the task
            if (task.getAssignedTo() == null ||
                task.getAssignedTo().stream().noneMatch(u -> u.getId().equals(author.getId()))) {
                throw new RuntimeException("The new author is not assigned to this task and cannot update the comment.");
            }
            comment.setContent(request.getContent());
            comment.setAuthor(author);
            comment.setTask(task);
            return commentRepository.save(comment);
        }).orElseThrow(() -> new RuntimeException("Comment not found with id: " + id));
    }

    @Override
    public void deleteComment(Long id) {
        if (!commentRepository.existsById(id)) {
            throw new RuntimeException("Comment not found with id: " + id);
        }
        commentRepository.deleteById(id);
    }
}
