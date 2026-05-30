package com.example.config;

import com.example.entities.ERole;
import com.example.entities.Role;
import com.example.entities.User;
import com.example.repository.RoleRepository;
import com.example.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Optional;
import java.util.Set;

@Component
public class RoleInitializer implements CommandLineRunner {
    private final RoleRepository roleRepository;


    private UserRepository userRepository;

    private PasswordEncoder passwordEncoder;

    public RoleInitializer(RoleRepository roleRepository, UserRepository userRepository, PasswordEncoder passwordEncoder){
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }
    @Override
    public void run(String... args) {
        for (ERole role : ERole.values()) {
            Optional<Role> existingRole = roleRepository.findByName(role);
            if (existingRole.isEmpty()) {
                Role newRole = new Role(role);
                roleRepository.save(newRole);
                System.out.println("Inserted role: " + role);
            }
        }
        if (!userRepository.existsByUsername("admin")) {
            User superAdmin = new User("admin", "admin@example.com", passwordEncoder.encode("123456"));
            Role superAdminRole = roleRepository.findByName(ERole.ADMIN)
                    .orElseThrow(() -> new RuntimeException("Error: Role not found."));
            superAdmin.setRoles(Set.of(superAdminRole));

            userRepository.save(superAdmin);
            System.out.println("Super Admin created: Username=admin, Password=123456");
        }
    }
}
