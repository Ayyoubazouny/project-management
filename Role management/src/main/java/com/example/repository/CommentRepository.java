package com.example.repository;

import com.example.entities.Comment;
import com.example.entities.Role;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CommentRepository extends JpaRepository<Comment, Long> {
}
