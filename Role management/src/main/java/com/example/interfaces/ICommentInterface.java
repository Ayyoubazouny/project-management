package com.example.interfaces;

import com.example.DTO.CreateCommentRequest;
import com.example.DTO.UpdateCommentRequest;
import com.example.entities.Comment;
import com.example.service.UserDetailsImpl;

import java.util.List;
import java.util.Optional;

public interface ICommentInterface {
    //Comment createComment(Comment comment);
    // New overloaded method to handle user context and enforce permissions
    Comment createComment(CreateCommentRequest request);
    List<Comment> getAllComments();
    Optional<Comment> getCommentById(Long id);
    Comment updateComment(Long id, UpdateCommentRequest request);
    void deleteComment(Long id);
    // New overloaded method to handle user context and enforce permissions

}
