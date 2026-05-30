package com.example.repository;

import com.example.entities.ERole;
import com.example.entities.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;


import org.springframework.stereotype.Repository;

@Repository
public interface RoleRepository extends JpaRepository<Role, Long> {
  Optional<Role> findByName(ERole name);
}