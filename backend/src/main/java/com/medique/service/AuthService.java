package com.medique.service;

import com.medique.dto.request.ChangePasswordRequest;
import com.medique.dto.request.LoginRequest;
import com.medique.dto.response.AuthenticationResponse;
import com.medique.dto.response.CurrentUserResponse;
import com.medique.entity.Administrator;
import com.medique.entity.Doctor;
import com.medique.entity.Receptionist;
import com.medique.exception.AdministratorNotFoundException;
import com.medique.exception.BadRequestException;
import com.medique.exception.DoctorNotFoundException;
import com.medique.exception.ReceptionistNotFoundException;
import com.medique.repository.AdministratorRepository;
import com.medique.repository.DoctorRepository;
import com.medique.repository.ReceptionistRepository;
import com.medique.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final AdministratorRepository administratorRepository;
    private final DoctorRepository doctorRepository;
    private final ReceptionistRepository receptionistRepository;

    public AuthService(AuthenticationManager authenticationManager,
                       JwtService jwtService,
                       PasswordEncoder passwordEncoder,
                       AdministratorRepository administratorRepository,
                       DoctorRepository doctorRepository,
                       ReceptionistRepository receptionistRepository) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
        this.administratorRepository = administratorRepository;
        this.doctorRepository = doctorRepository;
        this.receptionistRepository = receptionistRepository;
    }

    private void updatePassword(
            String currentEncodedPassword,
            ChangePasswordRequest request) {

        if (!passwordEncoder.matches(
                request.getCurrentPassword(), currentEncodedPassword)) {
            throw new BadRequestException("Current password is incorrect");
        }

        if (passwordEncoder.matches(
                request.getNewPassword(), currentEncodedPassword)) {
            throw new BadRequestException("New password must be different");
        }
    }

    public AuthenticationResponse login(LoginRequest request) {

        Authentication authentication;

        try {
            authentication = authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(
                    request.getEmail(),
                    request.getPassword()
            ));
            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
            String token = jwtService.generateToken(userDetails);
            return AuthenticationResponse.builder()
                    .token(token)
                    .build();

        } catch (BadCredentialsException e) {
            throw new BadCredentialsException("invalid credentials");
        }
    }

    public CurrentUserResponse getCurrentUser(Authentication authentication) {

        String email = authentication.getName();

        String role = authentication.getAuthorities()
                .stream()
                .findFirst()
                .map(GrantedAuthority::getAuthority)
                .map(authority -> authority.replaceFirst("^ROLE_", ""))
                .orElseThrow(() ->
                        new IllegalStateException("No authority assigned"));

        return new CurrentUserResponse(email, role);
    }

    @Transactional
    public void changePassword(ChangePasswordRequest request) {

        if (!request.getNewPassword().equals(request.getConfirmNewPassword())) {
            throw new BadRequestException("New passwords do not match");
        }

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        String role = authentication.getAuthorities()
                .stream()
                .findFirst()
                .map(GrantedAuthority::getAuthority)
                .map(authority -> authority.replaceFirst("^ROLE_", ""))
                .orElseThrow(() -> new BadRequestException("User role not found"));

        switch (role) {

            case "ADMIN" -> {
                Administrator admin = administratorRepository.findByEmail(email)
                        .orElseThrow(() -> new AdministratorNotFoundException("Admin not found"));

                updatePassword(admin.getPassword(), request);
                admin.setPassword(passwordEncoder.encode(request.getNewPassword()));
            }

            case "DOCTOR" -> {
                Doctor doctor = doctorRepository.findByEmail(email)
                        .orElseThrow(() -> new DoctorNotFoundException("Doctor not found"));

                updatePassword(doctor.getPassword(), request);
                doctor.setPassword(passwordEncoder.encode(request.getNewPassword()));
            }

            case "RECEPTIONIST" -> {
                Receptionist receptionist = receptionistRepository.findByEmail(email)
                        .orElseThrow(() -> new ReceptionistNotFoundException("Receptionist not found"));

                updatePassword(receptionist.getPassword(), request);
                receptionist.setPassword(passwordEncoder.encode(request.getNewPassword()));
            }

            default -> throw new BadRequestException("Invalid user role");
        }
    }
}
