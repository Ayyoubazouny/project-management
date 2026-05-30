package com.example.repository;

import com.example.entities.Project;
import com.example.entities.Role;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectRepository extends JpaRepository<Project, Long> {
}
