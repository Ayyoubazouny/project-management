package com.example.interfaces;

import com.example.DTO.ProjectProgressDto;
import com.example.entities.Project;

import java.util.List;
import java.util.Optional;

public interface IProjectService {
    public Project createProject(Project project);
    public List<Project> getAllProjects();
    public Optional<Project> getProjectById(Long id);
    public Project updateProject(Long id, Project updatedProject);
    public void deleteProject(Long id);
    ProjectProgressDto getProjectProgress(Long projectId);
}
